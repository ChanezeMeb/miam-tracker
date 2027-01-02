import { randomInt, randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { prisma } from '../db/prisma.js';
import { saveCiqualFoods } from '../foods/saveCiqualFoods.js';
import { createTestUser, deleteTestUsers } from '../testUtils/createTestUser.js';

const app = createApp();
const emails: string[] = [];
let alice: string[];
let bob: string[];

// Mot unique à ce test : ne trouve jamais les vrais aliments de la base locale
const tag = `zz${randomUUID().slice(0, 8)}`;
const barcode = `99${randomInt(10 ** 10, 10 ** 11 - 1)}`;

const input = {
  name: `Pâte brisée ${tag}`,
  brand: null,
  kcal: 400,
  proteinG: 6,
  carbsG: 45,
  fatG: 22,
  fiberG: null,
  sugarsG: null,
  saturatedFatG: null,
  saltG: null,
  servingLabel: null,
  servingG: null,
};

// Fiche au format réel d'Open Food Facts
const product = {
  code: barcode,
  product_name: `Skyr ${tag}`,
  brands: 'Marque, Autre',
  serving_size: '1 pot (140 g)',
  serving_quantity: '140',
  nutriments: { 'energy-kcal_100g': 63, proteins_100g: 11, carbohydrates_100g: 4, fat_100g: 250 },
};

// Remplace Open Food Facts : les tests n'appellent jamais le vrai site
function mockFetch(body: unknown, status = 200) {
  const mock = vi.fn(async (_url: URL) => Response.json(body, { status }));
  vi.stubGlobal('fetch', mock);
  return mock;
}

const search = (q: string, cookies = alice) =>
  request(app).get('/api/foods').query({ q }).set('Cookie', cookies);
const choose = (code: string) =>
  request(app).post('/api/foods/products').set('Cookie', alice).send({ barcode: code });

beforeAll(async () => {
  const a = await createTestUser(app, 'alice');
  const b = await createTestUser(app, 'bob');
  emails.push(a.email, b.email);
  alice = a.cookies;
  bob = b.cookies;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(async () => {
  await prisma.food.deleteMany({ where: { name: { contains: tag } } });
  await deleteTestUsers(emails);
  await prisma.$disconnect();
});

describe('Aliments', () => {
  it('exigent une connexion', async () => {
    expect((await request(app).get('/api/foods?q=pomme')).status).toBe(401);
    expect((await request(app).get('/api/foods/products?q=pomme')).status).toBe(401);
    expect((await request(app).post('/api/foods').send(input)).status).toBe(401);
    expect((await request(app).post('/api/foods/products').send({ barcode })).status).toBe(401);
  });

  it('créé par une personne : visible par tous, sans révéler son auteur', async () => {
    const created = await request(app).post('/api/foods').set('Cookie', alice).send(input);
    expect(created.status).toBe(201);
    expect(created.body.food).toMatchObject({ source: 'user', isMine: true, fiberG: null });

    const found = await search(`PATE ${tag}`, bob);
    expect(found.body.foods).toHaveLength(1);
    expect(found.body.foods[0].isMine).toBe(false);
    expect(JSON.stringify(found.body)).not.toContain('createdBy');
  });

  it('refuse un aliment sans calories, et ignore une source ou un auteur envoyés', async () => {
    const refused = await request(app)
      .post('/api/foods')
      .set('Cookie', alice)
      .send({ ...input, kcal: '' });
    expect(refused.status).toBe(400);
    expect(refused.body.fields.kcal).toBeDefined();

    const forged = await request(app)
      .post('/api/foods')
      .set('Cookie', alice)
      .send({
        ...input,
        name: `Faux ${tag}`,
        source: 'ciqual',
        createdById: 'x',
        status: 'hidden',
      });
    expect(forged.body.food).toMatchObject({ source: 'user', isMine: true });
  });

  it('cherche les caractères spéciaux tels quels, et refuse une recherche trop courte', async () => {
    expect((await search(`${tag} %%`)).body.foods).toEqual([]);
    expect((await search(`${tag} __`)).body.foods).toEqual([]);
    expect((await search("' OR 1=1 --")).status).toBe(200);
    expect((await search('a')).status).toBe(400);
  });

  it('masqué par une admin : introuvable', async () => {
    const { id } = await prisma.food.create({
      data: { name: `Masqué ${tag}`, kcal: 10, source: 'user', status: 'hidden' },
    });
    expect((await search(`masque ${tag}`)).body.foods).toEqual([]);
    expect((await request(app).get(`/api/foods/${id}`).set('Cookie', alice)).status).toBe(404);
  });

  it('reste disponible quand son auteur supprime son compte', async () => {
    const carol = await createTestUser(app, 'carol');
    const created = await request(app)
      .post('/api/foods')
      .set('Cookie', carol.cookies)
      .send({ ...input, name: `Tarte ${tag}` });
    await deleteTestUsers([carol.email]);

    const food = await prisma.food.findUnique({ where: { id: created.body.food.id } });
    expect(food).toMatchObject({ createdById: null, status: 'visible' });
  });
});

describe('Produits de marque (Open Food Facts)', () => {
  it('cherche sans rien enregistrer, et écarte les fiches sans calories', async () => {
    const mock = mockFetch({
      hits: [
        { ...product, brands: ['xx:Marque'] },
        { ...product, code: '12345678', nutriments: {} },
      ],
    });
    const response = await request(app)
      .get('/api/foods/products')
      .query({ q: `brands:"x" ${tag}*` })
      .set('Cookie', alice);

    expect(response.body.products).toHaveLength(1);
    expect(response.body.products[0]).toMatchObject({ brand: 'Marque', servingG: 140 });
    // Les commandes de leur moteur de recherche sont neutralisées
    expect(mock.mock.calls[0]?.[0].searchParams.get('q')).not.toMatch(/[:"*]/);
    expect(await prisma.food.count({ where: { barcode } })).toBe(0);
  });

  it('enregistre le produit choisi, puis le relit dans notre base', async () => {
    const mock = mockFetch({ product });
    const first = await choose(barcode);
    expect(first.status).toBe(200);
    // 250 g de lipides pour 100 g est impossible : « non renseigné »
    expect(first.body.food).toMatchObject({ kcal: 63, proteinG: 11, fatG: null, brand: 'Marque' });

    const second = await choose(barcode);
    expect(second.body.food.id).toBe(first.body.food.id);
    expect(mock).toHaveBeenCalledTimes(1);
    expect((await search(barcode)).body.foods).toHaveLength(1);
  });

  it('explique pourquoi un produit ne peut pas être ajouté', async () => {
    expect((await choose('abc')).status).toBe(400);
    mockFetch({ status: 0 }, 404);
    expect((await choose('99000000000001')).status).toBe(404);
    mockFetch({ product: { ...product, nutriments: {} } });
    expect((await choose('99000000000002')).status).toBe(422);
    mockFetch({}, 500);
    expect((await choose('99000000000003')).status).toBe(503);
  });

  it('s’arrête avant la limite imposée par Open Food Facts', async () => {
    const mock = mockFetch({ hits: [] });
    const statuses: number[] = [];
    for (let i = 0; i < 12; i++) {
      const response = await request(app)
        .get('/api/foods/products')
        .query({ q: 'yaourt' })
        .set('Cookie', alice);
      statuses.push(response.status);
    }
    expect(statuses.at(-1)).toBe(429);
    expect(mock.mock.calls.length).toBeLessThan(10);
  });
});

describe('Import Ciqual', () => {
  it('se relance sans doublon et ignore un aliment sans calories', async () => {
    const empty = {
      ...{ proteinG: null, carbsG: null, fatG: null, fiberG: null },
      ...{ sugarsG: null, saturatedFatG: null, saltG: null },
    };
    const rice = { ...empty, ciqualCode: `test-${tag}`, name: `Riz ${tag}`, kcal: 130 };
    const invalid = { ...rice, ciqualCode: `test2-${tag}`, kcal: Number.NaN };

    expect(await saveCiqualFoods([rice, invalid])).toEqual({ saved: 1, skipped: 1 });
    await saveCiqualFoods([{ ...rice, kcal: 135 }]);

    const foods = (await search(`riz ${tag}`)).body.foods;
    expect(foods).toHaveLength(1);
    expect(foods[0]).toMatchObject({ kcal: 135, source: 'ciqual' });
  });
});
