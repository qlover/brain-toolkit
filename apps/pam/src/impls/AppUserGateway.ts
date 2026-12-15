import { HttpMethods, RequestExecutor } from '@qlover/fe-corekit/request';
import {
  NextKitApiResult,
  type UserCredential,
  type UserSchema
} from '@qlover/next-kit/common';
import { SignOtpResult, SignWithOtpParams } from '@qlover/oauth-wrapper';
import { inject, injectable } from '@shared/container';
import { LoginProviderType } from '@config/common';
import * as apiRoutes from '@config/route';
import type {
  PamBindEmailVerifyResult,
  PamChangePasswordInput,
  PamForgotPasswordInput,
  PamLinkedLogin,
  PamResetPasswordInput,
  PamSessionResponse,
  PamSessionUser
} from '@schemas/PamUserSchema';
import type {
  UserApiLoginTransaction,
  UserApiLogoutTransaction,
  UserApiRegisterTransaction,
  UserSubmitOAuthConsentTransaction
} from '@interfaces/AppUserApiInterface';
import {
  LoginProviderResult,
  UserServiceGatewayInterface
} from '@interfaces/UserServiceInterface';
import {
  AppApiConfig,
  AppApiRequester,
  AppApiRequesterContext
} from './appApi/AppApiRequester';
import type { GatewayResult, LoginParams } from '@qlover/corekit-bridge';

/**
 * Normalize session payload:
 * - current: flat PamSessionUser | null
 * - legacy: { user, capabilities }
 */
function parseSessionPayload(payload: unknown): PamSessionResponse {
  if (payload == null) {
    return null;
  }
  if (typeof payload !== 'object') {
    return null;
  }

  if ('capabilities' in payload && 'user' in payload) {
    const user = (payload as { user: PamSessionUser | null }).user;
    return user ?? null;
  }

  if ('id' in payload && 'email' in payload) {
    return payload as PamSessionUser;
  }

  return null;
}

/**
 * UserApi
 *
 * @description
 * UserApi is a client for the user API.
 *
 */
@injectable()
export class AppUserGateway implements UserServiceGatewayInterface {
  constructor(
    @inject(AppApiRequester)
    protected client: RequestExecutor<AppApiConfig, AppApiRequesterContext>
  ) {}

  /**
   * @override
   */
  public getUserInfo(
    _params?: unknown,
    _config?: unknown
  ): Promise<GatewayResult<UserSchema>> {
    throw new Error('Method not implemented.');
  }
  /**
   * @override
   */
  public async fetchSession(
    config?: Pick<AppApiConfig, 'signal'>
  ): Promise<PamSessionResponse> {
    const response = await this.client.request<
      NextKitApiResult<PamSessionResponse>,
      undefined
    >({
      url: apiRoutes.API_USER_SESSION,
      method: HttpMethods.GET,
      signal: config?.signal
    });

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    return parseSessionPayload(response.data.data ?? null);
  }

  /**
   * @override
   */
  public async refreshUserInfo(
    _params?: unknown,
    _config?: {} | undefined
  ): Promise<GatewayResult<UserSchema>> {
    const session = await this.fetchSession(_config);

    return {
      data: session as UserSchema,
      error: null
    };
  }

  /**
   * @override
   */
  public async login(
    params: UserApiLoginTransaction['data'] & LoginParams,
    url?: string
  ): Promise<GatewayResult<UserCredential>> {
    const response = await this.client.request<
      UserApiLoginTransaction['response'],
      UserApiLoginTransaction['request']
    >({
      url: url ?? apiRoutes.API_USER_LOGIN,
      method: HttpMethods.POST,
      data: params,
      encryptProps: 'password',
      disabledDialogError: true
    });

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    return {
      data: response.data.data as UserSchema,
      error: null
    };
  }

  /**
   * @override
   */
  public async register(
    params: UserApiRegisterTransaction['data']
  ): Promise<GatewayResult<UserSchema>> {
    const response = await this.client.request<
      UserApiRegisterTransaction['response'],
      UserApiRegisterTransaction['request']
    >({
      url: apiRoutes.API_USER_REGISTER,
      method: HttpMethods.POST,
      data: params,
      encryptProps: 'password'
    });

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    return {
      data: response.data.data as UserSchema,
      error: null
    };
  }

  /**
   * @override
   */
  public async logout<R = void>(_params?: unknown): Promise<R> {
    await this.client.request<
      UserApiLogoutTransaction['response'],
      UserApiLogoutTransaction['request']
    >({
      url: apiRoutes.API_USER_LOGOUT,
      method: HttpMethods.POST
    });

    return undefined as R;
  }

  /**
   * @override
   */
  public async verify(
    params: UserApiLoginTransaction['data'] & LoginParams
  ): Promise<GatewayResult<UserCredential>> {
    return this.login(params, apiRoutes.API_OAUTH_VERIFY);
  }

  /**
   * @override
   */
  public async submitOAuthConsent(
    payload: UserSubmitOAuthConsentTransaction['request']
  ): Promise<string> {
    const response = await this.client.request<
      UserSubmitOAuthConsentTransaction['response'],
      UserSubmitOAuthConsentTransaction['request']
    >({
      url: apiRoutes.API_OAUTH_CONSENT,
      method: HttpMethods.POST,
      data: payload
    });

    if (!response.data.success) {
      throw new Error(response.data.message ?? 'Consent submission failed');
    }

    return response.data.data!.redirectUrl;
  }

