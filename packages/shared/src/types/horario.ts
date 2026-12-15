import type { DiaSemana } from "./catalogo";
import type { Turno } from "./usuario";

/** El turno de un barbero un día de la semana (horarios_trabajo). Nulo = no trabaja ese día. */
export interface TurnoBarbero {
  barberoId: string;
  turno: Turno | null;
}

/** Un día de la semana: si la sucursal abre y el turno de cada barbero. */
export interface HorarioDia {
  dia: DiaSemana;
  abierto: boolean;
  turnos: TurnoBarbero[];
}

export interface HorariosSemana {
  /** De lunes a domingo. */
  dias: HorarioDia[];
  /** Los barberos activos, en el orden en que se muestran. */
  personal: { id: string; nombre: string; esDueno: boolean }[];
}

export type TipoBloqueo = "descanso" | "ausencia";

/** Un descanso o ausencia (bloqueos_agenda): esas horas no se ofrecen para citas. */
export interface Bloqueo {
  id: string;
  barberoId: string;
  tipo: TipoBloqueo;
  /** Fecha y hora ISO 8601. */
  inicio: string;
  fin: string;
  /** Quién lo anotó: el dueño desde el panel o el propio barbero desde la tablet. */
  creadoPor: string;
}

export interface NuevoBloqueo {
  barberoId: string;
  tipo: TipoBloqueo;
  inicio: string;
  fin: string;
}

/** Opciones del botón "Tomar descanso" de la tablet. */
export const DURACIONES_DESCANSO = [15, 30, 45, 60] as const;
