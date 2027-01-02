import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { prisma } from '../db/prisma.js';
import { createTestUser, deleteTestUsers } from '../testUtils/createTestUser.js';

const app = createApp();
const emails: string[] = [];
let alice: string[];
let bob: string[];

const profile = {
  birthDate: '1996-06-15',
  sex: 'female',
  heightCm: 165,
  activityLevel: 'moderate',
  goalType: 'lose',
  weeklyRateKg: 0.5,
  targetWeightKg: 64,
  addExerciseCalories: false,
};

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

describe('Pesées', () => {
  it('exigent une connexion', async () => {
    expect((await request(app).get('/api/weights')).status).toBe(401);
  });

  it('une par jour : une nouvelle saisie remplace la précédente', async () => {
    const first = await request(app)
      .put('/api/weights/2026-12-20')
      .set('Cookie', alice)
      .send({ weightKg: 71, bodyFatPct: null, note: null });
    expect(first.status).toBe(200);

    await request(app)
      .put('/api/weights/2026-12-20')
      .set('Cookie', alice)
      .send({ weightKg: 70.5, bodyFatPct: 30, note: 'Le matin' });

    const list = await request(app).get('/api/weights').set('Cookie', alice);
    expect(list.body.entries).toEqual([
      { date: '2026-12-20', weightKg: 70.5, bodyFatPct: 30, note: 'Le matin' },
    ]);
  });

  it("ne sont jamais visibles par quelqu'un d'autre", async () => {
    const list = await request(app).get('/api/weights').set('Cookie', bob);
    expect(list.body.entries).toEqual([]);

    const deleteOther = await request(app).delete('/api/weights/2026-12-20').set('Cookie', bob);
    expect(deleteOther.status).toBe(404);
  });

  it('refusent une date invalide ou dans le futur, et un poids invalide', async () => {
    const bad = await request(app)
      .put('/api/weights/pas-une-date')
      .set('Cookie', alice)
      .send({ weightKg: 70, bodyFatPct: null, note: null });
    expect(bad.status).toBe(400);

    const future = await request(app)
      .put('/api/weights/2099-01-01')
      .set('Cookie', alice)
      .send({ weightKg: 70, bodyFatPct: null, note: null });
    expect(future.status).toBe(400);

    const tooLight = await request(app)
      .put('/api/weights/2026-12-21')
      .set('Cookie', alice)
      .send({ weightKg: 5, bodyFatPct: null, note: null });
    expect(tooLight.status).toBe(400);
  });

  it('refusent une masse grasse mal saisie au lieu de l’ignorer', async () => {
    const response = await request(app)
      .put('/api/weights/2026-12-21')
      .set('Cookie', alice)
      .send({ weightKg: '70.5', bodyFatPct: 'abc', note: null });
    expect(response.status).toBe(400);
    expect(response.body.fields.bodyFatPct).toBe('Entre 2 et 70 %');
  });
});

