import { z } from 'zod';

// Code-barres d'un produit : 8 à 14 chiffres (EAN-8, UPC, EAN-13…)
export const barcodeSchema = z
  .string({ error: 'Code-barres invalide' })
  .trim()
  .regex(/^\d{8,14}$/, 'Un code-barres contient 8 à 14 chiffres');

// Choix d'un produit de marque : seul le code-barres est envoyé, l'API relit elle-même la fiche
export const productChoiceSchema = z.object({ barcode: barcodeSchema });

export type ProductChoice = z.infer<typeof productChoiceSchema>;
