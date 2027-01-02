import type { Food } from '@/lib/apiTypes';

export function foodSourceLabel(food: Pick<Food, 'source' | 'isMine'>): string {
  if (food.source === 'ciqual') return 'Ciqual';
  if (food.source === 'open_food_facts') return 'Open Food Facts';
  return food.isMine ? 'Créé par toi' : 'Créé par un membre';
}
