import { NextResponse } from 'next/server';
import {
  addUnsubscribedEmail,
  normalizeMarketingEmail,
  verifyUnsubscribeToken,
} from '@/lib/marketing-unsubscribe';

export const dynamic = 'force-dynamic';

/**
 * Supports RFC 8058 One-Click Unsubscribe (POST with query params or form/JSON body)
 * as well as direct clicks from the /unsubscribe confirmation page.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  let email = url.searchParams.get('email') || '';
  let token = url.searchParams.get('token') || '';
  let source: 'one_click_post' | 'link_click' = 'one_click_post';

  if (!email || !token) {
    try {
      const contentType = request.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const body = (await request.json()) as Record<string, unknown>;
        email = String(body.email || '');
        token = String(body.token || '');
        source = 'link_click';
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const form = await request.formData();
        email = email || String(form.get('email') || '');
        token = token || String(form.get('token') || '');
      }
    } catch {
      // Fallback to query params only
    }
  } else if (request.headers.get('x-unsubscribe-ui') === '1') {
    source = 'link_click';
  }

  const clean = normalizeMarketingEmail(email);
  if (!verifyUnsubscribeToken(clean, token)) {
    return NextResponse.json(
      { ok: false, error: 'Invalid or expired unsubscribe link.' },
      { status: 400 }
    );
  }

  const saved = await addUnsubscribedEmail(clean, source);
  if (!saved) {
    return NextResponse.json(
      { ok: false, error: 'Could not save preference. Please try again.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, email: clean });
}
