import {
  activityLevels,
  birthDateSchema,
  computeBmi,
  computeTargets,
  isGoalReached,
  isMinor,
  maxLossRate,
  roundWeightKg,
  type ActivityLevel,
  type GoalType,
  type Sex,
} from '@miam/shared';
import { ChevronRight } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link } from 'react-router';
import { FormField } from '@/components/FormField';
import { Notice } from '@/components/Notice';
import { SegmentedControl } from '@/components/SegmentedControl';
import { WeightForm } from '@/components/WeightForm';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useApiData } from '@/hooks/useApiData';
import { activityLabels } from '@/lib/activityLabels';
import { ApiError, apiFetch } from '@/lib/apiFetch';
import type { Profile, ProfileResponse } from '@/lib/apiTypes';
import { formatKg, formatNumber, todayIsoDate } from '@/lib/format';
import { normalizeNumber } from '@/lib/normalizeNumber';
import { cn } from '@/lib/utils';

type FormState = {
  birthDate: string;
  sex: Sex | null;
  heightCm: string;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  weeklyRateKg: 0.25 | 0.5 | null;
  targetWeightKg: string;
  addExerciseCalories: boolean;
};

const emptyForm: FormState = {
  birthDate: '',
  sex: null,
  heightCm: '',
  activityLevel: 'light',
  goalType: 'maintain',
  weeklyRateKg: null,
  targetWeightKg: '',
  addExerciseCalories: false,
};

const goalOptions: { value: GoalType; label: string }[] = [
  { value: 'lose', label: 'Perdre' },
  { value: 'maintain', label: 'Maintenir' },
  { value: 'gain', label: 'Prendre' },
];

function parseNumber(value: string): number | null {
  const normalized = normalizeNumber(value);
  return normalized === null ? null : Number(normalized);
}

function toForm(profile: Profile | null): FormState {
  if (!profile) return emptyForm;
  return {
    birthDate: profile.birthDate,
    sex: profile.sex,
    heightCm: String(profile.heightCm),
    activityLevel: profile.activityLevel,
    goalType: profile.goalType,
    weeklyRateKg: profile.weeklyRateKg === 0.5 ? 0.5 : profile.weeklyRateKg === 0.25 ? 0.25 : null,
    targetWeightKg: profile.targetWeightKg === null ? '' : formatNumber(profile.targetWeightKg, 1),
    addExerciseCalories: profile.addExerciseCalories,
  };
}

export function GoalPage() {
  const { data, error, reload } = useApiData<ProfileResponse>('/profile');

  if (error) return <Notice variant="warning">{error}</Notice>;
  if (!data) return <p className="text-muted-foreground">Chargement...</p>;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex h-11 items-center pt-2">
        <h1 className="text-[26px] font-semibold tracking-tight">Objectif</h1>
      </header>

      {data.latestWeightKg === null ? (
        <>
          <Notice variant="info">
            Pour calculer tes besoins, commence par ajouter ton poids actuel.
          </Notice>
          <WeightForm onSaved={reload} />
        </>
      ) : (
        <GoalForm profile={data.profile} weightKg={data.latestWeightKg} onSaved={reload} />
      )}

      <Link
        to="/compte"
        className="flex items-center gap-3 rounded-[18px] bg-card px-4 py-3 text-foreground no-underline"
      >
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-semibold">Mon compte</span>
          <span className="text-sm text-muted-foreground">
            Mot de passe, déconnexion, suppression
          </span>
        </span>
        <ChevronRight className="size-5" aria-hidden />
      </Link>
    </div>
  );
}

type GoalFormProps = { profile: Profile | null; weightKg: number; onSaved: () => void };

