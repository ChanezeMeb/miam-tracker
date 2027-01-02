import { useState } from 'react';
import { Notice } from '@/components/Notice';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import { apiFetch } from '@/lib/apiFetch';
import type { PendingInvitation } from '@/lib/apiTypes';
import { formatTimestamp } from '@/lib/formatTimestamp';

// Invitations pas encore utilisées. Leur lien n'est plus visible : on peut seulement les annuler.
export function PendingInvitations() {
  const { data, error, reload } = useApiData<{ invitations: PendingInvitation[] }>('/invitations');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const invitations = data?.invitations ?? [];

  async function cancel(id: string) {
    if (!window.confirm('Annuler cette invitation ? Son lien ne marchera plus.')) return;
    setCancelError(null);
    try {
      await apiFetch(`/invitations/${id}`, { method: 'DELETE' });
    } catch (err) {
      setCancelError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
    }
    reload();
  }

  const message = cancelError ?? error;
  return (
    <>
      {message && <Notice variant="warning">{message}</Notice>}
      {invitations.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">
            {invitations.length === 1
              ? '1 invitation en attente'
              : `${invitations.length} invitations en attente`}
          </h2>
          <ul className="flex flex-col gap-2">
            {invitations.map((invitation) => (
              <li
                key={invitation.id}
                className="flex items-center gap-3 rounded-2xl bg-secondary px-4 py-3"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[15px] font-semibold">
                    Créée le {formatTimestamp(invitation.createdAt)}
                  </span>
                  <span className="text-[13px] text-muted-foreground">
                    Expire le {formatTimestamp(invitation.expiresAt)}
                  </span>
                </span>
                <Button
                  variant="ghost"
                  className="h-11 rounded-full"
                  onClick={() => cancel(invitation.id)}
                >
                  Annuler
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
