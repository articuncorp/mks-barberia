import { aMinutos, type Intervalo, intervalosOcupados, minutoDelDia } from "./agenda";
import type { AgendaDia } from "./types/cita";
import { fechaEnCancun } from "./dates";
import type { Bloqueo, HorarioDia } from "./types/horario";
import type { Turno } from "./types/usuario";

/**
 * El horario de la sucursal se calcula de los turnos (como en Figma): abre con el primero que
 * entra y cierra con el último que sale. Nulo si está cerrada o nadie trabaja.
 */
export function horarioSucursal(dia: HorarioDia): Turno | null {
  if (!dia.abierto) return null;
  const turnos = dia.turnos.flatMap(({ turno }) => (turno ? [turno] : []));
  if (turnos.length === 0) return null;
  return {
    inicio: turnos.map(({ inicio }) => inicio).sort()[0]!,
    fin: turnos.map(({ fin }) => fin).sort().at(-1)!,
  };
}

/** Quién abre ese día (para "inicio fijado por Carlos"). */
export function quienAbre(dia: HorarioDia): string | null {
  const horario = horarioSucursal(dia);
  return horario ? (dia.turnos.find(({ turno }) => turno?.inicio === horario.inicio)?.barberoId ?? null) : null;
}

/** Problema con los turnos de un día, o nulo. */
export function validarTurnos(dia: HorarioDia): string | null {
  for (const { turno } of dia.turnos) {
    if (!turno) continue;
    if (!/^\d{2}:\d{2}$/.test(turno.inicio) || !/^\d{2}:\d{2}$/.test(turno.fin)) return "Elige la hora de inicio y de fin.";
    if (aMinutos(turno.fin) <= aMinutos(turno.inicio)) return "La hora de fin debe ser después de la de inicio.";
    if (aMinutos(turno.inicio) % 5 !== 0 || aMinutos(turno.fin) % 5 !== 0) return "Usa horas en múltiplos de 5 minutos.";
  }
  if (dia.abierto && dia.turnos.every(({ turno }) => !turno)) return "Si abre ese día, al menos un barbero debe trabajar.";
  return null;
}

/** Lo que aparta un bloqueo en una fecha, recortado a ese día. Nulo si no cae en esa fecha. */
export function intervaloDeBloqueo(bloqueo: Pick<Bloqueo, "inicio" | "fin">, fecha: string): Intervalo | null {
  const diaInicio = fechaEnCancun(new Date(bloqueo.inicio));
  const diaFin = fechaEnCancun(new Date(bloqueo.fin));
  if (fecha < diaInicio || fecha > diaFin) return null;
  const inicio = fecha === diaInicio ? minutoDelDia(bloqueo.inicio) : 0;
  const fin = fecha === diaFin ? minutoDelDia(bloqueo.fin) : 24 * 60;
  return fin > inicio ? { inicio, fin } : null;
}

/** Lo que apartan los bloqueos de un barbero en una fecha. */
export function intervalosBloqueados(bloqueos: Bloqueo[], barberoId: string, fecha: string): Intervalo[] {
  return bloqueos
    .filter((bloqueo) => bloqueo.barberoId === barberoId)
    .flatMap((bloqueo) => intervaloDeBloqueo(bloqueo, fecha) ?? []);
}

/** ¿Se enciman dos rangos ISO? */
export function seEnciman(a: { inicio: string; fin: string }, b: { inicio: string; fin: string }): boolean {
  return new Date(a.inicio) < new Date(b.fin) && new Date(b.inicio) < new Date(a.fin);
}

/** Todo lo apartado de un barbero en un día de la agenda: citas activas, descansos y ausencias. */
export function ocupadoEnAgenda(dia: AgendaDia, barberoId: string, sinCitaId?: string): Intervalo[] {
  return [...intervalosOcupados(dia.citas, barberoId, sinCitaId), ...intervalosBloqueados(dia.bloqueos, barberoId, dia.fecha)];
}
