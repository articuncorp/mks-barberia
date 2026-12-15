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
      const lunes = lunesDe(hoy);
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

const fechaLarga = new Intl.DateTimeFormat("es-MX", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

const fechaCorta = new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", weekday: "short", day: "2-digit" });

const mayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

/** "2026-12-17" → "Jueves 17 de diciembre". */
export function formatoFechaLarga(fechaIso: string): string {
  return mayuscula(fechaLarga.format(aFechaUtc(fechaIso)).replace(",", ""));
}

/** "2026-12-17" → "Jue 17". */
export function formatoDiaCorto(fechaIso: string): string {
  return mayuscula(fechaCorta.format(aFechaUtc(fechaIso)).replace(".", "").replace(",", ""));
}

const diaMesAnio = new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
const diaMes = new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", day: "numeric", month: "long" });

/** ("2026-12-14", "2026-12-20") → "14–20 de diciembre de 2026"; si cambia de mes, los dos completos. */
export function formatoRango(desde: string, hasta: string): string {
  if (desde.slice(0, 7) === hasta.slice(0, 7)) {
    return `${Number(desde.slice(8))}–${diaMesAnio.format(aFechaUtc(hasta))}`;
  }
  const inicio = desde.slice(0, 4) === hasta.slice(0, 4) ? diaMes : diaMesAnio;
  return `${inicio.format(aFechaUtc(desde))} – ${diaMesAnio.format(aFechaUtc(hasta))}`;
}

/** Lunes de la semana de esa fecha. */
export function lunesDe(fechaIso: string): string {
  return sumarDias(fechaIso, -((aFechaUtc(fechaIso).getUTCDay() + 6) % 7));
}

/** 0 = domingo … 6 = sábado, como getDay(). */
export function diaDeLaSemana(fechaIso: string): number {
  return aFechaUtc(fechaIso).getUTCDay();
}

/** Fecha y hora de Cancún a ISO: ("2026-12-17", "14:30") → "2026-12-17T14:30:00-05:00". */
export function isoEnCancun(fechaIso: string, hora: string): string {
  return `${fechaIso}T${hora}:00-05:00`;
}

const NOMBRES_PERIODO = { hoy: "Hoy", semana: "Esta semana", mes: "Este mes" } as const;

/** Cómo se lee el periodo en pantalla: "Esta semana" o "09/03/2026 – 15/03/2026". */
export function nombrePeriodo(periodo: Periodo): string {
  if (periodo.tipo !== "rango") return NOMBRES_PERIODO[periodo.tipo];
  if (periodo.desde === periodo.hasta) return formatoFecha(periodo.desde);
  return `${formatoFecha(periodo.desde)} – ${formatoFecha(periodo.hasta)}`;
}
