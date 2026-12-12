import { fechaEnCancun, type Cita, type EstadoCita, type ResumenBarbero } from "@mks/shared";
import { esperarRed } from "./barberos.mock";

/** Hace de servidor mientras no existe la API. Se borra al conectar el backend. */

const resumenes: Record<string, ResumenBarbero> = {
  carlos: { ventasHoyCentavos: 142000, serviciosHoy: 5, comisionSemanaCentavos: 318000 },
  mateo: { ventasHoyCentavos: 114000, serviciosHoy: 4, comisionSemanaCentavos: 235000 },
  diego: { ventasHoyCentavos: 86000, serviciosHoy: 3, comisionSemanaCentavos: 192000 },
};

const citas: Record<string, Cita[]> = {
  carlos: [
    cita("c1", "11:30", "Miguel Torres", "Paquete Selecto", "atendida"),
    cita("c2", "12:30", "Andrés Morales", "Paquete Ejecutivo (Fade)", "confirmada"),
    cita("c3", "13:30", "Fernando Silva", "Corte fade + Afeitado", "pendiente"),
  ],
  mateo: [
    cita("m1", "14:30", "Juan Pérez", "Paquete VIP (Fade)", "confirmada"),
    cita("m2", "15:30", "Luis Gómez", "Corte clásico + Delineado de barba", "pendiente"),
    cita("m3", "16:30", "Roberto Díaz", "Paquete Tradicional", "atendida"),
  ],
  diego: [
    cita("d1", "14:30", "Óscar Ramírez", "Corte fade", "atendida"),
    cita("d2", "15:30", "Daniel Herrera", "VIP con barba (Fade)", "confirmada"),
    cita("d3", "17:00", "Jorge Mendoza", "Corte clásico + Limpieza profunda", "pendiente"),
  ],
};

function cita(
  id: string,
  hora: string,
  clienteNombre: string,
  resumen: string,
  estado: EstadoCita,
): Cita {
  const inicio = `${fechaEnCancun(new Date())}T${hora}:00-05:00`;
  return { id, inicio, clienteNombre, resumen, estado };
}

export async function obtenerResumenBarbero(barberoId: string): Promise<ResumenBarbero> {
  await esperarRed();
  const resumen = resumenes[barberoId];
  if (!resumen) throw new Error("Barbero no encontrado");
  return resumen;
}

export async function obtenerCitasDeHoy(barberoId: string): Promise<Cita[]> {
  await esperarRed();
  return citas[barberoId] ?? [];
}
