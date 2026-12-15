import { describe, expect, it } from 'vitest';
import { PamCliI18n } from '../src/i18n/PamCliI18n';
import {
  PAMENV_CLI_NOT_LOGGED_IN,
  PAMENV_CLI_NOT_LOGGED_IN_LOCAL
} from '../src/i18n/identifier/pamenv_cli';
import { PamCliApiError } from '../src/impls/PamCliApiError';
import {
  formatPamenvFailureLine,
  PamenvLoginPrompt
} from '../src/impls/PamenvLoginPrompt';

describe('PamenvLoginPrompt', () => {
  it('只有登录失效这类错误才建议重新登录', () => {
    expect(
      PamenvLoginPrompt.isRecoverable(
        new PamCliApiError({ id: 'api:not_authorized', httpStatus: 400 })
      )
    ).toBe(true);
    expect(
      PamenvLoginPrompt.isRecoverable(
        new PamCliApiError({ id: 'api:login_required', httpStatus: 400 })
      )
    ).toBe(true);
    expect(
      PamenvLoginPrompt.isRecoverable(
        new PamCliApiError({ id: 'api:permission_denied', httpStatus: 400 })
      )
    ).toBe(false);
    expect(
      PamenvLoginPrompt.isRecoverable(new Error('没有该操作的权限'))
    ).toBe(false);
    expect(
      PamenvLoginPrompt.isRecoverable(
        new Error(PamCliI18n.t(PAMENV_CLI_NOT_LOGGED_IN))
      )
    ).toBe(true);
    expect(
      PamenvLoginPrompt.isRecoverable(
        new Error(
          PamCliI18n.t(PAMENV_CLI_NOT_LOGGED_IN_LOCAL, {
            path: 'D:\\repo\\.pam'
          })
        )
      )
    ).toBe(true);
  });

  it('失败句带上 pamenv 前缀，已有前缀不重复', () => {
    expect(formatPamenvFailureLine('登录已失效')).toBe('pamenv: 登录已失效');
    expect(formatPamenvFailureLine('pamenv: 已有')).toBe('pamenv: 已有');
  });
});
