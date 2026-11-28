import { NextResponse } from 'next/server';
import { dispatchReviewFollowupEmails } from '@/lib/review-followup';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }
  }

  const result = await dispatchReviewFollowupEmails(false);
  return NextResponse.json(result);
}
