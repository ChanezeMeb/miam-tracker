import { createHash, randomBytes } from 'node:crypto';

// Sans 0/O ni 1/I/L, pour éviter les confusions quand on recopie le code
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 12;

// Code lisible, ex. « 7KQM-X2PA-9TRD » (environ 59 bits d'aléa)
export function generateInvitationCode(): string {
  const bytes = randomBytes(CODE_LENGTH);
  let code = '';
  for (const byte of bytes) {
    code += ALPHABET[byte % ALPHABET.length];
  }
  return code.match(/.{4}/g)?.join('-') ?? code;
}

// Le code est stocké haché : une fuite de la base ne donne pas de code utilisable.
// SHA-256 suffit ici (le code est long et aléatoire, contrairement à un mot de passe).
export function hashInvitationCode(code: string): string {
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return createHash('sha256').update(normalized).digest('hex');
}
