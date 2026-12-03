import crypto from 'node:crypto';
import { SITE_CONFIG } from '@/config/site';
import { writeAuditLog } from '@/lib/audit';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase/admin';

const SETTINGS_KEY = 'marketing_unsubscribed';

function getSigningSecret(): string {
  return (
    process.env.UNSUBSCRIBE_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.RESEND_API_KEY?.trim() ||
    'pescobar-brussels-gdpr-unsubscribe-v1'
  );
}

export function normalizeMarketingEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function signUnsubscribeToken(email: string): string {
  const clean = normalizeMarketingEmail(email);
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(clean)
    .digest('hex');
}

export function verifyUnsubscribeToken(email: string, token: string): boolean {
  const clean = normalizeMarketingEmail(email);
  if (!clean || !clean.includes('@') || !token) return false;
  const expected = signUnsubscribeToken(clean);
  if (expected.length !== token.length) return false;
  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, 'utf8'),
      Buffer.from(token, 'utf8')
    );
  } catch {
    return false;
  }
}

export function buildUnsubscribePageUrl(email: string, lang = 'fr'): string {
  const clean = normalizeMarketingEmail(email);
  const token = signUnsubscribeToken(clean);
  return `${SITE_CONFIG.domain}/unsubscribe?email=${encodeURIComponent(
    clean
  )}&token=${encodeURIComponent(token)}&lang=${encodeURIComponent(lang)}`;
}

export function buildOneClickUnsubscribeApiUrl(email: string): string {
  const clean = normalizeMarketingEmail(email);
  const token = signUnsubscribeToken(clean);
  return `${SITE_CONFIG.domain}/api/unsubscribe?email=${encodeURIComponent(
    clean
  )}&token=${encodeURIComponent(token)}`;
}

/**
 * Fetches all permanently unsubscribed email addresses from Supabase.
 * Survives new reservations forever so unsubscribed guests are never re-added to marketing lists.
 */
export async function getUnsubscribedEmails(): Promise<Set<string>> {
  const result = new Set<string>();
  if (!isSupabaseConfigured()) return result;

  try {
    const [{ data: settingsRow }, { data: auditRows }] = await Promise.all([
      supabaseAdmin
        .from('site_settings')
        .select('value')
        .eq('key', SETTINGS_KEY)
        .maybeSingle(),
      supabaseAdmin
        .from('audit_log')
        .select('actor_email, diff')
        .eq('action', 'marketing.unsubscribe')
        .limit(2000),
    ]);

    if (settingsRow?.value && Array.isArray(settingsRow.value)) {
      for (const item of settingsRow.value) {
        if (typeof item === 'string' && item.includes('@')) {
          result.add(normalizeMarketingEmail(item));
        }
      }
    }

    if (auditRows && Array.isArray(auditRows)) {
      for (const row of auditRows) {
        const diffEmail =
          row.diff && typeof row.diff === 'object' && 'email' in row.diff
            ? String((row.diff as Record<string, unknown>).email || '')
            : '';
        const candidate = diffEmail || String(row.actor_email || '');
        if (candidate.includes('@')) {
          result.add(normalizeMarketingEmail(candidate));
        }
      }
    }
  } catch (err) {
    console.warn('[Unsubscribe] Failed reading unsubscribed list:', err);
  }

  return result;
}

/**
 * Permanently adds an email to the marketing suppression list in Supabase.
 */
export async function addUnsubscribedEmail(
  email: string,
  source: 'link_click' | 'one_click_post' | 'admin' = 'link_click'
): Promise<boolean> {
  const clean = normalizeMarketingEmail(email);
  if (!clean || !clean.includes('@')) return false;
  if (!isSupabaseConfigured()) return false;

  try {
    const existing = await getUnsubscribedEmails();
    existing.add(clean);
    const updatedList = Array.from(existing).sort();

    const { error } = await supabaseAdmin.from('site_settings').upsert(
      {
        key: SETTINGS_KEY,
        value: updatedList,
        updated_by: clean,
      },
      { onConflict: 'key' }
    );

    if (error) {
      console.error('[Unsubscribe] DB upsert error:', error.message);
      return false;
    }

    await writeAuditLog({
      actorEmail: clean,
      action: 'marketing.unsubscribe',
      entity: 'settings',
      entityId: SETTINGS_KEY,
      summary: `Dezabonare marketing GDPR: ${clean}`,
      diff: { email: clean, source },
    });

    return true;
  } catch (err) {
    console.error('[Unsubscribe] Unexpected error:', err);
    return false;
  }
}
