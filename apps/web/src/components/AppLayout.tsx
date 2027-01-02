import { Apple, Scale, Sun, Target } from 'lucide-react';
import { NavLink, Outlet, ScrollRestoration } from 'react-router';
import { cn } from '@/lib/utils';

const links = [
  { to: '/', label: "Aujourd'hui", icon: Sun },
  { to: '/aliments', label: 'Aliments', icon: Apple },
  { to: '/poids', label: 'Poids', icon: Scale },
  { to: '/objectif', label: 'Objectif', icon: Target },
];

// Mise en page de l'appli connectée : contenu + barre de navigation en bas (mobile d'abord)
export function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      {/* Une nouvelle page s'ouvre en haut ; un retour garde la position */}
      <ScrollRestoration />
      <main className="mx-auto w-full max-w-2xl flex-1 p-4 pb-24">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 border-t bg-card pb-[env(safe-area-inset-bottom)]"
        aria-label="Navigation"
      >
        <ul className="mx-auto flex max-w-2xl">
          {links.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 py-3 text-xs text-muted-foreground',
                    isActive && 'font-semibold text-primary',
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
