import type { ErrorRequestHandler, RequestHandler } from 'express';
import { registro } from './registro';

export class ErrorApp extends Error {
  readonly codigo: string;
  readonly estado: number;
  readonly datos: Record<string, unknown> | null;

  constructor(codigo: string, mensaje: string, estado: number, datos?: Record<string, unknown>) {
    super(mensaje);
    this.name = 'ErrorApp';
    this.codigo = codigo;
    this.estado = estado;
    this.datos = datos ?? null;
  }
}

export const rutaNoEncontrada: RequestHandler = (_req, _res, next) => {
  next(new ErrorApp('NO_ENCONTRADO', 'La ruta no existe.', 404));
};

export const manejarErrores: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ErrorApp) {
    res.status(err.estado).json({ codigo: err.codigo, mensaje: err.message, datos: err.datos });
    return;
  }

  // express.json() lanza este error cuando el cuerpo no es JSON válido.
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ codigo: 'DATOS_INVALIDOS', mensaje: 'El cuerpo no es JSON válido.', datos: null });
    return;
  }

  registro.error(err);
  res.status(500).json({ codigo: 'ERROR_INTERNO', mensaje: 'Ocurrió un error. Intenta de nuevo.', datos: null });
};