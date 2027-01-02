import { createBrowserRouter, RouterProvider } from 'react-router';
import { AppLayout } from '@/components/AppLayout';
import { RequireAuth } from '@/components/RequireAuth';
import { AcceptInvitationPage } from '@/pages/AcceptInvitationPage';
import { AccountPage } from '@/pages/AccountPage';
import { CreateFoodPage } from '@/pages/CreateFoodPage';
import { FoodPage } from '@/pages/FoodPage';
import { FoodsPage } from '@/pages/FoodsPage';
import { GoalPage } from '@/pages/GoalPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { MealEntryPage } from '@/pages/MealEntryPage';
import { MeasurementsPage } from '@/pages/MeasurementsPage';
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
          { path: '/poids/mensurations', element: <MeasurementsPage /> },
          { path: '/objectif', element: <GoalPage /> },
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
