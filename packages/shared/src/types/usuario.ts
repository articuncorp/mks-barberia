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

/** Intentos de contraseña del dueño antes de bloquear; la desbloquea el equipo. */
export const MAX_INTENTOS_CONTRASENA = 5;

/**
 * Minutos que dura el acceso protegido (reportes y ventas anuladas) después de escribir la
 * contraseña. Al iniciar sesión ya cuenta, para no pedirla dos veces seguidas.
 */
export const MINUTOS_ACCESO_PROTEGIDO = 10;

export interface SesionDueno {
  nombre: string;
  sucursal: string;
  /** Fecha ISO hasta la que no se vuelve a pedir la contraseña. */
  accesoProtegidoHasta: string;
}

export type ResultadoLogin =
  | { ok: true; sesion: SesionDueno }
  | { ok: false; intentosRestantes: number; bloqueado: boolean };

export type ResultadoPin =
  | { ok: true }
  | { ok: false; intentos: number; bloqueado: boolean };
