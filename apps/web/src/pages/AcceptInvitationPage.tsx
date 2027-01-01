import { acceptInvitationSchema } from '@miam/shared';
import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { AuthCard } from '@/components/AuthCard';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/authClient';

type FieldErrors = Record<string, string>;

export function AcceptInvitationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);

    // Même schéma que l'API : les erreurs s'affichent avant même l'envoi
    const result = acceptInvitationSchema.safeParse({
      code: form.get('code'),
      email: form.get('email'),
      password: form.get('password'),
      firstName: form.get('firstName'),
      lastName: form.get('lastName') || undefined,
      pseudo: form.get('pseudo'),
      consent: form.get('consent') === 'on',
    });

    if (!result.success) {
      const errors: FieldErrors = {};
      for (const issue of result.error.issues) {
        errors[String(issue.path[0])] ??= issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    // Coupure réseau : fetch échoue sans réponse (null)
    const response = await fetch('/api/invitations/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result.data),
    }).catch(() => null);
    setSubmitting(false);

    if (!response) {
      setError('Connexion impossible. Vérifie ton réseau et réessaie.');
      return;
    }

    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        fields?: FieldErrors;
      };
      setFieldErrors(body.fields ?? {});
      setError(body.error ?? 'Une erreur est survenue, réessaie.');
      return;
    }

    // Le cookie de session est posé : on rafraîchit la session puis on entre dans l'appli
    await authClient.getSession({ query: { disableCookieCache: true } });
    navigate('/', { replace: true });
  }

  return (
    <AuthCard
      title="Bienvenue !"
      description="Crée ton compte avec le code d'invitation que tu as reçu."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormField
          id="code"
          name="code"
          label="Code d'invitation"
          defaultValue={searchParams.get('code') ?? ''}
          placeholder="XXXX-XXXX-XXXX"
          autoCapitalize="characters"
          error={fieldErrors.code}
        />
        <FormField
          id="firstName"
          name="firstName"
          label="Prénom"
          autoComplete="given-name"
          error={fieldErrors.firstName}
        />
        <FormField
          id="lastName"
          name="lastName"
          label="Nom (facultatif)"
          autoComplete="family-name"
          error={fieldErrors.lastName}
        />
        <FormField
          id="pseudo"
          name="pseudo"
          label="Pseudo"
          autoComplete="nickname"
          error={fieldErrors.pseudo}
        />
        <FormField
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          error={fieldErrors.email}
        />
        <FormField
          id="password"
          name="password"
          label="Mot de passe (8 caractères minimum)"
          type="password"
          autoComplete="new-password"
          error={fieldErrors.password}
        />

        <div className="flex flex-col gap-1.5">
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="consent" className="mt-1" />
            <span>
              J'accepte que mes données (poids, repas, profil) soient enregistrées pour le suivi,
              comme expliqué dans la{' '}
              <Link to="/confidentialite" target="_blank" className="font-medium underline">
                politique de confidentialité
              </Link>
              .
            </span>
          </label>
          {fieldErrors.consent && <p className="text-sm text-destructive">{fieldErrors.consent}</p>}
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Création...' : 'Créer mon compte'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Déjà un compte ?{' '}
          <Link to="/connexion" className="font-medium text-foreground underline">
            Se connecter
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
