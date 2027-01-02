import { useState } from 'react';
import { Notice } from '@/components/Notice';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/apiFetch';
import { formatTimestamp } from '@/lib/formatTimestamp';

type Invitation = { code: string; expiresAt: string };

// Crée un lien d'invitation à envoyer à un proche, affiché une seule fois
export function InvitePage() {
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [copied, setCopied] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const link = invitation ? `${window.location.origin}/invitation?code=${invitation.code}` : '';

  async function create() {
    setCreating(true);
    setError(null);
    setCopied(false);
    try {
      setInvitation(await apiFetch<Invitation>('/invitations', { method: 'POST' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue, réessaie.');
    } finally {
      setCreating(false);
    }
  }

  async function copy() {
    setError(null);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      // Presse-papiers refusé par le navigateur (ou site sans HTTPS)
      setError('Copie impossible ici : sélectionne le lien et copie-le à la main.');
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Inviter un proche" backTo="/admin" />
      <p className="text-[15px] leading-relaxed">
        Crée un lien et envoie-le à ton proche par message. Il marche une seule fois, pendant 7
        jours.
      </p>
      {error && <Notice variant="warning">{error}</Notice>}

      {invitation ? (
        <>
          <section className="flex flex-col gap-3.5 rounded-[20px] bg-secondary p-5">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-lg font-semibold">Ton lien est prêt</h2>
              <p className="text-sm text-muted-foreground">
                Valable jusqu'au {formatTimestamp(invitation.expiresAt)}
              </p>
            </div>
            <p className="rounded-[14px] bg-card p-3.5 text-[15px] leading-normal break-all select-all">
              {link}
            </p>
            <Button className="h-12 rounded-full" onClick={copy}>
              <span aria-live="polite">{copied ? 'Lien copié' : 'Copier le lien'}</span>
            </Button>
          </section>
          <Notice variant="info">
            Copie-le maintenant : pour des raisons de sécurité, il ne sera plus affiché. Si tu le
            perds, crée une autre invitation.
          </Notice>
          <Button
            variant="outline"
            disabled={creating}
            className="h-12 rounded-full"
            onClick={create}
          >
            Créer une autre invitation
          </Button>
        </>
      ) : (
        <Button disabled={creating} className="h-12 rounded-full" onClick={create}>
          {creating ? 'Création...' : 'Créer le lien'}
        </Button>
      )}
    </div>
  );
}
