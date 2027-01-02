import { Navigate, Outlet } from 'react-router';
import { authClient } from '@/lib/authClient';

// Cache les pages d'administration aux autres comptes (la vraie protection est dans l'API)
export function RequireAdmin() {
  const { data: session } = authClient.useSession();
  return session?.user.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />;
}
