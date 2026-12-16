import type { EstiloCorte } from "./catalogo";
import type { Bloqueo } from "./horario";
import type { Turno } from "./usuario";

export type EstadoCita = "pendiente" | "confirmada" | "atendida" | "no_llego" | "cancelada";

/** Las que apartan el lugar. La restricción contra doble reserva de la BD cubre solo estas. */
export const ESTADOS_ACTIVOS: readonly EstadoCita[] = ["pendiente", "confirmada"];

/** Minutos después del inicio para poder marcar "No llegó". */
export const TOLERANCIA_MIN = 10;

/** La agenda trabaja en pasos de 5 minutos. */
export const PASO_AGENDA_MIN = 5;

export interface Cita {
  id: string;
  /** Fecha y hora ISO 8601. */
  inicio: string;
  clienteNombre: string;
  /** Lo que pidió, listo para mostrar. Ej. "Paquete VIP (Fade)". */
  resumen: string;
  /** Lo que se agendó, para llenar el cobro. */
  itemIds: string[];
  estiloCorte: EstiloCorte;
  estado: EstadoCita;
}

/** Cita como la ve el dueño en la agenda. */
export interface CitaAgenda extends Cita {
  barberoId: string;
  /** Fecha y hora ISO 8601 en que termina. */
  fin: string;
  clienteTelefono?: string;
  /** Liga las dos citas de Jueves de Amigos. */
  grupoId?: string;
}

/** Un barbero dentro de un día de la agenda. */
export interface BarberoEnAgenda {
  id: string;
  nombre: string;
  esDueno: boolean;
  /** Nulo si ese día no trabaja. */
  turno: Turno | null;
}

export interface AgendaDia {
  /** "2026-12-15". */
  fecha: string;
  /** Nulo si la sucursal no abre ese día. */
  horarioSucursal: Turno | null;
  barberos: BarberoEnAgenda[];
  citas: CitaAgenda[];
  /** Descansos y ausencias que tocan ese día. */
  bloqueos: Bloqueo[];
}

export interface NuevaCita {
  barberoId: string;
  /** "2026-12-15". */
  fecha: string;
  /** "14:30". */
  hora: string;
  clienteNombre: string;
  clienteTelefono?: string;
  itemId: string;
  estiloCorte: EstiloCorte;
}

/**
 * El dueño mueve una cita a otra hora, otro día u otro barbero. Es la misma cita (no se crea
 * otra); el "reprogramar" del bot, si se contrata, sí crea una nueva ligada a la original.
 */
export interface MovimientoCita {
  citaId: string;
  barberoId: string;
  /** "2026-12-15". */
  fecha: string;
  /** "14:30". */
  hora: string;
}

export type CambioEstadoCita = Extract<EstadoCita, "atendida" | "no_llego" | "cancelada">;
