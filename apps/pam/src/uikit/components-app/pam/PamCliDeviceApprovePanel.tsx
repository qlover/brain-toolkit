'use client';

import { usePageI18nMapping } from '@qlover/next-kit/client';
import { isI18nKey, isNextKitApiError } from '@qlover/next-kit/common';
import clsx from 'clsx';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useWarnTranslations } from '@/uikit/hook/useWarnTranslations';
import type { PamenvDeviceI18nInterface } from '@config/i18n-mapping/PamenvDeviceI18n';
import {
  API_PAM_CLI_DEVICE_APPROVE,
  API_PAM_CLI_DEVICE_DENY,
  API_PAM_CLI_DEVICE_PREVIEW
} from '@config/route';
import type { PamCliDevicePreview } from '@schemas/PamCliSchema';

type DecisionStateType =
  | 'idle'
  | 'approving'
  | 'denying'
  | 'approved'
  | 'denied'
  | 'error';
type PreviewStateType = 'idle' | 'loading' | 'ready' | 'missing';

/**
 * 验证码去掉分隔符后正好 8 位，才去查这笔登录请求。
 *
 * @param value - 输入框里的验证码
 */
function isCompleteUserCode(value: string): boolean {
  return value.replace(/[^A-Za-z0-9]/g, '').length === 8;
}

/**
 * 把服务端的 ISO 时间格式化成当前页面语言。解析失败则交给「未知」。
 *
 * @param iso - 请求创建时间
 * @param locale - 页面语言
 */
function formatRequestedAt(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'medium'
  }).format(date);
}

/**
 * 浏览器端核对并批准 PAM CLI 设备登录。
 */
