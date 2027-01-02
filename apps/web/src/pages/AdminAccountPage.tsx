import { useState } from 'react';
import { useParams } from 'react-router';
import { AccountStatus } from '@/components/AccountStatus';
import { Notice } from '@/components/Notice';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import { apiFetch } from '@/lib/apiFetch';
import type { UserAccount } from '@/lib/apiTypes';
import { formatTimestamp } from '@/lib/formatTimestamp';

// Détail d'un compte, avec le bouton pour le désactiver ou le réactiver
export function AdminAccountPage() {
  const { id = '' } = useParams();
  const path = `/users/${encodeURIComponent(id)}`;
  const { data, error, reload } = useApiData<{ user: UserAccount }>(path);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const account = data?.user;

  async function setDisabled(disabled: boolean) {
    setSaving(true);
    setSaveError(null);
    try {
      await apiFetch(path, { method: 'PATCH', body: { disabled } });
      reload();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Compte" backTo="/admin" />
      {error && <Notice variant="warning">{error}</Notice>}
      {!account && !error && <p className="text-muted-foreground">Chargement...</p>}

      {account && (
        <>
          <section className="flex items-center gap-4">
            <span
              aria-hidden
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-secondary-foreground"
            >
              {account.firstName.charAt(0).toUpperCase()}
            </span>
            <div className="flex min-w-0 flex-col items-start gap-1.5">
              <h2 className="max-w-full text-[22px] font-semibold break-words">
                {account.firstName}
              </h2>
              <AccountStatus account={account} />
            </div>
          </section>

          <dl className="flex flex-col gap-3 rounded-[20px] bg-card p-5 text-[15px]">
            <Row label="Pseudo" value={account.pseudo} />
            <Row label="Email" value={account.email} />
            <Row label="Rôle" value={account.role === 'admin' ? 'Admin' : 'Utilisateur'} />
            <Row label="Inscription" value={formatTimestamp(account.createdAt)} />
            <Row label="Consentement" value={formatTimestamp(account.consentAt)} />
          </dl>

          <Notice variant="info">
            Les pesées, les repas et le profil santé sont privés. Tu n'y as pas accès.
          </Notice>

          {account.role === 'user' && (
            <section className="flex flex-col gap-3 rounded-[20px] bg-card p-5">
              <p className="text-sm leading-relaxed">
                {account.disabledAt
                  ? `${account.firstName} ne peut plus utiliser l'appli. Ses données sont gardées.`
                  : `Si tu désactives ce compte, ${account.firstName} ne pourra plus utiliser l'appli. Ses données seront gardées et tu pourras le réactiver.`}
              </p>
              {saveError && <Notice variant="warning">{saveError}</Notice>}
              <Button
                variant={account.disabledAt ? 'default' : 'secondary'}
                disabled={saving}
                className="h-12 rounded-full"
                onClick={() => setDisabled(!account.disabledAt)}
              >
                {account.disabledAt ? 'Réactiver le compte' : 'Désactiver le compte'}
              </Button>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right break-words">{value}</dd>
    </div>
  );
}
