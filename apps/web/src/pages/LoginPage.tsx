import { type FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { AuthCard } from '@/components/AuthCard';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { authClient } from '@/lib/authClient';
import { authErrorMessage } from '@/lib/authErrorMessage';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: session } = authClient.useSession();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Page d'origine (si on a été redirigée vers la connexion)
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (session) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);

    const { error } = await authClient.signIn.email({
      email: String(form.get('email')),
      password: String(form.get('password')),
    });

    setSubmitting(false);
    if (error) {
      setError(authErrorMessage(error));
      return;
    }
    navigate(from, { replace: true });
  }

  return (
    <AuthCard title="Connexion" description="Content de te revoir !">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
        />
        <FormField
          id="password"
          name="password"
          label="Mot de passe"
          type="password"
          autoComplete="current-password"
          required
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Connexion...' : 'Se connecter'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Tu as reçu un code ?{' '}
          <Link to="/invitation" className="font-medium text-foreground underline">
            Créer ton compte
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
