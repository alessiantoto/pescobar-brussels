import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import {
  getUnsubscribedEmails,
  normalizeMarketingEmail,
  verifyUnsubscribeToken,
} from '@/lib/marketing-unsubscribe';
import UnsubscribeClient from './UnsubscribeClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Préférences e-mail | Pescobar Seafood Bruxelles',
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string; lang?: string }>;
}) {
  const params = await searchParams;
  const cookieStore = await cookies();
  const rawEmail = params.email || '';
  const cleanEmail = normalizeMarketingEmail(rawEmail);
  const token = params.token || '';
  const lang =
    params.lang ||
    cookieStore.get('NEXT_LOCALE')?.value ||
    'fr';

  const isValidToken = verifyUnsubscribeToken(cleanEmail, token);
  let alreadyUnsubscribed = false;

  if (isValidToken) {
    const unsubscribed = await getUnsubscribedEmails();
    alreadyUnsubscribed = unsubscribed.has(cleanEmail);
  }

  return (
    <UnsubscribeClient
      email={cleanEmail}
      token={token}
      isValidToken={isValidToken}
      alreadyUnsubscribed={alreadyUnsubscribed}
      lang={lang}
    />
  );
}
