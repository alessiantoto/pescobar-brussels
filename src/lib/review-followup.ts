import { type Locale } from '@/config/site';
import { getAdminRestaurantSettings } from '@/lib/admin/settings-repo';
import { writeAuditLog } from '@/lib/audit';
import { getFromEmail, resend } from '@/lib/email';
import { renderEmailTemplatePreview } from '@/lib/email-renderer';
import {
  resolveEmailTemplatesBundle,
} from '@/lib/email-templates-contract';
import { ZONE_LABELS, type ReservationRow } from '@/lib/reservations-contract';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase/admin';

function isoDaysAgoInBrussels(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Brussels',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
}

export { resolveEmailTemplatesBundle };

export async function getEligibleReviewReservations(): Promise<{
  pending: ReservationRow[];
  sentCount: number;
  delayDays: number;
  enabled: boolean;
}> {
  const { settings } = await getAdminRestaurantSettings();
  const bundle = resolveEmailTemplatesBundle(settings.email_templates);
  const delayDays = Math.max(1, Math.min(30, bundle.reviewAutomation.delayDays || 7));

  if (!isSupabaseConfigured()) {
    return {
      pending: [],
      sentCount: 0,
      delayDays,
      enabled: bundle.reviewAutomation.enabled,
    };
  }

  const targetMaxDate = isoDaysAgoInBrussels(delayDays);
  const targetMinDate = isoDaysAgoInBrussels(delayDays + 14); // 14-day safety window so very old guests aren't spammed retroactively

  const [{ data: reservations }, { data: sentLogs }] = await Promise.all([
    supabaseAdmin
      .from('reservations')
      .select('*')
      .lte('reservation_date', targetMaxDate)
      .gte('reservation_date', targetMinDate)
      .not('status', 'in', '("cancelled","no_show")')
      .not('email', 'is', null)
      .order('reservation_date', { ascending: false })
      .limit(100),
    supabaseAdmin
      .from('audit_log')
      .select('entity_id')
      .eq('action', 'email.review_followup')
      .limit(1000),
  ]);

  const alreadySentIds = new Set(
    (sentLogs ?? []).map((l) => String(l.entity_id || ''))
  );

  const seenEmailsInWindow = new Set<string>();
  const pending: ReservationRow[] = [];

  for (const row of (reservations ?? []) as ReservationRow[]) {
    const email = (row.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) continue;
    if (alreadySentIds.has(row.id)) continue;
    if (seenEmailsInWindow.has(email)) continue;
    seenEmailsInWindow.add(email);
    pending.push(row);
  }

  return {
    pending,
    sentCount: alreadySentIds.size,
    delayDays,
    enabled: bundle.reviewAutomation.enabled,
  };
}

export async function dispatchReviewFollowupEmails(forceWhenDisabled = false): Promise<{
  ok: boolean;
  sent: number;
  skipped: number;
  errors: string[];
}> {
  if (!resend) {
    return { ok: false, sent: 0, skipped: 0, errors: ['RESEND_API_KEY lipsește.'] };
  }

  const { settings } = await getAdminRestaurantSettings();
  const bundle = resolveEmailTemplatesBundle(settings.email_templates);

  if (!bundle.reviewAutomation.enabled && !forceWhenDisabled) {
    return { ok: true, sent: 0, skipped: 0, errors: [] };
  }

  const { pending } = await getEligibleReviewReservations();
  const fromEmail = getFromEmail();

  let sent = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const row of pending.slice(0, 25)) {
    const email = (row.email || '').trim();
    if (!email) {
      skipped++;
      continue;
    }

    const locale = (['fr', 'nl', 'en', 'ro'].includes(row.locale)
      ? row.locale
      : 'fr') as Locale;

    const { subject, html } = renderEmailTemplatePreview(
      'review_followup',
      locale,
      bundle,
      {
        firstName: row.first_name,
        lastName: row.last_name === '-' ? '' : row.last_name,
        date: row.reservation_date,
        time: row.reservation_time.slice(0, 5),
        partySize: row.party_size,
        zone: ZONE_LABELS[row.zone] || row.zone,
        email,
      }
    );

    try {
      const res = await resend.emails.send({
        from: fromEmail,
        to: email,
        subject,
        html,
      });

      if (res.error) {
        errors.push(`${email}: ${res.error.message}`);
        continue;
      }

      await writeAuditLog({
        actorEmail: 'cron@pescobar-system',
        action: 'email.review_followup',
        entity: 'reservation',
        entityId: row.id,
        summary: `Email recenzie Google trimis către ${email} (rezervare ${row.reservation_date})`,
        diff: { email, reservation_date: row.reservation_date, locale },
      });

      sent++;
    } catch (err) {
      errors.push(`${email}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return { ok: errors.length === 0, sent, skipped, errors };
}
