import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { checkPseudo } from '../auth/checkPseudo.js';
import { env } from '../config/env.js';
import { prisma } from '../db/prisma.js';
import { createInvitation as createRealInvitation } from '../invitations/createInvitation.js';
import { hashInvitationCode } from '../invitations/invitationCode.js';

// Le vrai checkPseudo, mais remplaçable : un test simule deux inscriptions simultanées
vi.mock('../auth/checkPseudo.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../auth/checkPseudo.js')>();
  return { checkPseudo: vi.fn(actual.checkPseudo) };
});

const app = createApp();
const runId = randomUUID().slice(0, 8);
const password = 'motdepasse-de-test';

// Les tests tournent sur la base locale : on garde la trace de ce qu'ils créent
// pour ne supprimer que ça à la fin (jamais les vraies invitations)
const createdCodeHashes: string[] = [];

async function createInvitation(createdById: string | null) {
  const invitation = await createRealInvitation(createdById);
  createdCodeHashes.push(hashInvitationCode(invitation.code));
  return invitation;
}

function testEmail(name: string): string {
  return `${name}-${runId}@test.miam`;
}

// Pseudo unique à chaque lancement : ne gêne pas les vrais comptes de la base locale
function testPseudo(name: string): string {
  return `${name}-${runId}`;
}

// Crée un compte via une invitation et renvoie son cookie de session
async function signUp(name: string): Promise<string[]> {
  const { code } = await createInvitation(null);
  const response = await request(app)
    .post('/api/invitations/accept')
    .send({
      code,
      email: testEmail(name),
      password,
      firstName: name,
      pseudo: testPseudo(name),
      consent: true,
    });
  expect(response.status).toBe(201);
  return response.get('Set-Cookie') ?? [];
}

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { endsWith: `-${runId}@test.miam` } } });
  await prisma.invitation.deleteMany({ where: { codeHash: { in: createdCodeHashes } } });
  await prisma.$disconnect();
});

