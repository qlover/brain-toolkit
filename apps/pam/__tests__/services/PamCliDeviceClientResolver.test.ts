import { describe, expect, it } from 'vitest';
import { PamCliDeviceClientResolver } from '@server/services/PamCliDeviceClientResolver';
import { PamCliDeviceCodeStore } from '@server/services/PamCliDeviceCodeStore';

describe('PamCliDeviceClientResolver', () => {
  it('把 Windows 本机整理成授权页能核对的几行', () => {
    const request = new Request(
      'http://pam.localhost/api/pam/cli/device/code',
      {
        headers: { 'x-forwarded-for': '203.0.113.8, 10.0.0.1' }
      }
    );
    const snapshot = PamCliDeviceClientResolver.resolve(request, {
      hostname: 'DESKTOP-QRJ',
      platform: 'win32',
      release: '10.0.19045',
      arch: 'x64',
      cliVersion: '2.2.1'
    });

    expect(snapshot).toEqual({
      ip: '203.0.113.8',
      hostname: 'DESKTOP-QRJ',
      osLabel: 'Windows 10.0.19045 (x64)',
      cliLabel: 'pamenv 2.2.1'
    });
  });

  it('macOS 用系统名而不是 darwin', () => {
    expect(
      PamCliDeviceClientResolver.formatOs('darwin', '24.5.0', 'arm64')
    ).toBe('macOS 24.5.0 (arm64)');
  });
});

describe('PamCliDeviceCodeStore.preview', () => {
  it('只返回核对字段，不带 device_code', () => {
    const record = PamCliDeviceCodeStore.create({
      ip: '127.0.0.1',
      hostname: 'dev-box',
      osLabel: 'Linux 6.8.0 (x64)',
      cliLabel: 'pamenv 2.2.1'
    });
    const preview = PamCliDeviceCodeStore.preview(record.userCode);

    expect(preview?.hostname).toBe('dev-box');
    expect(preview?.ip).toBe('127.0.0.1');
    expect(preview?.osLabel).toBe('Linux 6.8.0 (x64)');
    expect(JSON.stringify(preview)).not.toContain(record.deviceCode);
    expect(PamCliDeviceCodeStore.preview('NOPE-CODE')).toBeNull();
  });

  it('拒绝后授权页不再展示这笔请求', () => {
    const record = PamCliDeviceCodeStore.create({
      ip: '127.0.0.1',
      hostname: 'dev-box',
      osLabel: 'Linux 6.8.0 (x64)',
      cliLabel: 'pamenv 2.2.1'
    });
    PamCliDeviceCodeStore.deny(record.userCode);
    expect(PamCliDeviceCodeStore.preview(record.userCode)).toBeNull();
    expect(PamCliDeviceCodeStore.getByUserCode(record.userCode)?.status).toBe(
      'denied'
    );
  });
});