describe('Profil et objectif', () => {
  it('demande une pesée avant de calculer', async () => {
    const response = await request(app).put('/api/profile').set('Cookie', bob).send(profile);
    expect(response.status).toBe(409);
  });

  it('calcule et enregistre les objectifs côté API', async () => {
    const response = await request(app).put('/api/profile').set('Cookie', alice).send(profile);
    expect(response.status).toBe(200);
    expect(response.body.targets.bmr).toBeGreaterThan(1000);
    expect(response.body.profile.targetCalories).toBe(response.body.targets.targetCalories);

    const get = await request(app).get('/api/profile').set('Cookie', alice);
    expect(get.body.profile.birthDate).toBe('1996-06-15');
    expect(get.body.latestWeightKg).toBe(70.5);
  });

  it('recalcule les objectifs après une nouvelle pesée', async () => {
    const before = await request(app).get('/api/profile').set('Cookie', alice);
    await request(app)
      .put('/api/weights/2026-12-27')
      .set('Cookie', alice)
      .send({ weightKg: 66, bodyFatPct: null, note: null });
    const after = await request(app).get('/api/profile').set('Cookie', alice);

    expect(after.body.profile.targetProteinG).toBeLessThan(before.body.profile.targetProteinG);
  });

  it('refuse un poids cible sous la zone de santé', async () => {
    const response = await request(app)
      .put('/api/profile')
      .set('Cookie', alice)
      .send({ ...profile, targetWeightKg: 45 });
    expect(response.status).toBe(400);
    expect(response.body.fields.targetWeightKg).toContain('zone de santé');
  });

  it('refuse avant 16 ans ou une date de naissance impossible', async () => {
    const save = (birthDate: string) =>
      request(app)
        .put('/api/profile')
        .set('Cookie', alice)
        .send({ ...profile, birthDate });

    const minor = await save(`${new Date().getFullYear() - 15}-01-01`);
    expect(minor.status).toBe(400);
    expect(minor.body.fields.birthDate).toContain('16 ans');
    expect((await save('2090-01-01')).body.fields.birthDate).toBe('Date invalide');
    expect((await save('1800-01-01')).body.fields.birthDate).toBe('Date invalide');
  });

  it('entre 16 et 18 ans : accepte le maintien, refuse un objectif de poids', async () => {
    const teen = { ...profile, birthDate: `${new Date().getFullYear() - 17}-01-01` };
    const save = (body: object) => request(app).put('/api/profile').set('Cookie', alice).send(body);

    for (const goalType of ['lose', 'gain']) {
      const refused = await save({ ...teen, goalType, targetWeightKg: null });
      expect(refused.status).toBe(400);
      expect(refused.body.fields.goalType).toContain('18 ans');
    }

    const maintain = { ...teen, goalType: 'maintain', weeklyRateKg: null, targetWeightKg: null };
    const saved = await save(maintain);
    expect(saved.status).toBe(200);
    expect(saved.body.targets.weeklyRateKg).toBe(0);

    // Remet le profil adulte pour les tests suivants
    expect((await save(profile)).status).toBe(200);
  });

  it('passe en maintien quand le poids visé est atteint, et le profil reste modifiable', async () => {
    await request(app)
      .put('/api/weights/2026-12-28')
      .set('Cookie', alice)
      .send({ weightKg: 63.5, bodyFatPct: null, note: null });
    const reached = await request(app).get('/api/profile').set('Cookie', alice);
    expect(reached.body.targets.weeklyRateKg).toBe(0);
    expect(reached.body.profile.targetCalories).toBe(reached.body.targets.targetCalories);

    const save = (targetWeightKg: number) =>
      request(app)
        .put('/api/profile')
        .set('Cookie', alice)
        .send({ ...profile, targetWeightKg, addExerciseCalories: true });
    expect((await save(profile.targetWeightKg)).status).toBe(200);
    // Un nouvel objectif dans le mauvais sens reste refusé
    expect((await save(70)).status).toBe(400);
  });

  it('arrondit le poids cible au dixième, pour que le même objectif reste reconnu', async () => {
    const chloe = await createTestUser(app, 'chloe');
    emails.push(chloe.email);
    const save = (body: object) =>
      request(app).put('/api/profile').set('Cookie', chloe.cookies).send(body);
    const weigh = (date: string, weightKg: number) =>
      request(app)
        .put(`/api/weights/${date}`)
        .set('Cookie', chloe.cookies)
        .send({ weightKg, bodyFatPct: null, note: null });

    await weigh('2026-12-20', 70);
    const saved = await save({ ...profile, targetWeightKg: 64.25 });
    expect(saved.status).toBe(200);
    expect(saved.body.profile.targetWeightKg).toBe(64.3);

    // Objectif atteint, puis le front renvoie le poids cible tel qu'il est affiché
    await weigh('2026-12-28', 63.5);
    const again = await save({ ...profile, targetWeightKg: 64.3, activityLevel: 'light' });
    expect(again.status).toBe(200);
    expect(again.body.targets.weeklyRateKg).toBe(0);

    // Même chose pour un poids cible plus précis enregistré avant la règle d'arrondi
    const user = await prisma.user.findFirstOrThrow({ where: { email: chloe.email } });
    await prisma.userProfile.update({
      where: { userId: user.id },
      data: { targetWeightKg: 64.25 },
    });
    expect((await save({ ...profile, targetWeightKg: 64.3 })).status).toBe(200);
  });

  it("n'accepte pas de rôle ni de champ inconnu pour modifier un autre compte", async () => {
    const response = await request(app)
      .put('/api/profile')
      .set('Cookie', bob)
      .send({ ...profile, userId: 'autre' });
    // Zod ignore les champs inconnus ; Bob n'a pas de pesée donc 409, sans toucher Alice
    expect(response.status).toBe(409);
  });

  it('supprime profil et pesées avec le compte', async () => {
    const user = await prisma.user.findFirstOrThrow({ where: { email: emails[0] } });
    await prisma.user.delete({ where: { id: user.id } });
    expect(await prisma.userProfile.count({ where: { userId: user.id } })).toBe(0);
    expect(await prisma.weightEntry.count({ where: { userId: user.id } })).toBe(0);
  });
});
