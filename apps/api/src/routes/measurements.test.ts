import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { prisma } from '../db/prisma.js';
import { createTestUser, deleteTestUsers } from '../testUtils/createTestUser.js';

const app = createApp();
const emails: string[] = [];
const url = '/api/measurements/2026-12-20';
let alice: string[];
let bob: string[];

const put = (body: object, path = url, cookies = alice) =>
  request(app).put(path).set('Cookie', cookies).send(body);
const list = async (cookies = alice) =>
  (await request(app).get('/api/measurements').set('Cookie', cookies)).body.entries;

beforeAll(async () => {
  const a = await createTestUser(app, 'alice');
  const b = await createTestUser(app, 'bob');
  emails.push(a.email, b.email);
  alice = a.cookies;
  bob = b.cookies;
});

afterAll(async () => {
  await deleteTestUsers(emails);
  await prisma.$disconnect();
});

describe('Mensurations', () => {
  it('exige une connexion', async () => {
    expect((await request(app).get('/api/measurements')).status).toBe(401);
    expect((await request(app).put(url).send({ waistCm: 70 })).status).toBe(401);
    expect((await request(app).delete(url)).status).toBe(401);
  });

  it('garde une seule ligne par jour : une nouvelle saisie remplace', async () => {
    expect((await put({ waistCm: '72,5', userId: 'x' })).status).toBe(200);
    expect((await put({ waistCm: 72, hipsCm: 98 })).status).toBe(200);
    expect(await list()).toEqual([
      { date: '2026-12-20', waistCm: 72, hipsCm: 98, chestCm: null, armCm: null, thighCm: null },
    ]);
  });

  it("n'est jamais visible ni modifiable par quelqu'un d'autre", async () => {
    expect(await list(bob)).toEqual([]);
    expect((await request(app).delete(url).set('Cookie', bob)).status).toBe(404);
    await put({ waistCm: 100 }, url, bob);
    expect((await list())[0].waistCm).toBe(72);
  });

  it('refuse une saisie invalide', async () => {
    expect((await put({})).status).toBe(400);
    expect((await put({ waistCm: 5 })).body.fields).toEqual({ waistCm: 'Entre 10 et 250 cm' });
    expect((await put({ waistCm: 70 }, '/api/measurements/2026-02-30')).status).toBe(400);
    expect((await put({ waistCm: 70 }, '/api/measurements/2099-01-01')).status).toBe(400);
  });

  it('se supprime, et disparaît avec le compte', async () => {
    expect((await request(app).delete(url).set('Cookie', alice)).status).toBe(204);
    expect(await list()).toEqual([]);

    const carol = await createTestUser(app, 'carol');
    await put({ armCm: 28 }, url, carol.cookies);
    const where = { user: { email: carol.email } };
    const { id } = await prisma.bodyMeasurement.findFirstOrThrow({ where });
    await deleteTestUsers([carol.email]);
    expect(await prisma.bodyMeasurement.findUnique({ where: { id } })).toBeNull();
  });
});
