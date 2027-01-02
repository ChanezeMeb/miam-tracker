import { Navigate, Outlet, useLocation } from 'react-router';
import { DisabledAccountPage } from '@/pages/DisabledAccountPage';
import { authClient } from '@/lib/authClient';

// Protège les pages : sans session, redirige vers la connexion puis revient ici
export function RequireAuth() {
  const { data: session, isPending } = authClient.useSession();
  const location = useLocation();

  if (isPending) {
    return <p className="p-6 text-muted-foreground">Chargement...</p>;
  }

  if (!session) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }

  // Désactivé : ni navigation ni données, seulement se déconnecter ou tout supprimer
  if (session.user.disabledAt) {
    return <DisabledAccountPage />;
  }

  return <Outlet />;
}
