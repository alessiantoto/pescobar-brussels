'use server';

import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/app/actions/admin-auth';
import { fail, ok, roleAtLeast, type ActionResult } from '@/lib/admin/types';
import type { Locale } from '@/config/site';
import { getFromEmail, resend } from '@/lib/email';
import { renderEmailTemplatePreview } from '@/lib/email-renderer';
import type {
  EmailTemplateKey,
  EmailTemplatesBundle,
} from '@/lib/email-templates-contract';
import {
  dispatchReviewFollowupEmails,
  getEligibleReviewReservations,
} from '@/lib/review-followup';

export async function adminSendTestTemplateEmail(input: {
  toEmail: string;
  templateKey: EmailTemplateKey;
  locale: Locale;
  bundle: EmailTemplatesBundle;
}): Promise<ActionResult<{ id?: string }>> {
  const session = await getAdminSession();
  if (!session) return fail('Neautorizat.');
  if (!roleAtLeast(session.role, 'admin')) {
    return fail('Doar administratorii pot trimite emailuri de test.');
  }

  const target = input.toEmail.trim();
  if (!target || !target.includes('@')) {
    return fail('Introduceți o adresă de email validă pentru test.');
  }

  if (!resend) {
    return fail('Serviciul Resend nu este configurat (lipsește RESEND_API_KEY).');
  }

  const { subject, html } = renderEmailTemplatePreview(
    input.templateKey,
    input.locale,
    input.bundle,
    {
      firstName: 'Alexandru',
      lastName: 'Popescu',
      date: '2026-12-05',
      time: '19:30',
      partySize: 4,
      zone: 'Salon Principal',
      phone: '+32 499 00 70 22',
      email: target,
      occasion: 'Cină de afaceri',
      notes: 'Masă lângă fereastră',
      subject: 'Eveniment Privat Corporate',
    }
  );

  try {
    const res = await resend.emails.send({
      from: getFromEmail(),
      to: target,
      subject: `[TEST] ${subject}`,
      html,
    });

    if (res.error) {
      return fail(`Eroare Resend: ${res.error.message}`);
    }

    return ok({ id: res.data?.id });
  } catch (err) {
    return fail(
      `Nu s-a putut trimite emailul de test: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

export async function adminGetReviewFollowupSummary(): Promise<
  ActionResult<{
    pendingCount: number;
    sentCount: number;
    delayDays: number;
    enabled: boolean;
  }>
> {
  const session = await getAdminSession();
  if (!session) return fail('Neautorizat.');

  const stats = await getEligibleReviewReservations();
  return ok({
    pendingCount: stats.pending.length,
    sentCount: stats.sentCount,
    delayDays: stats.delayDays,
    enabled: stats.enabled,
  });
}

export async function adminRunReviewFollowupNow(): Promise<
  ActionResult<{ sent: number; skipped: number; errors: string[] }>
> {
  const session = await getAdminSession();
  if (!session) return fail('Neautorizat.');
  if (!roleAtLeast(session.role, 'admin')) {
    return fail('Permisiuni insuficiente.');
  }

  const res = await dispatchReviewFollowupEmails(true);
  revalidatePath('/admin/emails');
  if (!res.ok && res.sent === 0 && res.errors.length > 0) {
    return fail(res.errors[0]);
  }
  return ok({ sent: res.sent, skipped: res.skipped, errors: res.errors });
}
