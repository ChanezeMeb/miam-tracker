import { randomUUID } from 'node:crypto';
import type { Express } from 'express';
import request from 'supertest';
import { prisma } from '../db/prisma.js';
import { createInvitation } from '../invitations/createInvitation.js';
import { hashInvitationCode } from '../invitations/invitationCode.js';

const TEST_DOMAIN = '@test.miam';

// Crée un compte de test (via une vraie invitation) et renvoie son cookie de session.
// Les emails finissent par @test.miam : deleteTestUsers() les supprime à la fin.
export async function createTestUser(app: Express, name: string) {
  const email = `${name}-${randomUUID().slice(0, 8)}${TEST_DOMAIN}`;
  const { code } = await createInvitation(null);
  const response = await request(app).post('/api/invitations/accept').send({
    code,
    email,
    password: 'motdepasse-de-test',
    firstName: name,
    pseudo: name,
    consent: true,
  });
  await prisma.invitation.deleteMany({ where: { codeHash: hashInvitationCode(code) } });

  if (response.status !== 201) {
    throw new Error(`Création du compte de test impossible : ${response.status}`);
  }
  return { email, cookies: response.get('Set-Cookie') ?? [] };
}

export async function deleteTestUsers(emails: string[]) {
  await prisma.user.deleteMany({ where: { email: { in: emails } } });
}
