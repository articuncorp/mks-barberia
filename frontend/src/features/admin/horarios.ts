import { aMinutos, deMinutos, fechaEnCancun, formatoFecha, formatoHora, type DiaSemana } from "@mks/shared";

export const NOMBRE_DIA_LARGO: Record<DiaSemana, string> = {
  0: "Domingo",
  1: "Lunes",
  2: "Martes",
  3: "Miércoles",
  4: "Jueves",
  5: "Viernes",
  6: "Sábado",
};

/** Opciones de hora para los turnos: cada 15 minutos de 07:00 a 23:00 (más la actual si no cae). */
export function opcionesHora(actual?: string): string[] {
  const horas: string[] = [];
  for (let minuto = aMinutos("07:00"); minuto <= aMinutos("23:00"); minuto += 15) horas.push(deMinutos(minuto));
  if (actual && !horas.includes(actual)) horas.push(actual);
  return horas.sort();
}

/** "16/12/2026 · 16:30", o solo la hora si es el mismo día que `referencia`. */
export function fechaHora(iso: string, referencia?: string): string {
  const fecha = fechaEnCancun(new Date(iso));
  const hora = formatoHora(iso);
  return referencia && fechaEnCancun(new Date(referencia)) === fecha ? hora : `${formatoFecha(fecha)} · ${hora}`;
}
