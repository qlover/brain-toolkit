import { ExecutorError } from '@qlover/fe-corekit/executor';
import { RequestLogsRepository } from '@qlover/next-kit/server';
import { isEmpty } from 'lodash-es';
import { inject, injectable } from '@shared/container';
import { i18nConfig, type LocaleType } from '@config/i18n';
import {
  API_CLI_TOKEN_INVALID,
  API_LOGIN_REQUIRED,
  API_OAUTH_WRAPPER_AUTH_FAILED,
  API_PAM_DEVICE_CODE_INVALID,
  API_REQUEST_BODY_EMPTY,
  API_REQUEST_BODY_INVALID
} from '@config/i18n-identifier/api';
import { I } from '@config/ioc-identifiter';
import { ROUTE_PAMENV_DEVICE, withLocalePrefix } from '@config/route';
import { PamCliOidcExchangeRequestSchema } from '@schemas/PamCiOidcSchema';
import {
  PamCliDeviceApproveRequestSchema,
  PamCliDeviceCodeRequestSchema,
  PamCliDeviceTokenRequestSchema,
  PamCliTokenRequestSchema,
  type PamCliDeviceCodeRequest,
  type PamCliDeviceCodeResponse,
  type PamCliDevicePreview,
  type PamCliTokenResponse
} from '@schemas/PamCliSchema';
import type { SeedServerConfigInterface } from '@interfaces/SeedConfigInterface';
import { OAuthUserService } from '@server/services/OAuthUserService';
import { PamCiOidcService } from '@server/services/PamCiOidcService';
import { PamCliDeviceClientResolver } from '@server/services/PamCliDeviceClientResolver';
import {
  PamCliDeviceCodeStore,
  PamCliDeviceStatus
} from '@server/services/PamCliDeviceCodeStore';
import { PamCliTokenService } from '@server/services/PamCliTokenService';
import type { UserSchema } from '@qlover/next-kit/common';
import type { NextRequest } from 'next/server';

/**
 * Poll error codes for CLI device login (RFC 8628-inspired).
 */
export const PamCliDevicePollError = {
  AuthorizationPending: 'authorization_pending',
  ExpiredToken: 'expired_token',
  AccessDenied: 'access_denied',
  SlowDown: 'slow_down'
} as const;

/**
 * CLI authentication controller.
 *
 * Significance: Issues PAM CLI bearer tokens for headless clients.
 * Core idea: Password login or browser device-code approve → CLI JWT.
 * Main function: Create CLI tokens and audit login events.
 * Main purpose: Power `pam login` with browser-first UX.
 *
 * @example
 * const data = await controller.createToken(request);
 */
@injectable()
export class PamCliController {
  @inject(OAuthUserService)
  protected oauthUserService!: OAuthUserService;

  @inject(PamCliTokenService)
  protected cliTokenService!: PamCliTokenService;

  @inject(RequestLogsRepository)
  protected requestLogsRepository!: RequestLogsRepository;

  @inject(I.AppConfig)
  protected serverConfig!: SeedServerConfigInterface;

  @inject(PamCiOidcService)
  protected ciOidcService!: PamCiOidcService;

