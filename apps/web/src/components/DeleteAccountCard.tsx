import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { authClient } from '@/lib/authClient';
import { authErrorMessage } from '@/lib/authErrorMessage';

// Suppression du compte : sur « Mon compte » et sur l'écran d'un compte désactivé
export function DeleteAccountCard() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const confirmed = window.confirm(
      'Supprimer ton compte et toutes tes données ? Cette action est définitive.',
    );
    if (!confirmed) {
      return;
    }
    const { error: deleteError } = await authClient.deleteUser({
      password: String(form.get('password')),
    });
    if (deleteError) {
      setError(authErrorMessage(deleteError));
      return;
    }
    navigate('/connexion', { replace: true });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Supprimer mon compte</CardTitle>
        <CardDescription>
          Ton compte et toutes tes données (profil, pesées, mensurations, repas) seront effacés
          définitivement.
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
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" variant="destructive" className="self-start">
            Supprimer mon compte
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
