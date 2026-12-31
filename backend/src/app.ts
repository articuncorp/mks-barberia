import express from 'express';
import { manejarErrores, rutaNoEncontrada } from './comun/errores';

export function crearApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  const api = express.Router();

  api.get('/salud', (_req, res) => {
    res.json({ ok: true });
  });

  api.use(rutaNoEncontrada);

  app.use('/api', api);
  app.use(manejarErrores);

  return app;
}