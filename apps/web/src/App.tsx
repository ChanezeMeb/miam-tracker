import { createBrowserRouter, RouterProvider } from 'react-router';
import { AppLayout } from '@/components/AppLayout';
import { RequireAuth } from '@/components/RequireAuth';
import { AcceptInvitationPage } from '@/pages/AcceptInvitationPage';
import { AccountPage } from '@/pages/AccountPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PrivacyPage } from '@/pages/PrivacyPage';

const router = createBrowserRouter([
  // Pages accessibles sans connexion
  { path: '/connexion', element: <LoginPage /> },
  { path: '/invitation', element: <AcceptInvitationPage /> },
  { path: '/confidentialite', element: <PrivacyPage /> },

  // Pages réservées aux personnes connectées
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/compte', element: <AccountPage /> },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
]);

export function App() {
  return <RouterProvider router={router} />;
}