describe('Inscription sur invitation', () => {
  it("refuse l'inscription publique de Better Auth", async () => {
    const response = await request(app)
      .post('/api/auth/sign-up/email')
      .send({ email: testEmail('pirate'), password, name: 'Pirate', pseudo: 'pirate' });

    expect(response.status).toBe(403);
  });

  it('crée le compte, connecte la personne et enregistre le consentement', async () => {
    const cookies = await signUp('lea');

    const session = await request(app).get('/api/auth/get-session').set('Cookie', cookies);
    expect(session.body.user).toMatchObject({ pseudo: testPseudo('lea'), role: 'user' });

    const user = await prisma.user.findUniqueOrThrow({ where: { email: testEmail('lea') } });
    expect(user.consentAt).toBeInstanceOf(Date);
  });

  it('refuse un code déjà utilisé, inconnu ou expiré', async () => {
    const { code } = await createInvitation(null);
    const body = { code, password, firstName: 'Tom', pseudo: testPseudo('tom'), consent: true };

    const first = await request(app)
      .post('/api/invitations/accept')
      .send({ ...body, email: testEmail('tom') });
    expect(first.status).toBe(201);

    const reused = await request(app)
      .post('/api/invitations/accept')
      .send({ ...body, email: testEmail('tom2') });
    expect(reused.status).toBe(400);

    const unknown = await request(app)
      .post('/api/invitations/accept')
      .send({ ...body, code: 'AAAA-BBBB-CCCC', email: testEmail('tom3') });
    expect(unknown.status).toBe(400);

    const expired = await createInvitation(null);
    await prisma.invitation.update({
      where: { codeHash: hashInvitationCode(expired.code) },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const late = await request(app)
      .post('/api/invitations/accept')
      .send({ ...body, code: expired.code, email: testEmail('tom4') });
    expect(late.status).toBe(400);
  });

  it('renvoie les erreurs de validation champ par champ', async () => {
    const response = await request(app)
      .post('/api/invitations/accept')
      .send({ code: 'X', email: 'pas-un-email', password: 'court', firstName: 'A', pseudo: 'a' });

    expect(response.status).toBe(400);
    expect(Object.keys(response.body.fields)).toEqual(
      expect.arrayContaining(['email', 'password', 'pseudo', 'consent']),
    );
  });
});

describe("Création d'invitations (admin)", () => {
  it('exige une connexion', async () => {
    const response = await request(app).post('/api/invitations');
    expect(response.status).toBe(401);
  });

  it('est refusée à un user, acceptée pour une admin', async () => {
    const cookies = await signUp('sam');

    const asUser = await request(app).post('/api/invitations').set('Cookie', cookies);
    expect(asUser.status).toBe(403);

    await prisma.user.update({ where: { email: testEmail('sam') }, data: { role: 'admin' } });
    const asAdmin = await request(app).post('/api/invitations').set('Cookie', cookies);
    expect(asAdmin.status).toBe(201);
    expect(asAdmin.body.code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    createdCodeHashes.push(hashInvitationCode(asAdmin.body.code));
  });
});

describe('Email et pseudo', () => {
  it("accepte un email entouré d'espaces", async () => {
    const { code } = await createInvitation(null);
    const response = await request(app)
      .post('/api/invitations/accept')
      .send({
        code,
        email: ` ${testEmail('eva')} `,
        password,
        firstName: 'Eva',
        pseudo: testPseudo('eva'),
        consent: true,
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe(testEmail('eva'));
  });

  it("refuse un pseudo déjà pris, même en majuscules, sans consommer l'invitation", async () => {
    await signUp('ines');
    const { code } = await createInvitation(null);
    const body = { code, email: testEmail('ines2'), password, firstName: 'Ines', consent: true };

    const taken = await request(app)
      .post('/api/invitations/accept')
      .send({ ...body, pseudo: testPseudo('ines').toUpperCase() });
    expect(taken.status).toBe(409);
    expect(taken.body.fields.pseudo).toBe('Ce pseudo est déjà pris');

    const retry = await request(app)
      .post('/api/invitations/accept')
      .send({ ...body, pseudo: testPseudo('ines2') });
    expect(retry.status).toBe(201);
  });

  it('rattrape deux inscriptions simultanées sur le même pseudo', async () => {
    await signUp('gaia');
    // La vérification ne voit pas encore l'autre compte : seul l'index unique tranche
    vi.mocked(checkPseudo).mockImplementationOnce(async (value) => String(value));

    const { code } = await createInvitation(null);
    const response = await request(app)
      .post('/api/invitations/accept')
      .send({
        code,
        email: testEmail('gaia2'),
        password,
        firstName: 'Gaia',
        pseudo: testPseudo('gaia'),
        consent: true,
      });

    expect(response.status).toBe(409);
    expect(response.body.fields.pseudo).toBe('Ce pseudo est déjà pris');
  });

  it('vérifie aussi le pseudo à la modification du compte', async () => {
    await signUp('max');
    const cookies = await signUp('noe');
    const update = (pseudo: string | null) =>
      request(app)
        .post('/api/auth/update-user')
        .set('Cookie', cookies)
        .set('Origin', env.betterAuthUrl)
        .send({ pseudo });

    expect((await update('')).status).toBe(400);
    expect((await update(null)).status).toBe(400);
    expect((await update(testPseudo('max'))).status).toBe(409);
    // Changer seulement les majuscules de son propre pseudo reste possible
    expect((await update(testPseudo('NOE'))).status).toBe(200);

    const user = await prisma.user.findUniqueOrThrow({ where: { email: testEmail('noe') } });
    expect(user.pseudo).toBe(testPseudo('NOE'));
  });
});

describe('Compte désactivé', () => {
  it('ne peut plus rien modifier, mais peut toujours supprimer son compte', async () => {
    const cookies = await signUp('lou');
    await prisma.user.update({
      where: { email: testEmail('lou') },
      data: { disabledAt: new Date() },
    });

    // La session reste lisible : le front peut prévenir la personne
    const session = await request(app).get('/api/auth/get-session').set('Cookie', cookies);
    expect(session.status).toBe(200);
    expect(session.body.user.disabledAt).not.toBeNull();

    const update = await request(app)
      .post('/api/auth/update-user')
      .set('Cookie', cookies)
      .set('Origin', env.betterAuthUrl)
      .send({ pseudo: testPseudo('lou-bis') });
    expect(update.status).toBe(403);

    // Droit à l'effacement : il survit à la désactivation
    const deleted = await request(app)
      .post('/api/auth/delete-user')
      .set('Cookie', cookies)
      .set('Origin', env.betterAuthUrl)
      .send({ password });
    expect(deleted.status).toBe(200);
    expect(await prisma.user.findUnique({ where: { email: testEmail('lou') } })).toBeNull();
  });

  it('ne peut plus se connecter', async () => {
    await signUp('zoe');
    await prisma.user.update({
      where: { email: testEmail('zoe') },
      data: { disabledAt: new Date() },
    });

    const response = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email: testEmail('zoe'), password });

    expect(response.status).toBe(403);
  });
});
