// Donne le rôle admin à un compte existant : npm run make-admin -- prenom@exemple.fr
import { prisma } from '../db/prisma.js';

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Usage : npm run make-admin -- <email>');
  process.exit(1);
}

const result = await prisma.user.updateMany({ where: { email }, data: { role: 'admin' } });

if (result.count === 0) {
  console.error(`Aucun compte avec l'adresse ${email}`);
  process.exitCode = 1;
} else {
  console.log(`${email} est maintenant admin`);
}

await prisma.$disconnect();
