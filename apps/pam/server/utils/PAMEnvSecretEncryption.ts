import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  type BinaryLike,
  type CipherKey
} from 'crypto';
import { PAMEnvSensitivePlaceholderUtil } from '@shared/utils/PAMEnvSensitivePlaceholderUtil';
import type { PAMVariable } from '@schemas/PAMEnvironmentSchema';
import type { EncryptorInterface } from '@qlover/fe-corekit/encrypt';

/** 环境变量密文前缀，标明这是本类写出的 AES-GCM。 */
export const PAM_ENV_SECRET_PREFIX = 'enc:v1:' as const;

function toUint8Array(data: Buffer): Uint8Array {
  return Uint8Array.from(data);
}

function concatUint8(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}

/**
 * 用 `PAM_ENV_SECRET_KEY` 对敏感环境变量做 AES-256-GCM 落库加密。
 *
 * 只加密标记为 sensitive 的值，读出时再解密；接口层仍会脱敏。
 * 解密失败时只报变量名和原因，不带上密钥本身。
 *
 * @example
 * const crypto = new PAMEnvSecretEncryption(process.env.PAM_ENV_SECRET_KEY!);
 * const stored = crypto.encryptSensitiveVariables(variables);
 */
export class PAMEnvSecretEncryption
  implements EncryptorInterface<string, string>
{
  private readonly key: CipherKey;

  /**
   * @param keyMaterial - Base64 密钥，可以带 `base64:` 前缀
   */
  constructor(keyMaterial: string) {
    const raw = keyMaterial.startsWith('base64:')
      ? keyMaterial.slice('base64:'.length)
      : keyMaterial;
    const keyBytes = toUint8Array(Buffer.from(raw, 'base64'));
    if (keyBytes.length !== 32) {
      throw new Error('PAM_ENV_SECRET_KEY must decode to 32 bytes (AES-256)');
    }
    this.key = keyBytes as CipherKey;
  }

  /**
   * 导出时每个环境固定的敏感值占位符。
   * 用 HMAC 从环境 id 推导，不必落库，也无法反推密钥。
   *
   * @param environmentId - 环境 uuid
   */
  public sensitivePlaceholder(environmentId: string): string {
    const token = createHmac('sha256', this.key as BinaryLike)
      .update(`pam-sensitive-placeholder:${environmentId}`)
      .digest('hex')
      .slice(0, 24);
    return PAMEnvSensitivePlaceholderUtil.format(token);
  }

  /**
   * 判断存下来的值是不是本类写出的密文。
   *
   * @param value - 请求或数据库里的变量值
   * @returns 带 {@link PAM_ENV_SECRET_PREFIX} 时为 true
   */
  public isEncrypted(value: string): boolean {
    return value.startsWith(PAM_ENV_SECRET_PREFIX);
  }

  /**
   * @override
   */
  public encrypt(plaintext: string): string {
    const iv = toUint8Array(randomBytes(12));
    const cipher = createCipheriv('aes-256-gcm', this.key, iv as BinaryLike);
    const encrypted = concatUint8(
      toUint8Array(cipher.update(plaintext, 'utf8')),
      toUint8Array(cipher.final())
    );
    const tag = toUint8Array(cipher.getAuthTag());
    return `${PAM_ENV_SECRET_PREFIX}${toBase64(iv)}:${toBase64(encrypted)}:${toBase64(tag)}`;
  }

  /**
   * @override
   */
  public decrypt(ciphertext: string): string {
    if (!this.isEncrypted(ciphertext)) {
      throw new Error('Invalid PAM env secret ciphertext prefix');
    }
    const payload = ciphertext.slice(PAM_ENV_SECRET_PREFIX.length);
    const [ivB64, dataB64, tagB64] = payload.split(':');
    if (!ivB64 || !dataB64 || !tagB64) {
      throw new Error('Invalid PAM env secret ciphertext format');
    }
    const iv = toUint8Array(Buffer.from(ivB64, 'base64'));
    const data = toUint8Array(Buffer.from(dataB64, 'base64'));
    const tag = toUint8Array(Buffer.from(tagB64, 'base64'));
    const decipher = createDecipheriv(
      'aes-256-gcm',
      this.key,
      iv as BinaryLike
    );
    decipher.setAuthTag(tag as NodeJS.ArrayBufferView);
    return Buffer.from(
      concatUint8(
        toUint8Array(decipher.update(data)),
        toUint8Array(decipher.final())
      )
    ).toString('utf8');
  }

  /**
   * 把敏感明文加密后再写入。
   * 已经是密文的值、以及非敏感值保持原样。
   *
   * @param variables - 合并、校验之后的变量
   * @returns 可以写入 JSONB 的变量
   */
  public encryptSensitiveVariables(variables: PAMVariable[]): PAMVariable[] {
    return variables.map((variable: PAMVariable): PAMVariable => {
      if (!variable.sensitive) {
        return variable;
      }
      const value = variable.value;
      if (value.trim() === '' || this.isEncrypted(value)) {
        return variable;
      }
      return {
        ...variable,
        value: this.encrypt(value)
      };
    });
  }

  /**
   * 把敏感密文解成明文，供所有者导出。
   * 非敏感值、以及尚未加密的值保持原样。
   * 解密失败时抛出的错误带上变量名和原因，不包含解密密钥。
   *
   * @param variables - 从存储读出的变量
   * @returns 值为明文的变量列表
   */
  public decryptSensitiveVariables(variables: PAMVariable[]): PAMVariable[] {
    return variables.map((variable: PAMVariable): PAMVariable => {
      if (!variable.sensitive || !this.isEncrypted(variable.value)) {
        return variable;
      }
      try {
        return {
          ...variable,
          value: this.decrypt(variable.value)
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`解密敏感变量 "${variable.key}" 失败：${message}`);
      }
    });
  }
}