export function PamCliDeviceApprovePanel() {
  const tt = usePageI18nMapping<PamenvDeviceI18nInterface>();
  const t = useWarnTranslations();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const initialCode = useMemo(
    () => (searchParams?.get('user_code') || '').toUpperCase(),
    [searchParams]
  );
  const [userCode, setUserCode] = useState(initialCode);
  const [state, setState] = useState<DecisionStateType>('idle');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [preview, setPreview] = useState<PamCliDevicePreview | null>(null);
  const [previewState, setPreviewState] = useState<PreviewStateType>('idle');

  useEffect(() => {
    const code = userCode.trim();
    if (!isCompleteUserCode(code)) {
      setPreview(null);
      setPreviewState('idle');
      return;
    }

    let cancelled = false;
    setPreviewState('loading');
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const response = await fetch(
            `${API_PAM_CLI_DEVICE_PREVIEW}?user_code=${encodeURIComponent(code)}`,
            { credentials: 'include' }
          );
          const body: unknown = await response.json();
          if (cancelled) {
            return;
          }
          const data = (
            body as { success?: boolean; data?: PamCliDevicePreview | null }
          ).data;
          if (!response.ok || !data) {
            setPreview(null);
            setPreviewState('missing');
            return;
          }
          setPreview(data);
          setPreviewState('ready');
        } catch {
          if (!cancelled) {
            setPreview(null);
            setPreviewState('missing');
          }
        }
      })();
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userCode]);

  const submitDecision = useCallback(
    async (kind: 'approve' | 'deny') => {
      const code = userCode.trim();
      if (!code) {
        setState('error');
        setMessage(tt.codeRequired);
        return;
      }

      const failed = kind === 'approve' ? tt.approveFailed : tt.denyFailed;
      setState(kind === 'approve' ? 'approving' : 'denying');
      setMessage('');

      try {
        const approveLocale = locale === 'zh' ? 'zh' : 'en';
        const response = await fetch(
          kind === 'approve'
            ? API_PAM_CLI_DEVICE_APPROVE
            : API_PAM_CLI_DEVICE_DENY,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_code: code, locale: approveLocale }),
            credentials: 'include'
          }
        );
        const body: unknown = await response.json();

        if (isNextKitApiError(body)) {
          const translated = isI18nKey(body.id) ? t(body.id) : '';
          throw new Error(
            translated && translated !== body.id ? translated : failed
          );
        }

        const okBody = body as {
          success?: boolean;
          data?: { email?: string };
        };
        if (!response.ok || !okBody.success) {
          throw new Error(failed);
        }

        if (kind === 'approve') {
          setEmail(okBody.data?.email || '');
          setState('approved');
          setMessage(tt.success);
          return;
        }
        setState('denied');
        setMessage(tt.deniedMessage);
      } catch (error) {
        setState('error');
        setMessage(error instanceof Error ? error.message : String(error));
      }
    },
    [
      locale,
      t,
      tt.approveFailed,
      tt.codeRequired,
      tt.deniedMessage,
      tt.denyFailed,
      tt.success,
      userCode
    ]
  );

  const showValue = (value: string): string => {
    const trimmed = value.trim();
    return trimmed ? trimmed : tt.unknown;
  };

  const rows: ReadonlyArray<{
    readonly label: string;
    readonly value: string;
  }> = preview
    ? [
        {
          label: tt.requestedAt,
          value: showValue(formatRequestedAt(preview.requestedAt, locale))
        },
        { label: tt.ip, value: showValue(preview.ip) },
        { label: tt.device, value: showValue(preview.hostname) },
        { label: tt.os, value: showValue(preview.osLabel) },
        { label: tt.cli, value: showValue(preview.cliLabel) }
      ]
    : [];

  return (
    <div
      data-testid="PamCliDeviceApprovePanel"
      className="mx-auto flex w-full max-w-lg flex-col gap-6 px-6 py-16 text-primary-text"
    >
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-primary-text">
          {tt.heading}
        </h1>
        <p className="text-sm leading-relaxed text-secondary-text">
          {tt.subtitle}
        </p>
      </div>

      <label className="flex flex-col gap-2 text-sm text-secondary-text">
        <span>{tt.codeLabel}</span>
        <input
          data-testid="PamCliDeviceUserCodeInput"
          className="rounded-md border border-primary-border bg-secondary px-3 py-2 font-mono tracking-widest text-primary-text uppercase placeholder-tertiary-text focus:outline-none focus:ring-2 focus:ring-brand"
          value={userCode}
          onChange={(event) => setUserCode(event.target.value.toUpperCase())}
          placeholder={tt.codePlaceholder}
          autoComplete="one-time-code"
        />
      </label>

      {previewState === 'loading' ? (
        <p className="text-sm text-secondary-text">{tt.loading}</p>
      ) : null}

      {previewState === 'missing' ? (
        <p className="text-sm leading-relaxed text-secondary-text">
          {tt.requestMissing}
        </p>
      ) : null}

      {previewState === 'ready' && preview ? (
        <section
          data-testid="PamCliDeviceRequestDetails"
          className="flex flex-col gap-3 rounded-md border border-primary-border bg-secondary px-4 py-4"
        >
          <h2 className="text-sm font-medium text-primary-text">
            {tt.requestHeading}
          </h2>
          <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
            {rows.map((row) => (
              <div
                data-testid="PamCliDeviceApprovePanel"
                key={row.label}
                className="contents"
              >
                <dt className="text-secondary-text">{row.label}</dt>
                <dd className="break-all font-medium text-primary-text">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-sm leading-relaxed text-secondary-text">
            {tt.unrecognized}
          </p>
        </section>
      ) : null}

      <div className="flex gap-3">
        <button
          data-testid="PamCliDeviceDenyButton"
          type="button"
          disabled={
            state === 'approving' ||
            state === 'denying' ||
            state === 'approved' ||
            state === 'denied'
          }
          onClick={() => {
            void submitDecision('deny');
          }}
          className="flex-1 rounded-md border border-primary-border bg-elevated px-4 py-2 text-sm font-medium text-primary-text transition hover:opacity-90 disabled:opacity-60"
        >
          {state === 'denying'
            ? tt.denying
            : state === 'denied'
              ? tt.denied
              : tt.deny}
        </button>
        <button
          data-testid="PamCliDeviceApproveButton"
          type="button"
          disabled={
            state === 'approving' ||
            state === 'denying' ||
            state === 'approved' ||
            state === 'denied'
          }
          onClick={() => {
            void submitDecision('approve');
          }}
          className={clsx(
            'flex-1 rounded-md px-4 py-2 text-sm font-medium transition',
            state === 'approved'
              ? 'border border-primary-border bg-elevated text-secondary-text'
              : 'bg-brand text-white hover:opacity-90 disabled:opacity-60'
          )}
        >
          {state === 'approving'
            ? tt.approving
            : state === 'approved'
              ? tt.authorized
              : tt.approve}
        </button>
      </div>

      {message ? (
        <p
          className={clsx(
            'text-sm leading-relaxed',
            state === 'error' ? 'text-red-500' : 'text-secondary-text'
          )}
        >
          {message}
          {email ? ` (${email})` : ''}
        </p>
      ) : null}
    </div>
  );
}