// Formulaire profil + objectif, pré-rempli avec le profil enregistré
function GoalForm({ profile, weightKg, onSaved }: GoalFormProps) {
  const [form, setForm] = useState<FormState>(() => toForm(profile));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ variant: 'success' | 'warning'; text: string } | null>(
    null,
  );
  const [saving, setSaving] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setMessage(null);
  }

  const heightCm = parseNumber(form.heightCm);
  const bmi = weightKg && heightCm && heightCm >= 100 ? computeBmi(weightKg, heightCm) : null;
  // Avant 18 ans : budget de maintien seulement, sans objectif de poids ni IMC
  const minor = form.birthDate !== '' && isMinor(form.birthDate, todayIsoDate());
  const goalType = minor ? 'maintain' : form.goalType;
  const lossMax = bmi === null ? 0.5 : maxLossRate(bmi);
  // Rythme envoyé : celui choisi, ramené au maximum autorisé pour une perte
  const requestedRate = form.weeklyRateKg ?? 0.25;
  const weeklyRateKg =
    goalType === 'maintain'
      ? null
      : goalType === 'lose' && lossMax !== null
        ? Math.min(requestedRate, lossMax)
        : requestedRate;

  // Poids visé pris en compte seulement s'il est déjà enregistré : il peut alors être atteint.
  // Un nouveau poids visé dans le mauvais sens est refusé à l'enregistrement.
  const savedTargetKg =
    profile?.goalType === goalType &&
    profile.targetWeightKg !== null &&
    roundWeightKg(profile.targetWeightKg) === parseNumber(form.targetWeightKg)
      ? roundWeightKg(profile.targetWeightKg)
      : null;
  // Objectif atteint : le budget passe en maintien, le rythme n'a plus d'effet
  const goalReached = isGoalReached({ goalType, targetWeightKg: savedTargetKg, weightKg });

  // Aperçu du calcul en direct (l'API refait le même calcul à l'enregistrement)
  const preview =
    weightKg &&
    form.sex &&
    heightCm &&
    heightCm >= 100 &&
    birthDateSchema(todayIsoDate()).safeParse(form.birthDate).success
      ? computeTargets({
          sex: form.sex,
          birthDate: form.birthDate,
          heightCm,
          activityLevel: form.activityLevel,
          goalType,
          weeklyRateKg,
          targetWeightKg: savedTargetKg,
          weightKg,
          today: todayIsoDate(),
        })
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await apiFetch('/profile', {
        method: 'PUT',
        body: {
          birthDate: form.birthDate,
          sex: form.sex,
          heightCm: parseNumber(form.heightCm),
          activityLevel: form.activityLevel,
          goalType,
          weeklyRateKg,
          targetWeightKg: goalType === 'maintain' ? null : normalizeNumber(form.targetWeightKg),
          addExerciseCalories: form.addExerciseCalories,
        },
      });
      setFieldErrors({});
      setMessage({ variant: 'success', text: 'Ton objectif est enregistré.' });
      onSaved();
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fields);
        setMessage({ variant: 'warning', text: err.message });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <section className="flex flex-col gap-4 rounded-[18px] bg-card p-4">
        <p className="text-sm text-muted-foreground">
          Poids actuel {formatKg(weightKg)}
          {bmi !== null && !minor && ` · IMC ${formatNumber(bmi, 1)}`}
        </p>
        <div className="flex flex-col gap-1.5">
          <Label id="sex-label">Sexe (pour la formule de calcul)</Label>
          <SegmentedControl
            label="Sexe"
            value={form.sex}
            onChange={(sex) => update('sex', sex)}
            options={[
              { value: 'female', label: 'Femme' },
              { value: 'male', label: 'Homme' },
            ]}
          />
          {fieldErrors.sex && <p className="text-sm text-destructive">{fieldErrors.sex}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <FormField
            id="birthDate"
            label="Date de naissance"
            type="date"
            max={todayIsoDate()}
            value={form.birthDate}
            onChange={(e) => update('birthDate', e.target.value)}
            error={fieldErrors.birthDate}
          />
          <FormField
            id="heightCm"
            label="Taille (cm)"
            inputMode="numeric"
            placeholder="165"
            value={form.heightCm}
            onChange={(e) => update('heightCm', e.target.value)}
            error={fieldErrors.heightCm}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="activityLevel">Niveau d'activité</Label>
          <select
            id="activityLevel"
            value={form.activityLevel}
            onChange={(e) => update('activityLevel', e.target.value as ActivityLevel)}
            className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
          >
            {activityLevels.map((level) => (
              <option key={level} value={level}>
                {activityLabels[level]}
              </option>
            ))}
          </select>
        </div>
      </section>

      {!minor && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#4b3f36]">Je veux</span>
          <SegmentedControl
            label="Type d'objectif"
            value={form.goalType}
            onChange={(goalType) => update('goalType', goalType)}
            options={goalOptions}
          />
        </div>
      )}

      {goalType !== 'maintain' && (
        <div className="flex flex-col gap-3">
          <span className="text-sm font-semibold text-[#4b3f36]">Rythme</span>
          <div className="grid grid-cols-2 gap-2">
            {([0.25, 0.5] as const).map((rate) => {
              const disabled =
                goalReached || (goalType === 'lose' && (lossMax === null || rate > lossMax));
              const selected = !goalReached && weeklyRateKg === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  aria-pressed={selected}
                  disabled={disabled}
                  onClick={() => update('weeklyRateKg', rate)}
                  className={cn(
                    'h-12 rounded-[14px] border text-sm font-semibold',
                    selected
                      ? 'border-2 border-primary bg-success text-success-foreground'
                      : 'border-input bg-card',
                    disabled && 'border-dashed bg-background font-normal text-muted-foreground',
                  )}
                >
                  {formatNumber(rate, 2)} kg / semaine
                </button>
              );
            })}
          </div>
          <FormField
            id="targetWeightKg"
            label="Poids visé en kg (facultatif)"
            inputMode="decimal"
            value={form.targetWeightKg}
            onChange={(e) => update('targetWeightKg', e.target.value)}
            error={fieldErrors.targetWeightKg}
          />
        </div>
      )}

      {preview?.notes.map((note) => (
        <Notice key={note} variant="info">
          {note}
        </Notice>
      ))}

      {preview && (
        <section className="flex flex-col gap-2 rounded-[18px] bg-secondary p-4 text-sm">
          <Row label="Métabolisme de base" value={`${formatNumber(preview.bmr)} kcal`} />
          <Row
            label={`Dépense avec activité (× ${formatNumber(preview.activityFactor, 3).replace(/0+$/, '')})`}
            value={`${formatNumber(preview.tdee)} kcal`}
          />
          <Row
            label={
              goalType === 'lose' && preview.weeklyRateKg > 0
                ? `Déficit pour ${formatNumber(preview.weeklyRateKg, 2)} kg / semaine`
                : goalType === 'gain' && preview.weeklyRateKg > 0
                  ? `Surplus pour ${formatNumber(preview.weeklyRateKg, 2)} kg / semaine`
                  : 'Ajustement'
            }
            value={`${preview.targetCalories - preview.tdee > 0 ? '+ ' : preview.targetCalories - preview.tdee < 0 ? '− ' : ''}${formatNumber(Math.abs(Math.round((preview.targetCalories - preview.tdee) / 5) * 5))} kcal`}
          />
          <div className="h-px bg-[#f3c79c]" />
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">Budget du jour</span>
            <span className="text-[22px] font-semibold text-primary">
              {formatNumber(preview.targetCalories)} kcal
            </span>
          </div>
          <p className="text-muted-foreground">
            Protéines {preview.proteinG} g · Glucides {preview.carbsG} g · Lipides {preview.fatG} g
          </p>
        </section>
      )}

      <label className="flex cursor-pointer items-center gap-3 rounded-[18px] bg-card px-4 py-3">
        <span className="flex-1 text-sm leading-snug">
          Ajouter les calories du sport au budget du jour
        </span>
        <input
          type="checkbox"
          className="peer sr-only"
          checked={form.addExerciseCalories}
          onChange={(e) => update('addExerciseCalories', e.target.checked)}
        />
        <span
          aria-hidden
          className="flex h-7 w-12 shrink-0 items-center rounded-full bg-input p-[3px] peer-checked:justify-end peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
        >
          <span className="size-[22px] rounded-full bg-white" />
        </span>
      </label>

      {message && <Notice variant={message.variant}>{message.text}</Notice>}
      <Button type="submit" disabled={saving} className="h-11 rounded-full">
        {saving ? 'Enregistrement...' : 'Enregistrer mon objectif'}
      </Button>
    </form>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
