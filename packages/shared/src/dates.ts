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
