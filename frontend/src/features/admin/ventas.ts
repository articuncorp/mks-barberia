import { fechaEnCancun, formatoFecha, formatoHora, type BarberoAdmin } from "@mks/shared";

/** "15/12/2026 · 17:40". */
export function fechaHoraVenta(iso: string): string {
  return `${formatoFecha(fechaEnCancun(new Date(iso)))} · ${formatoHora(iso)}`;
}

/** Nombre para las tablas: "Carlos (Dueño)", o el id si ya no está en la lista. */
export function nombrePersona(personal: BarberoAdmin[] | undefined, id: string): string {
  const persona = personal?.find((otra) => otra.id === id);
  if (!persona) return id;
  return persona.rol === "dueno" ? `${persona.nombre} (Dueño)` : persona.nombre;
}
