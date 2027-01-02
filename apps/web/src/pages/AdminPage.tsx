import { Link } from 'react-router';
import { AccountStatus } from '@/components/AccountStatus';
import { Notice } from '@/components/Notice';
import { PageHeader } from '@/components/PageHeader';
import { PendingInvitations } from '@/components/PendingInvitations';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import type { UserAccount } from '@/lib/apiTypes';
import { authClient } from '@/lib/authClient';

// Espace admin : les comptes et les invitations en attente
export function AdminPage() {
  const { data: session } = authClient.useSession();
  const { data, error } = useApiData<{ users: UserAccount[] }>('/users');
  const users = data?.users;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Administration" backTo="/compte" />
      <Button asChild className="h-12 rounded-full">
        <Link to="/admin/inviter">Inviter un proche</Link>
      </Button>

      {error && <Notice variant="warning">{error}</Notice>}
      {!users && !error && <p className="text-muted-foreground">Chargement...</p>}

      {users && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">
            {users.length === 1 ? '1 compte' : `${users.length} comptes`}
          </h2>
          <ul className="divide-y divide-accent rounded-[20px] bg-card px-4 py-1">
            {users.map((account) => (
              <li key={account.id}>
                <Link
                  to={`/admin/comptes/${account.id}`}
                  className="flex items-center gap-3 py-3 text-foreground no-underline"
                >
                  <span
                    aria-hidden
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background font-semibold text-secondary-foreground"
                  >
                    {account.firstName.charAt(0).toUpperCase()}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[15px] font-semibold break-words">
                      {account.firstName}
                      {account.id === session?.user.id && ' (toi)'}
                    </span>
                    <span className="truncate text-[13px] text-muted-foreground">
                      {account.email}
                    </span>
                  </span>
                  <AccountStatus account={account} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <PendingInvitations />
      <Notice variant="info">
        Les pesées, les repas et le profil santé restent privés, même pour les admins.
      </Notice>
    </div>
  );
}
