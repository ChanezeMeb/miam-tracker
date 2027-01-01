import { authClient } from '@/lib/authClient';

export function HomePage() {
  const { data: session } = authClient.useSession();

  return (
    <div className="flex flex-col gap-2 pt-6">
      <h1 className="text-3xl font-semibold">Bonjour {session?.user.pseudo} !</h1>
      <p className="text-muted-foreground">
        Ton tableau de bord arrive bientôt : profil, pesées et repas.
      </p>
    </div>
  );
}
