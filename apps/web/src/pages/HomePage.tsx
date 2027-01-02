import { meals, sumMacros } from '@miam/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { DayBudget } from '@/components/DayBudget';
import { MacroProgress } from '@/components/MacroProgress';
import { MealCard } from '@/components/MealCard';
import { Notice } from '@/components/Notice';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import { addDays } from '@/lib/addDays';
import type { FoodLogEntry, ProfileResponse } from '@/lib/apiTypes';
import { authClient } from '@/lib/authClient';
import { formatLongDate, formatNumber, todayIsoDate } from '@/lib/format';
import { mealContextSearch, readDateParam } from '@/lib/mealContext';

// Écran « Aujourd'hui » : budget, macros et repas d'un jour (?date= pour un jour passé)
export function HomePage() {
  const { data: session } = authClient.useSession();
  const [params] = useSearchParams();
  const date = readDateParam(params);
  const pseudo = session?.user.pseudo ?? '';

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3 pt-2">
        <h1 className="min-w-0 text-[26px] font-semibold tracking-tight break-words">
          Bonjour {pseudo}
        </h1>
        <Link
          to="/compte"
          state={{ from: `/${mealContextSearch({ meal: null, date })}` }}
          aria-label="Mon compte"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground no-underline"
        >
          {pseudo.charAt(0).toUpperCase()}
        </Link>
      </header>

      <DayNavigation date={date} />
      {/* key : repart de zéro à chaque changement de jour */}
      <Day key={date} date={date} />
    </div>
  );
}

function DayNavigation({ date }: { date: string }) {
  const dayPath = (day: string) => `/${mealContextSearch({ meal: null, date: day })}`;
  return (
    <nav aria-label="Jour affiché" className="flex items-center justify-between">
      <Button asChild variant="ghost" className="size-11 rounded-full p-0">
        <Link to={dayPath(addDays(date, -1))} aria-label="Jour précédent">
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
      </Button>
      <p aria-live="polite" className="text-sm font-semibold">
        {formatLongDate(date)}
      </p>
      {date < todayIsoDate() ? (
        <Button asChild variant="ghost" className="size-11 rounded-full p-0">
          <Link to={dayPath(addDays(date, 1))} aria-label="Jour suivant">
            <ChevronRight className="size-5" aria-hidden />
          </Link>
        </Button>
      ) : (
        <span className="size-11" />
      )}
    </nav>
  );
}

function Day({ date }: { date: string }) {
  const profileData = useApiData<ProfileResponse>('/profile');
  const log = useApiData<{ entries: FoodLogEntry[] }>(`/food-log?date=${date}`);
  const error = profileData.error ?? log.error;

  if (error) return <Notice variant="warning">{error}</Notice>;
  if (!profileData.data || !log.data) {
    return <p className="text-muted-foreground">Chargement...</p>;
  }

  const { profile } = profileData.data;
  const { entries } = log.data;
  const total = sumMacros(entries);

  return (
    <>
      {profile ? (
        <>
          <DayBudget budget={profile.targetCalories} eaten={total.kcal} />
          <section
            aria-label="Macros du jour"
            className="flex flex-col gap-3 rounded-[20px] bg-card p-5"
          >
            <MacroProgress
              label="Protéines"
              total={total.proteinG}
              targetG={profile.targetProteinG}
              color="bg-chart-1"
            />
            <MacroProgress
              label="Glucides"
              total={total.carbsG}
              targetG={profile.targetCarbsG}
              color="bg-chart-2"
            />
            <MacroProgress
              label="Lipides"
              total={total.fatG}
              targetG={profile.targetFatG}
              color="bg-chart-3"
            />
          </section>
        </>
      ) : (
        <section className="flex flex-col gap-3 rounded-[20px] bg-secondary p-5">
          <h2 className="text-lg font-semibold text-secondary-foreground">Bienvenue !</h2>
          <p className="text-sm">
            Renseigne ton poids et ton objectif : on calcule ton budget calorique du jour.
          </p>
          {entries.length > 0 && (
            <p className="text-sm">Déjà noté : {formatNumber(total.kcal)} kcal.</p>
          )}
          <Button asChild className="h-11 self-start rounded-full">
            <Link to="/objectif">Définir mon objectif</Link>
          </Button>
        </section>
      )}

      <h2 className="text-lg font-semibold">Repas</h2>
      {meals.map((meal) => (
        <MealCard
          key={meal}
          meal={meal}
          date={date}
          entries={entries.filter((entry) => entry.meal === meal)}
        />
      ))}
    </>
  );
}
