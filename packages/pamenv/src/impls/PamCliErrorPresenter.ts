import {
  PAMENV_CLI_API_ENV_PROTECTED,
  PAMENV_CLI_API_FORBIDDEN,
  PAMENV_CLI_API_UNAUTHORIZED,
  PAMENV_CLI_NOT_LOGGED_IN
} from '../i18n/identifier/pamenv_cli';
import { PamCliI18n } from '../i18n/PamCliI18n';
import type { PamCliAuthStoreInterface } from '../interfaces/PamCliAuthStoreInterface';
import { PamCliApiError } from './PamCliApiError';

export type PamCliDisplayErrorOptionsType = {
  readonly authStore?: PamCliAuthStoreInterface;
  /**
   * 为 true 时保留原 stack（如 `PAMENV_DEBUG=1`）；
   * 默认去掉堆栈，避免 Vite/Next 刷屏。
   */
  readonly keepStack?: boolean;
  /**
   * 为 true 时在核心句后附上 id / httpStatus / requestId。
   * 与 `PAMENV_DEBUG` 对齐。
   */
  readonly verbose?: boolean;
};

/**
 * 把 PAM / 注入错误收成可读文案，供 CLI stderr 与 Vite/Next 插件共用。
 */
export class PamCliErrorPresenter {
  /**
   * 核心错误句。`verbose` 时再附上 id / requestId / httpStatus。
   */
  public static async format(
    error: unknown,
    authStore?: PamCliAuthStoreInterface,
    options?: { readonly verbose?: boolean }
  ): Promise<string> {
    if (error instanceof PamCliApiError) {
      if (authStore) {
        await PamCliI18n.hydrateFromApiOnce(authStore);
      }
      return error.formatForCli((id) => PamCliI18n.lookup(id), {
        headline: await this.resolveSessionHeadline(error, authStore),
        friendlyHeadline: this.resolveAuthFriendlyHeadline(error),
        verbose: options?.verbose
      });
    }
    return error instanceof Error ? error.message : String(error);
  }

  /**
   * 生成给插件抛出的 Error：message 为可读核心句；默认无 stack。
   */
  public static async toDisplayError(
    error: unknown,
    options?: PamCliDisplayErrorOptionsType
  ): Promise<Error> {
    const message = await this.format(error, options?.authStore, {
      verbose: options?.verbose
    });
    const display = new Error(message);
    display.name =
      error instanceof PamCliApiError ? 'PamCliApiError' : 'Error';
    if (options?.keepStack === true && error instanceof Error && error.stack) {
      display.stack = error.stack;
    } else {
      display.stack = undefined;
    }
    return display;
  }

  /**
   * 笼统的「未授权」不能当给用户的那一句。
   * 本地已有邮箱时改为请重新登录；没有邮箱时改为请先登录。
   * 已经拆开的具体错误码仍用各自译文。
   */
  protected static async resolveSessionHeadline(
    error: PamCliApiError,
    authStore?: PamCliAuthStoreInterface
  ): Promise<string | undefined> {
    if (error.id !== 'api:not_authorized') {
      return undefined;
    }
    const email = authStore
      ? (await authStore.getConfig()).email?.trim()
      : '';
    if (email) {
      return PamCliI18n.t(PAMENV_CLI_API_UNAUTHORIZED);
    }
    return PamCliI18n.t(PAMENV_CLI_NOT_LOGGED_IN);
  }

  /**
   * 401/403 友好标题；其它状态返回 undefined。
   */
  public static resolveAuthFriendlyHeadline(
    error: PamCliApiError
  ): string | undefined {
    if (error.httpStatus === 401) {
      return PamCliI18n.t(PAMENV_CLI_API_UNAUTHORIZED);
    }
    if (error.httpStatus !== 403) {
      return undefined;
    }
    if (
      error.id === 'api:pam_env_protected' ||
      error.id.endsWith(':pam_env_protected')
    ) {
      return PamCliI18n.t(PAMENV_CLI_API_ENV_PROTECTED);
    }
    return PamCliI18n.t(PAMENV_CLI_API_FORBIDDEN);
  }
}
