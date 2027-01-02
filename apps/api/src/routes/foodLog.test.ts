import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { prisma } from '../db/prisma.js';
import { createTestUser, deleteTestUsers } from '../testUtils/createTestUser.js';

const app = createApp();
const emails: string[] = [];
const tag = `zz${randomUUID().slice(0, 8)}`;
const date = '2026-12-20';
let alice: string[];
let bob: string[];
let foodId: string;

const add = (body: object, cookies = alice) =>
  request(app)
    .post('/api/food-log')
    .set('Cookie', cookies)
    .send({ date, meal: 'lunch', foodId, quantityG: 150, ...body });
const list = (cookies = alice) =>
  request(app).get('/api/food-log').query({ date }).set('Cookie', cookies);

beforeAll(async () => {
  const a = await createTestUser(app, 'alice');
  const b = await createTestUser(app, 'bob');
  emails.push(a.email, b.email);
  alice = a.cookies;
  bob = b.cookies;
  const food = await prisma.food.create({
    data: { name: `Riz ${tag}`, source: 'user', kcal: 130, proteinG: 2, carbsG: 28 },
  });
  foodId = food.id;
});

afterAll(async () => {
  await deleteTestUsers(emails);
  await prisma.food.deleteMany({ where: { name: { contains: tag } } });
  await prisma.$disconnect();
});

describe('Journal des repas', () => {
  it('exige une connexion', async () => {
    expect((await request(app).get(`/api/food-log?date=${date}`)).status).toBe(401);
    expect((await request(app).post('/api/food-log').send({})).status).toBe(401);
    expect((await request(app).patch('/api/food-log/x').send({})).status).toBe(401);
    expect((await request(app).delete('/api/food-log/x')).status).toBe(401);
  });

  it('calcule les valeurs lui-même, sans croire celles envoyées', async () => {
    const created = await add({ kcal: 1, foodName: 'Faux', userId: 'x' });
    expect(created.status).toBe(201);
    expect(created.body.entry).toMatchObject({
      foodName: `Riz ${tag}`,
      kcal: 195,
      proteinG: 3,
      carbsG: 42,
      fatG: null,
    });
    expect((await list()).body.entries).toHaveLength(1);
  });

  it("n'est jamais visible ni modifiable par quelqu'un d'autre", async () => {
    const { id } = (await list()).body.entries[0];
    const url = `/api/food-log/${id}`;
    expect((await list(bob)).body.entries).toEqual([]);
    expect((await request(app).get(url).set('Cookie', bob)).status).toBe(404);
    const update = { meal: 'dinner', quantityG: 10 };
    expect((await request(app).patch(url).set('Cookie', bob).send(update)).status).toBe(404);
    expect((await request(app).delete(url).set('Cookie', bob)).status).toBe(404);
    expect((await list()).body.entries[0]).toMatchObject({ meal: 'lunch', quantityG: 150 });
  });

  it("garde l'historique quand l'aliment est corrigé puis supprimé", async () => {
    const food = await prisma.food.create({
      data: { name: `Soupe ${tag}`, source: 'user', kcal: 50 },
    });
    const { id } = (await add({ foodId: food.id, quantityG: 200 })).body.entry;
    await prisma.food.update({ where: { id: food.id }, data: { kcal: 500, name: `X ${tag}` } });
    await prisma.food.delete({ where: { id: food.id } });

    const updated = await request(app)
      .patch(`/api/food-log/${id}`)
      .set('Cookie', alice)
      .send({ meal: 'dinner', quantityG: '300' });
    expect(updated.body.entry).toMatchObject({
      foodName: `Soupe ${tag}`,
      meal: 'dinner',
      kcal: 150,
    });

    const removed = await request(app).delete(`/api/food-log/${id}`).set('Cookie', alice);
    expect(removed.status).toBe(204);
    expect((await list()).body.entries).toHaveLength(1);
  });

  it('refuse une saisie invalide', async () => {
    for (const body of [
      { quantityG: '' },
      { quantityG: 0 },
      { quantityG: 9999 },
      { meal: 'brunch' },
      { date: '2026-02-30' },
      { date: '2099-01-01' },
    ]) {
      expect((await add(body)).status).toBe(400);
    }
    expect((await add({ foodId: 'inconnu' })).status).toBe(404);
    expect((await request(app).get('/api/food-log').set('Cookie', alice)).status).toBe(400);
  });

  it('refuse un aliment masqué', async () => {
    const hidden = await prisma.food.create({
      data: { name: `Masqué ${tag}`, source: 'user', kcal: 10, status: 'hidden' },
    });
    expect((await add({ foodId: hidden.id })).status).toBe(404);
  });

  it('est effacé avec le compte', async () => {
    const carol = await createTestUser(app, 'carol');
    const { id } = (await add({}, carol.cookies)).body.entry;
    await deleteTestUsers([carol.email]);
    expect(await prisma.foodLogEntry.findUnique({ where: { id } })).toBeNull();
  });
});
