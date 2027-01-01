import { healthResponseSchema } from '@miam/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

const app = createApp();

describe('API', () => {
  it('GET /api/health répond 200 avec {status: "ok" }', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    // La réponse respecte le contrat partagé avec le front (lève une erreur sinon)
    expect(healthResponseSchema.parse(response.body)).toEqual({ status: 'ok' });
  });

  it('renvoie une 404 en JSON pour une route inconnue', async () => {
    const response = await request(app).get('/route-inexistante');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Route introuvable' });
  });

  it('renvoie une 400 pour un JSON invalide', async () => {
    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{oups');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'Requête invalide' });
  });
});
