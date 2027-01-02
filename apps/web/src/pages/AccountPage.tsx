import { type FormEvent, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { FormField } from '@/components/FormField';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authClient } from '@/lib/authClient';
import { authErrorMessage } from '@/lib/authErrorMessage';

export function AccountPage() {
  const navigate = useNavigate();
  // Retour à l'écran d'où l'on vient (Aujourd'hui ou Objectif)
  const state = useLocation().state as { from?: string } | null;
  const { data: session } = authClient.useSession();
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!session) {
    return null;
  }
  const { user } = session;

  async function signOut() {
    await authClient.signOut();
    navigate('/connexion', { replace: true });
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const { error } = await authClient.changePassword({
      currentPassword: String(form.get('currentPassword')),
      newPassword: String(form.get('newPassword')),
      revokeOtherSessions: true,
    });
    if (error) {
      setPasswordMessage(authErrorMessage(error));
      return;
    }
    formElement.reset();
    setPasswordMessage('Mot de passe modifié.');
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const confirmed = window.confirm(
      'Supprimer ton compte et toutes tes données ? Cette action est définitive.',
    );
    if (!confirmed) {
      return;
    }
    const { error } = await authClient.deleteUser({ password: String(form.get('password')) });
    if (error) {
      setDeleteError(authErrorMessage(error));
      return;
    }
    navigate('/connexion', { replace: true });
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Mon compte" backTo={state?.from ?? '/'} />

      <Card>
        <CardHeader>
          <CardTitle>{user.pseudo}</CardTitle>
          <CardDescription>
            {user.name} {user.lastName} · {user.email}
            {user.role === 'admin' && ' · admin'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={signOut}>
            Se déconnecter
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Changer de mot de passe</CardTitle>
          <CardDescription>Tes autres appareils seront déconnectés.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="flex flex-col gap-4">
            <FormField
              id="currentPassword"
              name="currentPassword"
              label="Mot de passe actuel"
              type="password"
              autoComplete="current-password"
              required
            />
            <FormField
              id="newPassword"
              name="newPassword"
              label="Nouveau mot de passe (8 caractères minimum)"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
            {passwordMessage && (
              <p role="status" className="text-sm">
                {passwordMessage}
              </p>
            )}
            <Button type="submit" variant="secondary" className="self-start">
              Enregistrer
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Supprimer mon compte</CardTitle>
          <CardDescription>
            Ton compte et toutes tes données (profil, pesées, repas) seront effacés définitivement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={deleteAccount} className="flex flex-col gap-4">
            <FormField
              id="deletePassword"
              name="password"
              label="Confirme avec ton mot de passe"
              type="password"
              autoComplete="current-password"
              required
            />
            {deleteError && (
              <p role="alert" className="text-sm text-destructive">
                {deleteError}
              </p>
            )}
            <Button type="submit" variant="destructive" className="self-start">
              Supprimer mon compte
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
