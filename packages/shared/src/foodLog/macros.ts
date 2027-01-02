// Calories et macros d'une quantité d'aliment ; null = non renseigné
export type Macros = {
  kcal: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
};

export type MacroTotal = { grams: number; isPartial: boolean };

export type MacrosTotal = {
  kcal: number;
  proteinG: MacroTotal;
  carbsG: MacroTotal;
  fatG: MacroTotal;
};

// Multiplie des valeurs, ex. ratio 1,5 pour 150 g à partir des valeurs pour 100 g.
// Pas d'arrondi ici : il se fait à l'affichage, sinon les erreurs s'additionnent.
export function scaleMacros(macros: Macros, ratio: number): Macros {
  const scale = (value: number | null) => (value === null ? null : value * ratio);
  return {
    kcal: macros.kcal * ratio,
    proteinG: scale(macros.proteinG),
    carbsG: scale(macros.carbsG),
    fatG: scale(macros.fatG),
  };
}

// Total d'un repas ou d'une journée.
// isPartial : une valeur manque, le vrai total est donc « au moins » celui affiché.
export function sumMacros(items: Macros[]): MacrosTotal {
  const sum = (key: 'proteinG' | 'carbsG' | 'fatG'): MacroTotal => ({
    grams: items.reduce((total, item) => total + (item[key] ?? 0), 0),
    isPartial: items.some((item) => item[key] === null),
  });
  return {
    kcal: items.reduce((total, item) => total + item.kcal, 0),
    proteinG: sum('proteinG'),
    carbsG: sum('carbsG'),
    fatG: sum('fatG'),
  };
}
