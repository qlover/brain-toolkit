import { confirm } from '@inquirer/prompts';
import { LoginCommand } from '../commands/LoginCommand';
import { PamCliI18n } from '../i18n/PamCliI18n';
import {
  PAMENV_CLI_API_UNAUTHORIZED,
  PAMENV_CLI_LOGIN_NOW_PROMPT,
  PAMENV_CLI_NOT_LOGGED_IN,
  PAMENV_CLI_NOT_LOGGED_IN_LOCAL
} from '../i18n/identifier/pamenv_cli';
import type { PamCliAuthStoreInterface } from '../interfaces/PamCliAuthStoreInterface';
import { PamCliApiClient } from './PamCliApiClient';
import { PamCliApiError } from './PamCliApiError';
import { PamCliErrorPresenter } from './PamCliErrorPresenter';

const LOGIN_RECOVERY_IDS = new Set([
  'api:not_authorized',
  'api:login_required',
  'api:cli_token_invalid'
]);

/**
 * 给插件失败句加上 `pamenv:`，已经带前缀的保持原样。
 *
 * @param raw - 原始错误句
 */
export function formatPamenvFailureLine(raw: string): string {
  const message = raw.trim();
  return message.startsWith('pamenv:') ? message : `pamenv: ${message}`;
}

/**
 * 登录失效时询问是否立刻打开浏览器。
 * 只有交互终端才会问；CI 直接交给原来的退出路径。
 */
export class PamenvLoginPrompt {
  /**
   * 这种失败重新登录后有机会继续，不是权限或项目配置问题。
   *
   * @param error - 注入抛出的原始异常
   */
  public static isRecoverable(error: unknown): boolean {
    if (error instanceof PamCliApiError) {
      return LOGIN_RECOVERY_IDS.has(error.id);
    }
    const message = error instanceof Error ? error.message : String(error);
    return (
      this.messageHasCopy(message, PAMENV_CLI_NOT_LOGGED_IN) ||
      this.messageHasCopy(message, PAMENV_CLI_NOT_LOGGED_IN_LOCAL) ||
      this.messageHasCopy(message, PAMENV_CLI_API_UNAUTHORIZED)
    );
  }

  /**
   * 文案里带 `{{path}}` 时只对上占位符前面的固定部分。
   *
   * @param message - 已经翻译过的错误句
   * @param key - pamenv 文案键
   */
  protected static messageHasCopy(message: string, key: string): boolean {
    if (message.includes(key)) {
      return true;
    }
    const rendered = PamCliI18n.t(key);
    if (!rendered || rendered === key) {
      return false;
    }
    const head = rendered.split('{{')[0]?.trim() ?? '';
    return head.length > 0 && message.includes(head);
  }

  /**
   * 可以恢复且当前是交互终端时询问。
   * 直接回车或输入 y 并完成浏览器登录后返回 true，调用方再注入一次。
   * 输入 n 直接退出。不能问或不是登录问题时返回 false。
   *
   * @param error - 原始异常，用来判断是不是登录问题
   * @param message - 已经整理好的核心句
   * @param authStore - 当前 `.pam`，登录写回这里
   */
  public static async confirmAndLogin(
    error: unknown,
    message: string,
    authStore: PamCliAuthStoreInterface
  ): Promise<boolean> {
    if (!this.isRecoverable(error) || !this.isInteractive()) {
      return false;
    }
    console.error(formatPamenvFailureLine(message));
    const accepted = await this.askYesNo(
      PamCliI18n.t(PAMENV_CLI_LOGIN_NOW_PROMPT)
    );
    if (!accepted) {
      process.exit(1);
    }
    const apiClient = new PamCliApiClient(authStore);
    try {
      await new LoginCommand(authStore, apiClient).run({ browser: true });
    } catch (loginError) {
      throw await PamCliErrorPresenter.toDisplayError(loginError, {
        authStore,
        keepStack: false,
        verbose: false
      });
    }
    return true;
  }

  /**
   * 标准输入和输出都连着终端时才能询问。
   */
  protected static isInteractive(): boolean {
    return process.stdin.isTTY === true && process.stdout.isTTY === true;
  }

  /**
   * 与 `pamenv fork` / `init` 相同：`(Y/n)`，直接回车视为确认。
   *
   * @param question - 提问文案
   */
  protected static async askYesNo(question: string): Promise<boolean> {
    try {
      return await confirm({
        message: question,
        default: true
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ExitPromptError') {
        process.exit(1);
      }
      throw error;
    }
  }
}
