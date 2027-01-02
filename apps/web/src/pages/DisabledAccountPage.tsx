import { useNavigate } from 'react-router';
import { DeleteAccountCard } from '@/components/DeleteAccountCard';
import { Notice } from '@/components/Notice';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/authClient';

// Compte désactivé par une admin : plus rien n'est accessible, sauf partir
export function DisabledAccountPage() {
  const navigate = useNavigate();

  async function signOut() {
    await authClient.signOut();
    navigate('/connexion', { replace: true });
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-sm flex-col justify-center gap-4 p-4">
      <Notice variant="warning">
        Ton compte a été désactivé. Tes données sont toujours là : contacte une admin pour réactiver
        ton compte, ou supprime-les définitivement ci-dessous.
      </Notice>
      <Button variant="outline" onClick={signOut} className="self-start">
        Se déconnecter
      </Button>
      <DeleteAccountCard />
    </main>
  );
}
