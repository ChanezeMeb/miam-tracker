import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { prisma } from '../db/prisma.js';
import { hashInvitationCode } from '../invitations/invitationCode.js';
import { createTestUser, deleteTestUsers } from '../testUtils/createTestUser.js';

const app = createApp();
const emails: string[] = [];
const codeHashes: string[] = [];
let admin: string[];
let adminId: string;
let user: string[];
let userId: string;
let userEmail: string;

const patch = (id: string, body: object, cookies = admin) =>
  request(app).patch(`/api/users/${id}`).set('Cookie', cookies).send(body);

beforeAll(async () => {
  const a = await createTestUser(app, 'cheffe');
  const u = await createTestUser(app, 'proche');
  emails.push(a.email, u.email);
  admin = a.cookies;
  user = u.cookies;
  userEmail = u.email;
  adminId = (await prisma.user.update({ where: { email: a.email }, data: { role: 'admin' } })).id;
  userId = (await prisma.user.findUniqueOrThrow({ where: { email: u.email } })).id;
});

afterAll(async () => {
  await prisma.invitation.deleteMany({ where: { codeHash: { in: codeHashes } } });
  await deleteTestUsers(emails);
  await prisma.$disconnect();
});

describe('Espace admin', () => {
  it('est réservé aux admins', async () => {
    const calls = [
      () => request(app).get('/api/users'),
      () => request(app).get(`/api/users/${userId}`),
      () => request(app).patch(`/api/users/${userId}`).send({ disabled: true }),
      () => request(app).get('/api/invitations'),
      () => request(app).delete('/api/invitations/x'),
    ];
    for (const call of calls) {
      expect((await call()).status).toBe(401);
      expect((await call().set('Cookie', user)).status).toBe(403);
    }
  });

  it('ne montre que les informations de compte', async () => {
    const list = await request(app).get('/api/users').set('Cookie', admin);
    const one = await request(app).get(`/api/users/${userId}`).set('Cookie', admin);
    const listed = list.body.users.find((item: { id: string }) => item.id === userId);

    const allowed = ['consentAt', 'createdAt', 'disabledAt', 'email', 'firstName'];
    allowed.push('id', 'pseudo', 'role');
    expect(Object.keys(listed).sort()).toEqual(allowed);
    expect(Object.keys(one.body.user).sort()).toEqual(allowed);
  });

  it('désactive puis réactive un compte', async () => {
    expect((await patch(userId, { disabled: true })).body.user.disabledAt).not.toBeNull();
    expect((await request(app).get('/api/weights').set('Cookie', user)).status).toBe(403);
    const signIn = await request(app)
      .post('/api/auth/sign-in/email')
      .send({ email: userEmail, password: 'motdepasse-de-test' });
    expect(signIn.status).toBe(403);

    expect((await patch(userId, { disabled: false })).body.user.disabledAt).toBeNull();
    expect((await request(app).get('/api/weights').set('Cookie', user)).status).toBe(200);
  });

  it('ne change rien d’autre, et jamais le compte d’une admin', async () => {
    expect((await patch(adminId, { disabled: true })).status).toBe(400);
    expect((await patch('inconnu', { disabled: true })).status).toBe(404);
    expect((await patch(userId, { disabled: 'oui' })).status).toBe(400);
    const response = await patch(userId, { disabled: false, role: 'admin' });
    expect(response.body.user.role).toBe('user');
  });

  it('liste les invitations en attente sans le code, et les annule', async () => {
    const created = await request(app).post('/api/invitations').set('Cookie', admin);
    const codeHash = hashInvitationCode(created.body.code);
    codeHashes.push(codeHash);
    const { id } = await prisma.invitation.findUniqueOrThrow({ where: { codeHash } });

    const list = await request(app).get('/api/invitations').set('Cookie', admin);
    const listed = list.body.invitations.find((item: { id: string }) => item.id === id);
    expect(Object.keys(listed).sort()).toEqual(['createdAt', 'expiresAt', 'id']);

    const url = `/api/invitations/${id}`;
    expect((await request(app).delete(url).set('Cookie', admin)).status).toBe(204);
    expect((await request(app).delete(url).set('Cookie', admin)).status).toBe(404);
    const accept = await request(app).post('/api/invitations/accept').send({
      code: created.body.code,
      email: 'trop-tard@test.miam',
      password: 'motdepasse-de-test',
      firstName: 'Tard',
      pseudo: 'trop-tard',
      consent: true,
    });
    expect(accept.status).toBe(400);
  });

  it('garde la trace d’une invitation déjà utilisée', async () => {
    const used = await prisma.invitation.create({
      data: {
        codeHash: hashInvitationCode(`utilisee-${userId}`),
        expiresAt: new Date(Date.now() + 86_400_000),
        usedAt: new Date(),
      },
    });
    codeHashes.push(used.codeHash);
    const list = await request(app).get('/api/invitations').set('Cookie', admin);
    expect(list.body.invitations.some((item: { id: string }) => item.id === used.id)).toBe(false);
    const removed = await request(app).delete(`/api/invitations/${used.id}`).set('Cookie', admin);
    expect(removed.status).toBe(404);
  });
});
