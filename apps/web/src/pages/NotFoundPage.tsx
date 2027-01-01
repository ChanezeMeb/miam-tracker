import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-3xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground">Cette page n'existe pas (ou plus).</p>
      <Link to="/" className="font-medium underline">
        Retour à l'accueil
      </Link>
    </main>
  );
}
