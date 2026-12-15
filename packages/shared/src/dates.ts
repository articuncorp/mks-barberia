import type { Periodo } from "./types/reporte";

export const ZONA_HORARIA = "America/Cancun";

const hora = new Intl.DateTimeFormat("es-MX", {
  timeZone: ZONA_HORARIA,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const fecha = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_HORARIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Hora de Cancún, sin importar la zona del dispositivo: "14:30". */
export function formatoHora(iso: string): string {
  return hora.format(new Date(iso));
}

/** Día en Cancún: "2026-12-12". */
export function fechaEnCancun(momento: Date): string {
  return fecha.format(momento);
}

const diaSemana = new Intl.DateTimeFormat("es-MX", { timeZone: ZONA_HORARIA, weekday: "long" });

/** Día de la semana en Cancún: "jueves". */
export function diaEnCancun(momento: Date): string {
  return diaSemana.format(momento);
}

// Las fechas sin hora ("2026-12-15") se manejan como texto y se calculan en UTC para que la
// zona del dispositivo no mueva el día.
function aFechaUtc(fechaIso: string): Date {
  return new Date(`${fechaIso}T12:00:00Z`);
}

function aTexto(fechaUtc: Date): string {
  return fechaUtc.toISOString().slice(0, 10);
}

export function sumarDias(fechaIso: string, dias: number): string {
  const fecha = aFechaUtc(fechaIso);
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return aTexto(fecha);
}

/** Días entre dos fechas, contando las dos: del 15 al 15 es 1. */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aFechaUtc(hasta).getTime() - aFechaUtc(desde).getTime()) / 86_400_000) + 1;
}

/**
 * Fechas que cubre un periodo, en Cancún. La semana va de lunes a domingo y el mes
 * del 1 al último día, aunque todavía no terminen.
 */
export function rangoDePeriodo(
  periodo: Periodo,
  ahora: Date = new Date(),
): { desde: string; hasta: string } {
  const hoy = fechaEnCancun(ahora);
  switch (periodo.tipo) {
    case "hoy":
      return { desde: hoy, hasta: hoy };
    case "semana": {
      const diasDesdeLunes = (aFechaUtc(hoy).getUTCDay() + 6) % 7;
      const lunes = sumarDias(hoy, -diasDesdeLunes);
      return { desde: lunes, hasta: sumarDias(lunes, 6) };
    }
    case "mes": {
      const primero = `${hoy.slice(0, 8)}01`;
      const fin = aFechaUtc(primero);
      fin.setUTCMonth(fin.getUTCMonth() + 1, 0);
      return { desde: primero, hasta: aTexto(fin) };
    }
    case "rango":
      return { desde: periodo.desde, hasta: periodo.hasta };
  }
}

/** "2026-12-15" → "15/12/2026". */
export function formatoFecha(fechaIso: string): string {
  const [anio, mes, dia] = fechaIso.split("-");
  return `${dia}/${mes}/${anio}`;
}

const NOMBRES_PERIODO = { hoy: "Hoy", semana: "Esta semana", mes: "Este mes" } as const;

/** Cómo se lee el periodo en pantalla: "Esta semana" o "09/03/2026 – 15/03/2026". */
export function nombrePeriodo(periodo: Periodo): string {
  if (periodo.tipo !== "rango") return NOMBRES_PERIODO[periodo.tipo];
  if (periodo.desde === periodo.hasta) return formatoFecha(periodo.desde);
  return `${formatoFecha(periodo.desde)} – ${formatoFecha(periodo.hasta)}`;
}
