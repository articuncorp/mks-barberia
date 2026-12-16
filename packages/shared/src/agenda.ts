import { formatoHora } from "./dates";
import { ESTADOS_ACTIVOS, PASO_AGENDA_MIN, TOLERANCIA_MIN, type CitaAgenda } from "./types/cita";
import type { Turno } from "./types/usuario";

/** "14:30" → 870. */
export function aMinutos(hora: string): number {
  const [h = 0, m = 0] = hora.split(":").map(Number);
  return h * 60 + m;
}

/** 870 → "14:30". */
export function deMinutos(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Minuto del día en Cancún de una fecha ISO. */
export function minutoDelDia(iso: string): number {
  return aMinutos(formatoHora(iso));
}

/** La agenda reserva en múltiplos de 5: la línea en ceja (2 min) aparta 5. */
export function redondearDuracion(minutos: number): number {
  return Math.ceil(minutos / PASO_AGENDA_MIN) * PASO_AGENDA_MIN;
}

/** Minutos que dura una cita ya agendada; al moverla conserva su duración. */
export function duracionDeCita(cita: { inicio: string; fin: string }): number {
  return Math.round((new Date(cita.fin).getTime() - new Date(cita.inicio).getTime()) / 60_000);
}

export function apartaLugar(cita: Pick<CitaAgenda, "estado">): boolean {
  return ESTADOS_ACTIVOS.includes(cita.estado);
}

/** "No llegó" solo se puede marcar pasados los 10 minutos de tolerancia. */
export function puedeMarcarNoLlego(cita: Pick<CitaAgenda, "inicio" | "estado">, ahora: Date): boolean {
  return apartaLugar(cita) && ahora.getTime() >= new Date(cita.inicio).getTime() + TOLERANCIA_MIN * 60_000;
}

export interface Intervalo {
  /** Minuto del día. */
  inicio: number;
  fin: number;
}

interface OpcionesHorarios {
  /** Turno del barbero ese día. */
  turno: Turno | null;
  /** Horario de la sucursal ese día. */
  sucursal: Turno | null;
  /** Lo que ya está apartado: citas activas y, cuando existan, descansos. */
  ocupado: Intervalo[];
  duracionMin: number;
  /** No ofrecer antes de este minuto (hoy, la hora actual). */
  desdeMinuto?: number;
  paso?: number;
}

/**
 * Horas de inicio libres: dentro del turno y del horario de la sucursal, sin encimarse con
 * nada apartado y con tiempo para terminar. Es la misma regla que usará el backend.
 */
export function horariosLibres({
  turno,
  sucursal,
  ocupado,
  duracionMin,
  desdeMinuto = 0,
  paso = PASO_AGENDA_MIN,
}: OpcionesHorarios): string[] {
  if (!turno || !sucursal || duracionMin <= 0) return [];
  const abre = Math.max(aMinutos(turno.inicio), aMinutos(sucursal.inicio));
  const cierra = Math.min(aMinutos(turno.fin), aMinutos(sucursal.fin));
  const duracion = redondearDuracion(duracionMin);
  const primero = Math.max(abre, Math.ceil(desdeMinuto / paso) * paso);

  const libres: string[] = [];
  for (let inicio = primero; inicio + duracion <= cierra; inicio += paso) {
    const fin = inicio + duracion;
    if (ocupado.every((otro) => fin <= otro.inicio || inicio >= otro.fin)) libres.push(deMinutos(inicio));
  }
  return libres;
}

/** Lo que apartan las citas activas de un barbero. */
export function intervalosOcupados(citas: CitaAgenda[], barberoId: string, sinCitaId?: string): Intervalo[] {
  return citas
    .filter((cita) => cita.barberoId === barberoId && cita.id !== sinCitaId && apartaLugar(cita))
    .map((cita) => ({ inicio: minutoDelDia(cita.inicio), fin: minutoDelDia(cita.fin) }));
}
