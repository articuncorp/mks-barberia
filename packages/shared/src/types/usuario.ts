export type Rol = "dueno" | "barbero";

export interface Barbero {
  id: string;
  nombre: string;
  rol: Rol;
  /** Se bloquea tras MAX_INTENTOS_PIN fallos; solo el dueño lo desbloquea. */
  pinBloqueado: boolean;
}

export const LARGO_PIN = 4;

/** Mínimo para la contraseña nueva del dueño. */
export const MIN_LARGO_CONTRASENA = 8;

export function pinValido(pin: string) {
  return new RegExp(`^\\d{${LARGO_PIN}}$`).test(pin);
}

/** Hora del día "14:30". */
export interface Turno {
  inicio: string;
  fin: string;
}

/** Lo que ve el dueño de cada persona en Barberos. */
export interface BarberoAdmin {
  id: string;
  nombre: string;
  rol: Rol;
  activo: boolean;
  pinBloqueado: boolean;
  /**
   * Turno de todos los días que abre. Nulo si cambia según el día (eso se edita en Horarios).
   */
  turno: Turno | null;
  /** Citas pendientes o confirmadas desde hoy: hay que moverlas antes de desactivarlo. */
  citasPendientes: number;
}

/** Datos del formulario de nuevo barbero y de editar. El PIN solo se pide al crear. */
export interface BarberoFormulario {
  nombre: string;
  /** Nulo al editar = no cambiar sus turnos (por ejemplo, si varían por día y solo cambió el nombre). */
  turno: Turno | null;
}

export type ResultadoCambioContrasena =
  | { ok: true }
  | { ok: false; motivo: "actual_incorrecta" | "muy_corta" | "bloqueado" };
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
