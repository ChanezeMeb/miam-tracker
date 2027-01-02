import { prisma } from '../db/prisma.js';
import { Prisma, type Food } from '../generated/prisma/client.js';

const MAX_RESULTS = 30;

// % _ et \ ont un sens spécial dans LIKE : on les cherche tels quels
function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&');
}

// Cherche dans notre base, sans tenir compte des majuscules ni des accents.
// Chaque mot doit être présent dans le nom ou la marque ; les noms qui commencent
// par la recherche passent en premier, puis les plus courts. Un code-barres exact marche aussi.
export async function searchFoods(query: string): Promise<Food[]> {
  const words = query.split(/\s+/).map(escapeLike);
  const conditions = words.map(
    (word) =>
      Prisma.sql`unaccent(concat_ws(' ', name, brand)) ILIKE '%' || unaccent(${word}) || '%'`,
  );
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM foods
    WHERE status = 'visible' AND (barcode = ${query} OR (${Prisma.join(conditions, ' AND ')}))
    ORDER BY (unaccent(name) ILIKE unaccent(${escapeLike(query)}) || '%') DESC, length(name), name, id
    LIMIT ${MAX_RESULTS}
  `;

  const ids = rows.map((row) => row.id);
  const foods = await prisma.food.findMany({ where: { id: { in: ids } } });
  return foods.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}
