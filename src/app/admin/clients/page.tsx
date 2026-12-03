import { getAdminClients } from '@/app/actions/admin-clients';
import EliteFrame from '../components/EliteFrame';
import ClientsClient from './ClientsClient';

export const dynamic = 'force-dynamic';

export default async function AdminClientsPage() {
  const result = await getAdminClients();
  const clients = result.ok ? result.clients : [];
  const unsubscribedCount = result.unsubscribedCount ?? 0;

  return (
    <EliteFrame
      title="Clienți & Email Marketing"
      subtitle={`${clients.length} contacte eligibile marketing${
        unsubscribedCount > 0
          ? ` · ${unsubscribedCount} dezabonați excluși automat`
          : ''
      }`}
    >
      <ClientsClient initialClients={clients} />
    </EliteFrame>
  );
}
