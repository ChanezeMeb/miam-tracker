import { House, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { cn } from '@/lib/utils';

const links = [
  { to: '/', label: 'Accueil', icon: House },
  { to: '/compte', label: 'Mon compte', icon: UserRound },
];

// Mise en page de l'appli connectée : contenu + barre de navigation en bas (mobile d'abord)
export function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <main className="mx-auto w-full max-w-2xl flex-1 p-4 pb-24">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 border-t bg-background" aria-label="Navigation">
        <ul className="mx-auto flex max-w-2xl">
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 py-3 text-xs text-muted-foreground',
                    isActive && 'font-medium text-foreground',
                  )
                }
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
