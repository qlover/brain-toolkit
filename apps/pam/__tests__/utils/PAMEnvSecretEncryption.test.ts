import { describe, expect, it } from 'vitest';
import {
  PAM_ENV_SECRET_PREFIX,
  PAMEnvSecretEncryption
} from '@server/utils/PAMEnvSecretEncryption';

const TEST_KEY = 'base64:ZrNkJ4d7VfrLZPP0/ksjINC5XIRKmrIr1bPd+l+Wi7o=';

describe('PAMEnvSecretEncryption', () => {
  const encryption = new PAMEnvSecretEncryption(TEST_KEY);

  it('encrypts and decrypts plaintext', () => {
    const ciphertext = encryption.encrypt('super-secret');
    expect(ciphertext.startsWith(PAM_ENV_SECRET_PREFIX)).toBe(true);
    expect(encryption.decrypt(ciphertext)).toBe('super-secret');
  });

  it('encrypts only sensitive plaintext values', () => {
    const existingCipher = encryption.encrypt('kept');
    const result = encryption.encryptSensitiveVariables([
      { key: 'PLAIN', value: 'visible', sensitive: false },
      { key: 'NEW_SECRET', value: 'fresh', sensitive: true },
      { key: 'OLD_SECRET', value: existingCipher, sensitive: true }
    ]);

    expect(result[0]).toEqual({
      key: 'PLAIN',
      value: 'visible',
      sensitive: false
    });
    expect(result[1]?.sensitive).toBe(true);
    expect(result[1]?.value.startsWith(PAM_ENV_SECRET_PREFIX)).toBe(true);
    expect(encryption.decrypt(result[1]!.value)).toBe('fresh');
    expect(result[2]?.value).toBe(existingCipher);
  });

  it('decrypts sensitive ciphertext values for export', () => {
    const encrypted = encryption.encryptSensitiveVariables([
      { key: 'PLAIN', value: 'visible', sensitive: false },
      { key: 'SECRET', value: 'hidden', sensitive: true }
    ]);
    const decrypted = encryption.decryptSensitiveVariables(encrypted);
    expect(decrypted[0]?.value).toBe('visible');
    expect(decrypted[1]?.value).toBe('hidden');
  });

  it('解密失败时只报变量名，不带解密密钥', () => {
    const otherKey = `base64:${Buffer.alloc(32, 7).toString('base64')}`;
    const other = new PAMEnvSecretEncryption(otherKey);
    const ciphertext = encryption.encrypt('hidden');

    expect(() =>
      other.decryptSensitiveVariables([
        { key: 'SECRET', value: ciphertext, sensitive: true }
      ])
    ).toThrow(/^解密敏感变量 "SECRET" 失败：/);

    try {
      other.decryptSensitiveVariables([
        { key: 'SECRET', value: ciphertext, sensitive: true }
      ]);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      expect(message).not.toContain(otherKey);
      expect(message).not.toContain('PAM_ENV_SECRET_KEY');
    }
  });

  it('derives a stable, per-environment sensitive placeholder', () => {
    const a = encryption.sensitivePlaceholder(
      '11111111-1111-1111-1111-111111111111'
    );
    const b = encryption.sensitivePlaceholder(
      '22222222-2222-2222-2222-222222222222'
    );
    expect(a).toMatch(/^__PAM_SENSITIVE_[0-9a-f]{24}__$/);
    expect(
      encryption.sensitivePlaceholder('11111111-1111-1111-1111-111111111111')
    ).toBe(a);
    expect(b).not.toBe(a);
  });
});
