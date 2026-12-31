import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp } from '../src/app';

const app = crearApp();

describe('GET /api/salud', () => {
  it('responde que el servidor está arriba', async () => {
    const res = await request(app).get('/api/salud');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe('errores', () => {
  it('una ruta que no existe responde con la forma del contrato', async () => {
    const res = await request(app).get('/api/no-existe');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ codigo: 'NO_ENCONTRADO', mensaje: 'La ruta no existe.', datos: null });
  });

  it('un cuerpo que no es JSON responde DATOS_INVALIDOS', async () => {
    const res = await request(app)
      .post('/api/salud')
      .set('Content-Type', 'application/json')
      .send('{mal');

    expect(res.status).toBe(400);
    expect(res.body.codigo).toBe('DATOS_INVALIDOS');
  });
});