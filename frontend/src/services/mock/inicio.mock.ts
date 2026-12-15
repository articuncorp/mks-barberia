import type { ResumenBarbero } from "@mks/shared";
import { esperarRed } from "./barberos.mock";

/** Hace de servidor mientras no existe la API. Se borra al conectar el backend. */

export const resumenes: Record<string, ResumenBarbero> = {
  carlos: { ventasHoyCentavos: 142000, serviciosHoy: 5, comisionSemanaCentavos: 318000 },
  mateo: { ventasHoyCentavos: 114000, serviciosHoy: 4, comisionSemanaCentavos: 235000 },
  diego: { ventasHoyCentavos: 86000, serviciosHoy: 3, comisionSemanaCentavos: 192000 },
};

export async function obtenerResumenBarbero(barberoId: string): Promise<ResumenBarbero> {
  await esperarRed();
  const resumen = resumenes[barberoId];
  if (!resumen) throw new Error("Barbero no encontrado");
  return { ...resumen };
}
