import { createBrowserRouter, RouterProvider } from 'react-router';
import { AppLayout } from '@/components/AppLayout';
import { RequireAdmin } from '@/components/RequireAdmin';
import { RequireAuth } from '@/components/RequireAuth';
import { AcceptInvitationPage } from '@/pages/AcceptInvitationPage';
import { AccountPage } from '@/pages/AccountPage';
import { AdminAccountPage } from '@/pages/AdminAccountPage';
import { AdminPage } from '@/pages/AdminPage';
import { CreateFoodPage } from '@/pages/CreateFoodPage';
import { FoodPage } from '@/pages/FoodPage';
import { FoodsPage } from '@/pages/FoodsPage';
import { GoalPage } from '@/pages/GoalPage';
import { HomePage } from '@/pages/HomePage';
import { InvitePage } from '@/pages/InvitePage';
import { LoginPage } from '@/pages/LoginPage';
import { MealEntryPage } from '@/pages/MealEntryPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { WeightPage } from '@/pages/WeightPage';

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
          { path: '/aliments', element: <FoodsPage /> },
          { path: '/aliments/nouveau', element: <CreateFoodPage /> },
          { path: '/aliments/:id', element: <FoodPage /> },
          { path: '/repas/:id', element: <MealEntryPage /> },
          { path: '/poids', element: <WeightPage /> },
          { path: '/objectif', element: <GoalPage /> },
          { path: '/compte', element: <AccountPage /> },
          {
            element: <RequireAdmin />,
            children: [
              { path: '/admin', element: <AdminPage /> },
              { path: '/admin/inviter', element: <InvitePage /> },
              { path: '/admin/comptes/:id', element: <AdminAccountPage /> },
            ],
          },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
]);

export function App() {
  return <RouterProvider router={router} />;
}