  /**
   * Creates a CLI bearer token from email/password credentials.
   *
   * @param request - Incoming request with `{ email, password }`
   * @returns Token payload for pam-cli
   */
  public async createToken(request: NextRequest): Promise<PamCliTokenResponse> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ExecutorError(API_REQUEST_BODY_INVALID);
    }

    if (isEmpty(body)) {
      throw new ExecutorError(API_REQUEST_BODY_EMPTY);
    }

    const parsed = PamCliTokenRequestSchema.parse(body);

    let user;
    try {
      user = await this.oauthUserService.login({
        email: parsed.email,
        password: parsed.password,
        loginContext: {
          userAgent: request.headers.get('user-agent'),
          ipAddress:
            request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
            null
        }
      });
    } catch (error) {
      if (error instanceof ExecutorError) {
        throw error;
      }
      throw new ExecutorError(API_OAUTH_WRAPPER_AUTH_FAILED, error);
    }

    if (!user) {
      throw new ExecutorError(API_OAUTH_WRAPPER_AUTH_FAILED);
    }

    return this.issueTokenForUser(user, request, 'password');
  }

  /**
   * GitHub Actions OIDC id_token → 15m pam_cli（项目 CI 身份）。
   *
   * @param request - `{ provider: 'github' | 'vercel', idToken }`
   */
  public async exchangeOidc(
    request: NextRequest
  ): Promise<PamCliTokenResponse> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ExecutorError(API_REQUEST_BODY_INVALID);
    }
    if (isEmpty(body)) {
      throw new ExecutorError(API_REQUEST_BODY_EMPTY);
    }
    const parsed = PamCliOidcExchangeRequestSchema.parse(body);
    const issued = await this.ciOidcService.exchange(parsed, request);
    try {
      await this.requestLogsRepository.insertWithAuth({
        event_type: 'pam.cli.token',
        auth_provider: 'pam-cli',
        userAgent: request.headers.get('user-agent'),
        ipAddress:
          request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
        login_method:
          parsed.provider === 'vercel' ? 'oidc_vercel' : 'oidc_github'
      });
    } catch {
      // 公开换票无用户 session 时审计可跳过
    }
    return issued;
  }

  /**
   * 开始一次浏览器设备登录，并记下 CLI 本机信息供授权页核对。
   *
   * @param request - 用来取来源、语言和客户端 IP
   */
  public async createDeviceCode(
    request: NextRequest
  ): Promise<PamCliDeviceCodeResponse> {
    const body = await this.readDeviceCodeRequest(request);
    const record = PamCliDeviceCodeStore.create(
      PamCliDeviceClientResolver.resolve(request, body)
    );
    const origin = this.resolvePublicOrigin(request);
    const locale = this.resolveDevicePageLocale(request, body);
    const verificationUri = `${origin}${withLocalePrefix(ROUTE_PAMENV_DEVICE, locale)}`;
    const verificationUriComplete = `${verificationUri}?user_code=${encodeURIComponent(record.userCode)}`;

    return {
      device_code: record.deviceCode,
      user_code: record.userCode,
      verification_uri: verificationUri,
      verification_uri_complete: verificationUriComplete,
      expires_in: Math.floor((record.expiresAt - Date.now()) / 1000),
      interval: record.intervalSeconds
    };
  }

  /**
   * 按验证码返回授权页要展示的登录请求。没有进行中的请求时返回 null。
   *
   * @param request - 查询参数 `user_code`
   */
  public previewDevice(request: NextRequest): PamCliDevicePreview | null {
    const userCode =
      request.nextUrl.searchParams.get('user_code')?.trim() ?? '';
    if (!userCode) {
      throw new ExecutorError(API_REQUEST_BODY_EMPTY);
    }
    return PamCliDeviceCodeStore.preview(userCode);
  }

  /**
   * 读出 CLI 附带的本机字段。空 body 或解析失败时当作没上报。
   *
   * @param request - 创建设备码的请求
   */
  protected async readDeviceCodeRequest(
    request: NextRequest
  ): Promise<PamCliDeviceCodeRequest> {
    try {
      const text = await request.text();
      if (!text.trim()) {
        return {};
      }
      const parsed = PamCliDeviceCodeRequestSchema.safeParse(
        JSON.parse(text) as unknown
      );
      return parsed.success ? parsed.data : {};
    } catch {
      return {};
    }
  }

  /**
   * 优先用 CLI 上报的语言，其次 Accept-Language。
   *
   * @param request - 用来读 Accept-Language
   * @param body - 已经解析过的设备码请求
   */
  protected resolveDevicePageLocale(
    request: NextRequest,
    body: PamCliDeviceCodeRequest
  ): LocaleType {
    if (body.locale) {
      return body.locale;
    }
    const accept = request.headers.get('accept-language')?.toLowerCase() || '';
    if (accept.includes('zh')) {
      return 'zh';
    }
    return i18nConfig.fallbackLng;
  }

  /**
   * Prefers the incoming request origin so local CLI testing opens localhost.
   *
   * @param request - Incoming device-code request
   */
  protected resolvePublicOrigin(request: NextRequest): string {
    try {
      if (request.nextUrl?.origin) {
        return request.nextUrl.origin.replace(/\/+$/, '');
      }
    } catch {
      // fall through
    }
    return this.serverConfig.siteUrl.replace(/\/+$/, '');
  }

  /**
   * Approves a pending device code using the browser session user.
   *
   * @param request - Body `{ user_code }`
   */
  public async approveDeviceCode(
    request: NextRequest
  ): Promise<{ user_code: string; email?: string }> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ExecutorError(API_REQUEST_BODY_INVALID);
    }

    const parsed = PamCliDeviceApproveRequestSchema.parse(body);
    const user = await this.oauthUserService.getUser(true);
    if (!user) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    const tokenResponse = await this.issueTokenForUser(
      user,
      request,
      'browser'
    );

    try {
      PamCliDeviceCodeStore.approve(
        parsed.user_code,
        user,
        tokenResponse,
        parsed.locale
      );
    } catch {
      throw new ExecutorError(API_PAM_DEVICE_CODE_INVALID);
    }

    return {
      user_code: parsed.user_code.trim().toUpperCase(),
      email: user.email
    };
  }

  /**
   * 拒绝一笔还在等待的 CLI 登录。必须是已登录的浏览器会话。
   *
   * @param request - Body `{ user_code }`
   */
  public async denyDeviceCode(
    request: NextRequest
  ): Promise<{ user_code: string }> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ExecutorError(API_REQUEST_BODY_INVALID);
    }

    const parsed = PamCliDeviceApproveRequestSchema.parse(body);
    const user = await this.oauthUserService.getUser(true);
    if (!user) {
      throw new ExecutorError(API_LOGIN_REQUIRED);
    }

    try {
      PamCliDeviceCodeStore.deny(parsed.user_code);
    } catch {
      throw new ExecutorError(API_PAM_DEVICE_CODE_INVALID);
    }

    return {
      user_code: parsed.user_code.trim().toUpperCase()
    };
  }

  /**
   * CLI polls for an approved device authorization.
   *
   * @param request - Body `{ device_code }`
   * @returns Token when approved; throws pending/expired errors otherwise
   */
  public async pollDeviceToken(
    request: NextRequest
  ): Promise<PamCliTokenResponse> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ExecutorError(API_REQUEST_BODY_INVALID);
    }

    const parsed = PamCliDeviceTokenRequestSchema.parse(body);
    const record = PamCliDeviceCodeStore.getByDeviceCode(parsed.device_code);

    if (!record) {
      throw new ExecutorError(PamCliDevicePollError.ExpiredToken);
    }

    if (record.status === PamCliDeviceStatus.Pending) {
      throw new ExecutorError(PamCliDevicePollError.AuthorizationPending);
    }

    if (record.status === PamCliDeviceStatus.Denied) {
      throw new ExecutorError(PamCliDevicePollError.AccessDenied);
    }

    const token = PamCliDeviceCodeStore.consumeApproved(parsed.device_code);
    if (!token) {
      throw new ExecutorError(PamCliDevicePollError.ExpiredToken);
    }

    return token;
  }

  protected async issueTokenForUser(
    user: UserSchema,
    request: NextRequest,
    loginMethod: string
  ): Promise<PamCliTokenResponse> {
    const issued = await this.cliTokenService.createToken(user, {
      loginMethod,
      userAgent: request.headers.get('user-agent'),
      ipAddress:
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null
    });

    await this.requestLogsRepository.insertWithAuth({
      event_type: 'pam.cli.token',
      auth_provider: 'pam-cli',
      userAgent: request.headers.get('user-agent'),
      ipAddress:
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
      login_method: loginMethod
    });

    return {
      token: issued.token,
      expiresAt: issued.expiresAt,
      user: {
        id: user.id,
        email: user.email
      }
    };
  }

  /**
   * Revokes the current CLI bearer token (`jti` allowlist).
   *
   * @param request - Must include `Authorization: Bearer …`
   */
  public async logout(request: NextRequest): Promise<{ revoked: boolean }> {
    const authorization = request.headers.get('authorization');
    if (!authorization?.toLowerCase().startsWith('bearer ')) {
      throw new ExecutorError(API_CLI_TOKEN_INVALID);
    }

    const token = authorization.slice('bearer '.length).trim();
    if (!token) {
      throw new ExecutorError(API_CLI_TOKEN_INVALID);
    }

    const session = await this.cliTokenService.verifyToken(token);
    if (!session) {
      throw new ExecutorError(API_CLI_TOKEN_INVALID);
    }

    // Audit while the bearer is still active (ServerAuthPlugin / insertWithAuth).
    await this.requestLogsRepository.insertWithAuth({
      event_type: 'pam.cli.logout',
      auth_provider: 'pam-cli',
      userAgent: request.headers.get('user-agent'),
      ipAddress:
        request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null,
      login_method: 'logout'
    });

    const revoked = await this.cliTokenService.revokeBearerToken(token);
    return { revoked };
  }
}
