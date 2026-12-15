import { z } from 'zod';

/**
 * Body for `POST /api/pam/cli/token`.
 */
export const PamCliTokenRequestSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

export type PamCliTokenRequest = z.infer<typeof PamCliTokenRequestSchema>;

/**
 * CLI / PAM UI locales accepted on device approve and token responses.
 */
export const PamCliLocaleSchema = z.enum(['en', 'zh']);

export type PamCliLocale = z.infer<typeof PamCliLocaleSchema>;

/**
 * Successful CLI token response data.
 */
export const PamCliTokenResponseSchema = z.object({
  token: z.string().min(1),
  expiresAt: z.string().min(1),
  user: z.object({
    id: z.string(),
    email: z.string().optional()
  }),
  /** Browser page locale when issued via device approve. */
  locale: PamCliLocaleSchema.optional()
});

export type PamCliTokenResponse = z.infer<typeof PamCliTokenResponseSchema>;

/**
 * Environment export payload; sensitive values are the env placeholder.
 */
export const PamCliExportResponseSchema = z.object({
  projectId: z.string().uuid(),
  projectSlug: z.string().min(1),
  environmentId: z.string().uuid(),
  environmentName: z.string().min(1),
  content: z.string()
});

export type PamCliExportResponse = z.infer<typeof PamCliExportResponseSchema>;

/**
 * CLI 发起设备登录时附带的本机信息。字段都可选，旧 CLI 不传也能登录。
 */
export const PamCliDeviceCodeRequestSchema = z.object({
  /** CLI 界面语言，用来给验证页加上 `/{locale}` 前缀。 */
  locale: PamCliLocaleSchema.optional(),
  hostname: z.string().trim().max(128).optional(),
  platform: z.string().trim().max(32).optional(),
  release: z.string().trim().max(64).optional(),
  arch: z.string().trim().max(32).optional(),
  cliVersion: z.string().trim().max(32).optional()
});

export type PamCliDeviceCodeRequest = z.infer<
  typeof PamCliDeviceCodeRequestSchema
>;

/**
 * Body for `POST /api/pam/cli/device/token` (CLI poll).
 */
export const PamCliDeviceTokenRequestSchema = z.object({
  device_code: z.string().trim().min(1)
});

export type PamCliDeviceTokenRequest = z.infer<
  typeof PamCliDeviceTokenRequestSchema
>;

/**
 * Body for `POST /api/pam/cli/device/approve` (browser session).
 */
export const PamCliDeviceApproveRequestSchema = z.object({
  user_code: z.string().trim().min(1),
  /** Current browser UI locale (`/[locale]/pamenv/device`). */
  locale: PamCliLocaleSchema.optional()
});

export type PamCliDeviceApproveRequest = z.infer<
  typeof PamCliDeviceApproveRequestSchema
>;

/**
 * Response for `POST /api/pam/cli/device/code`.
 */
export const PamCliDeviceCodeResponseSchema = z.object({
  device_code: z.string().min(1),
  user_code: z.string().min(1),
  verification_uri: z.string().min(1),
  verification_uri_complete: z.string().min(1),
  expires_in: z.number().int().positive(),
  interval: z.number().int().positive()
});

export type PamCliDeviceCodeResponse = z.infer<
  typeof PamCliDeviceCodeResponseSchema
>;

/**
 * 授权页只读的登录请求。不含 device_code 和 token。
 */
export const PamCliDevicePreviewSchema = z.object({
  userCode: z.string().min(1),
  requestedAt: z.string().min(1),
  ip: z.string(),
  hostname: z.string(),
  osLabel: z.string(),
  cliLabel: z.string()
});

export type PamCliDevicePreview = z.infer<typeof PamCliDevicePreviewSchema>;
