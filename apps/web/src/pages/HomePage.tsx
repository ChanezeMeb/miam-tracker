import { Link } from 'react-router';
import { Notice } from '@/components/Notice';
import { Button } from '@/components/ui/button';
import { useApiData } from '@/hooks/useApiData';
import type { ProfileResponse } from '@/lib/apiTypes';
import { authClient } from '@/lib/authClient';
import { formatLongDate, formatNumber, todayIsoDate } from '@/lib/format';

// Écran « Aujourd'hui » : budget du jour et macros visées.
// Le suivi des repas (Mangé / Sport) arrivera avec la PR des aliments.
export function HomePage() {
  const { data: session } = authClient.useSession();
  const { data, error } = useApiData<ProfileResponse>('/profile');
  const pseudo = session?.user.pseudo ?? '';
  const profile = data?.profile ?? null;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between pt-2">
        <div>
          <p className="text-sm text-muted-foreground first-letter:uppercase">
            {formatLongDate(todayIsoDate())}
          </p>
          <h1 className="text-[26px] font-semibold tracking-tight">Bonjour {pseudo}</h1>
        </div>
        <Link
          to="/compte"
          aria-label="Mon compte"
          className="flex size-10 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground no-underline"
        >
          {pseudo.charAt(0).toUpperCase()}
        </Link>
      </header>

      {error && <Notice variant="warning">{error}</Notice>}
      {!data && !error && <p className="text-muted-foreground">Chargement...</p>}

      {data && !profile && (
        <section className="flex flex-col gap-3 rounded-[20px] bg-secondary p-5">
          <h2 className="text-lg font-semibold text-secondary-foreground">Bienvenue !</h2>
          <p className="text-sm">
            Renseigne ton poids et ton objectif : on calcule ton budget calorique du jour.
          </p>
          <Button asChild className="h-11 self-start rounded-full">
            <Link to="/objectif">Définir mon objectif</Link>
          </Button>
        </section>
      )}

      {profile && (
        <>
          <section className="flex flex-col items-center gap-1 rounded-[20px] bg-secondary p-6 text-center">
            <span className="text-sm text-secondary-foreground">Budget du jour</span>
            <span className="text-5xl font-semibold tracking-tight">
              {formatNumber(profile.targetCalories)}
            </span>
            <span className="text-sm text-muted-foreground">kcal</span>
          </section>

          <section className="flex flex-col gap-3 rounded-[20px] bg-card p-5">
            <h2 className="font-semibold">Macros visées</h2>
            <Macro label="Protéines" grams={profile.targetProteinG} color="bg-chart-1" />
            <Macro label="Glucides" grams={profile.targetCarbsG} color="bg-chart-2" />
            <Macro label="Lipides" grams={profile.targetFatG} color="bg-chart-3" />
          </section>

          <Notice variant="info">
            Le suivi des repas arrive bientôt. En attendant, tu peux noter ton poids.
          </Notice>
          <Button asChild variant="outline" className="h-11 rounded-full">
            <Link to="/poids">Noter mon poids</Link>
          </Button>
        </>
      )}
    </div>
  );
}

function Macro({ label, grams, color }: { label: string; grams: number; color: string }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className={`size-3 rounded-full ${color}`} aria-hidden />
      <span className="flex-1">{label}</span>
      <span className="font-semibold">{formatNumber(grams)} g</span>
    </div>
  );
}
