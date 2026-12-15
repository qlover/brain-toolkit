import type { PamCliDeviceCodeRequest } from '@schemas/PamCliSchema';
import { getClientIpFromRequest } from '@server/utils/getClientIpFromRequest';
import type { NextRequest } from 'next/server';

const OS_PLATFORM_LABEL = {
  win32: 'Windows',
  darwin: 'macOS',
  linux: 'Linux'
} as const;

/**
 * 授权页展示的 CLI 本机快照。空字符串表示当时没采集到。
 */
export type PamCliDeviceClientSnapshotType = {
  readonly ip: string;
  readonly hostname: string;
  readonly osLabel: string;
  readonly cliLabel: string;
};

/**
 * 把设备码请求整理成授权页能核对的本机信息。
 * IP 来自这次 HTTP 请求，其余来自 CLI 主动上报。
 */
export class PamCliDeviceClientResolver {
  /**
   * @param request - CLI 创建授权码的请求
   * @param input - CLI 附带的本机字段，可以缺省
   */
  public static resolve(
    request: NextRequest | Request,
    input?: PamCliDeviceCodeRequest
  ): PamCliDeviceClientSnapshotType {
    const ip = getClientIpFromRequest(request);
    return {
      ip: ip === 'unknown' ? '' : ip,
      hostname: this.clean(input?.hostname),
      osLabel: this.formatOs(input?.platform, input?.release, input?.arch),
      cliLabel: this.formatCli(input?.cliVersion)
    };
  }

  /**
   * 操作系统写成「Windows 10.0.19045 (x64)」这种一眼能认的句子。
   *
   * @param platform - `node:os` 的 `platform()`
   * @param release - `node:os` 的 `release()`
   * @param arch - `node:os` 的 `arch()`
   */
  public static formatOs(
    platform?: string,
    release?: string,
    arch?: string
  ): string {
    const name = this.platformLabel(platform);
    const version = this.clean(release);
    const cpu = this.clean(arch);
    const head = [name, version].filter((part) => part.length > 0).join(' ');
    if (!head && !cpu) {
      return '';
    }
    if (!cpu) {
      return head;
    }
    if (!head) {
      return cpu;
    }
    return `${head} (${cpu})`;
  }

  protected static platformLabel(platform?: string): string {
    const key = this.clean(platform).toLowerCase();
    if (key === 'win32' || key === 'darwin' || key === 'linux') {
      return OS_PLATFORM_LABEL[key];
    }
    return this.clean(platform);
  }

  protected static formatCli(cliVersion?: string): string {
    const version = this.clean(cliVersion);
    if (!version) {
      return '';
    }
    if (version.toLowerCase().startsWith('pamenv')) {
      return version;
    }
    return `pamenv ${version}`;
  }

  protected static clean(value?: string): string {
    return Array.from(value ?? '')
      .filter((char) => {
        const code = char.charCodeAt(0);
        return code > 31 && code !== 127;
      })
      .join('')
      .trim();
  }
}
