/**
 * PAM API 结构化失败：保留 NextKit `id`（i18n key），不压成含糊字符串。
 *
 * `id` 是稳定业务码；`message` / `data` / `httpStatus` / `requestId` 供展示与排障。
 * 插件场景请经 {@link PamCliErrorPresenter.toDisplayError} 再抛，避免刷 stack。
 */
export class PamCliApiError extends Error {
  public readonly id: string;
  public readonly requestId?: string;
  public readonly data?: unknown;
  public readonly httpStatus: number;

  constructor(params: {
    readonly id: string;
    readonly message?: string;
    readonly requestId?: string;
    readonly data?: unknown;
    readonly httpStatus: number;
  }) {
    const detail =
      params.message?.trim() ||
      (params.data !== undefined
        ? `${params.id} ${safeJson(params.data)}`
        : `PAM API error (HTTP ${String(params.httpStatus)}): ${params.id}`);
    super(detail);
    this.name = 'PamCliApiError';
    this.id = params.id;
    this.requestId = params.requestId;
    this.data = params.data;
    this.httpStatus = params.httpStatus;
  }

  /**
   * 给命令行的错误文案。
   *
   * 平时只有一句。指定 `headline` 时压过笼统译文（例如已有邮箱仍收到「未授权」）。
   * 否则用错误码译文，没有译文再用 401/403 友好标题或接口 message。
   * `verbose` 时再附上 id、httpStatus、requestId、data，供 `PAMENV_DEBUG` 排障。
   *
   * @param translate - 可选：`id` → 本地化文案（PAM `api:*`）
   * @param options.headline - 优先于译文的核心句
   * @param options.friendlyHeadline - 没有译文时的 401/403 标题
   * @param options.verbose - 为 true 时附带排障字段
   */
  public formatForCli(
    translate?: (id: string) => string | undefined,
    options?: {
      readonly headline?: string;
      readonly friendlyHeadline?: string;
      readonly verbose?: boolean;
    }
  ): string {
    const translated = translate?.(this.id)?.trim();
    const localized =
      translated && translated !== this.id ? translated : undefined;
    const forced = options?.headline?.trim();
    const friendly = options?.friendlyHeadline?.trim();
    const rawMessage = this.message?.trim() || '';
    const usableMessage =
      rawMessage &&
      rawMessage !== this.id &&
      !rawMessage.startsWith('PAM API error (HTTP ')
        ? rawMessage
        : undefined;
    const headline = forced || localized || friendly || usableMessage || this.id;
    if (options?.verbose !== true) {
      return headline;
    }

    const lines = [headline];
    if (this.id && !headline.includes(this.id)) {
      lines.push(`id: ${this.id}`);
    }
    lines.push(`httpStatus: ${String(this.httpStatus)}`);
    if (this.requestId) {
      lines.push(`requestId: ${this.requestId}`);
    }
    if (this.data !== undefined) {
      lines.push(`data: ${safeJson(this.data)}`);
    }
    return lines.join('\n');
  }
}

function safeJson(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}
