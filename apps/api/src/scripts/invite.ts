// Crée une invitation depuis le terminal : npm run invite
// Sert au tout premier compte (avant qu'une admin existe), puis en dépannage.
import { prisma } from '../db/prisma.js';
import { createInvitation } from '../invitations/createInvitation.js';

const { code, expiresAt } = await createInvitation(null);

console.log(`Code d'invitation : ${code}`);
console.log(`Valable jusqu'au ${expiresAt.toLocaleString('fr-FR')}`);
console.log("À saisir sur la page « Accepter l'invitation » (http://localhost:5173/invitation)");

await prisma.$disconnect();
