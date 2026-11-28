import { getAdminRestaurantSettings } from '@/lib/admin/settings-repo';
import {
  getEligibleReviewReservations,
  resolveEmailTemplatesBundle,
} from '@/lib/review-followup';
import EliteFrame from '../components/EliteFrame';
import EmailTemplatesClient from './EmailTemplatesClient';

export const dynamic = 'force-dynamic';

export default async function AdminEmailsPage() {
  const [{ settings }, reviewStats] = await Promise.all([
    getAdminRestaurantSettings(),
    getEligibleReviewReservations(),
  ]);

  const initialBundle = resolveEmailTemplatesBundle(settings.email_templates);

  return (
    <EliteFrame
      title="Template-uri Email & Recenzii"
      subtitle="Editare sigură, preview live pe telefon și automatizare recenzie Google la 7 zile"
    >
      <EmailTemplatesClient
        initialBundle={initialBundle}
        initialPendingReviews={reviewStats.pending.length}
        initialSentReviews={reviewStats.sentCount}
      />
    </EliteFrame>
  );
}