  /**
   * Send OTP (step 1) - supports both phone and email
   * @override
   */
  public async sendOtp(params: SignWithOtpParams): Promise<SignOtpResult> {
    const response = await this.client.request<
      NextKitApiResult<SignOtpResult>,
      SignWithOtpParams
    >({
      url: apiRoutes.API_USER_OTP_LOGIN,
      method: HttpMethods.POST,
      data: params
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        (response.data.data as { message?: string }).message ??
          'Send OTP failed'
      );
    }

    return response.data.data;
  }

  /**
   * Verify OTP code (step 2) - supports both phone and email
   * @override
   */
  public async verifyOtp(
    params: { phone: string; token: string } | { email: string; token: string }
  ): Promise<SignOtpResult> {
    const response = await this.client.request<
      NextKitApiResult<SignOtpResult>,
      typeof params
    >({
      url: apiRoutes.API_USER_OTP_VERIFY,
      method: HttpMethods.POST,
      data: params
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        (response.data.data as { message?: string }).message ??
          'OTP verification failed'
      );
    }

    return response.data.data;
  }

  /**
   * @override
   */
  public async loginWithProvider(params: {
    provider: LoginProviderType;
  }): Promise<LoginProviderResult> {
    const response = await this.client.request<
      NextKitApiResult<LoginProviderResult>,
      { provider: LoginProviderType }
    >({
      url: apiRoutes.API_USER_LOGIN_PROVIDER,
      method: HttpMethods.GET,
      params: params
    });

    return response.data.data! as LoginProviderResult;
  }

  /*
* @override
 Start Brain OAuth authorize (PKCE); returns redirect URL. * Start Brain OAuth authorize (PKCE); returns redirect URL. */
  public async loginWithBrainPkce(params?: {
    locale?: string;
    returnTo?: string;
  }): Promise<LoginProviderResult> {
    const response = await this.client.request<
      NextKitApiResult<LoginProviderResult>,
      { locale?: string; returnTo?: string }
    >({
      url: apiRoutes.API_USER_LOGIN_BRAIN,
      method: HttpMethods.GET,
      params: params
    });

    return response.data.data! as LoginProviderResult;
  }

  /**
   * @override
   */
  public async sendBindEmail(params: {
    email: string;
  }): Promise<SignOtpResult> {
    const response = await this.client.request<
      NextKitApiResult<SignOtpResult>,
      { email: string }
    >({
      url: apiRoutes.API_USER_BIND_EMAIL_SEND,
      method: HttpMethods.POST,
      data: params
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        (!response.data.success && response.data.message) ||
          'Send bind-email OTP failed'
      );
    }

    return response.data.data;
  }

  /**
   * @override
   */
  public async verifyBindEmail(params: {
    email: string;
    token: string;
  }): Promise<PamBindEmailVerifyResult> {
    const response = await this.client.request<
      NextKitApiResult<PamBindEmailVerifyResult>,
      { email: string; token: string }
    >({
      url: apiRoutes.API_USER_BIND_EMAIL_VERIFY,
      method: HttpMethods.POST,
      data: params
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        (!response.data.success && response.data.message) ||
          'Verify bind-email failed'
      );
    }

    return response.data.data;
  }

  /**
   * @override
   */
  public async updateDisplayName(params: {
    display_name: string;
  }): Promise<PamSessionUser> {
    const response = await this.client.request<
      NextKitApiResult<PamSessionUser>,
      { display_name: string }
    >({
      url: apiRoutes.API_USER_DISPLAY_NAME,
      method: HttpMethods.POST,
      data: params
    });

    if (!response.data.success || !response.data.data) {
      throw new Error(
        (!response.data.success && response.data.message) ||
          'Update display name failed'
      );
    }

    return response.data.data;
  }

  public async fetchLinkedLogins(config?: {
    signal?: AbortSignal;
  }): Promise<PamLinkedLogin[]> {
    const response = await this.client.request<
      NextKitApiResult<PamLinkedLogin[]>,
      undefined
    >({
      url: apiRoutes.API_USER_LINKED_LOGINS,
      method: HttpMethods.GET,
      signal: config?.signal,
      disabledDialogError: true
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Load linked logins failed');
    }

    return response.data.data ?? [];
  }

  /**
   * @override
   */
  public async changePassword(params: PamChangePasswordInput): Promise<void> {
    const response = await this.client.request<
      NextKitApiResult<void>,
      PamChangePasswordInput
    >({
      url: apiRoutes.API_USER_PASSWORD,
      method: HttpMethods.POST,
      data: params,
      encryptProps: ['current_password', 'new_password'],
      disabledDialogError: true
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Change password failed');
    }
  }

  /**
   * @override
   */
  public async forgotPassword(params: PamForgotPasswordInput): Promise<void> {
    const response = await this.client.request<
      NextKitApiResult<void>,
      PamForgotPasswordInput
    >({
      url: apiRoutes.API_USER_PASSWORD_FORGOT,
      method: HttpMethods.POST,
      data: params,
      disabledDialogError: true
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Forgot password failed');
    }
  }

  /**
   * @override
   */
  public async verifyResetToken(token: string): Promise<{ valid: boolean }> {
    const response = await this.client.request<
      NextKitApiResult<{ valid: boolean }>,
      { token: string }
    >({
      url: apiRoutes.API_USER_PASSWORD_RESET,
      method: HttpMethods.GET,
      params: { token },
      disabledDialogError: true
    });

    return response.data.success && response.data.data
      ? response.data.data
      : { valid: false };
  }

  /**
   * @override
   */
  public async resetPassword(params: PamResetPasswordInput): Promise<void> {
    const response = await this.client.request<
      NextKitApiResult<void>,
      PamResetPasswordInput
    >({
      url: apiRoutes.API_USER_PASSWORD_RESET,
      method: HttpMethods.POST,
      data: params,
      encryptProps: 'new_password',
      disabledDialogError: true
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Reset password failed');
    }
  }
}
