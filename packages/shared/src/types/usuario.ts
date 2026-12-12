export type Rol = "dueno" | "barbero";

export interface Barbero {
  id: string;
  nombre: string;
  rol: Rol;
  /** Se bloquea tras MAX_INTENTOS_PIN fallos; solo el dueño lo desbloquea. */
  pinBloqueado: boolean;
}

export const LARGO_PIN = 4;
export const MAX_INTENTOS_PIN = 5;

export type ResultadoPin =
  | { ok: true }
  | { ok: false; intentos: number; bloqueado: boolean };
