import {
  apartaLugar,
  deMinutos,
  duracionDeCita,
  fechaEnCancun,
  horariosLibres,
  ocupadoEnAgenda,
  seEnciman,
  isoEnCancun,
  lunesDe,
  minutoDelDia,
  puedeMarcarNoLlego,
  redondearDuracion,
  sumarDias,
  aMinutos,
  type AgendaDia,
  type CambioEstadoCita,
  type Cita,
  type CitaAgenda,
  type EstadoCita,
  type EstiloCorte,
  type ItemCatalogo,
  type MovimientoCita,
  type NuevaCita,
} from "@mks/shared";
import { personalParaAgenda } from "./barberos.mock";
import { esperarRed } from "./red.mock";
import { catalogo } from "./catalogo.mock";
import { bloqueosDe, horarioSucursalDe, turnoDe } from "./horarios.mock";

/**
 * Hace de servidor mientras no existe la API. Se borra al conectar el backend.
 * Es la única lista de citas: la usan la tablet (citas de hoy) y la agenda del dueño.
 */

function buscarItem(id: string): ItemCatalogo {
  const item = catalogo.find((otro) => otro.id === id);
  if (!item) throw new Error(`Servicio ${id} no encontrado`);
  return item;
}

/** Un paquete aparta su propia duración; los servicios sueltos, la suma. */
function duracionDe(itemIds: string[]): number {
  return redondearDuracion(itemIds.reduce((total, id) => total + buscarItem(id).duracionMin, 0));
}

/** "Paquete VIP (Fade)", "Corte clásico + Afeitado". */
export function resumenDe(itemIds: string[], estilo: EstiloCorte): string {
  return itemIds
    .map((id) => {
      const item = buscarItem(id);
      const nombre = item.nombreEnVenta ?? item.nombre;
      return item.tipo === "paquete" && estilo === "fade" ? `${nombre} (Fade)` : nombre;
    })
    .join(" + ");
}

let siguienteId = 1;

function crear(
  barberoId: string,
  fecha: string,
  hora: string,
  clienteNombre: string,
  itemIds: string[],
  estiloCorte: EstiloCorte,
  estado: EstadoCita,
  extra: Partial<CitaAgenda> = {},
): CitaAgenda {
  const inicio = isoEnCancun(fecha, hora);
  return {
    id: `cita-${siguienteId++}`,
    barberoId,
    inicio,
    fin: isoEnCancun(fecha, deMinutos(aMinutos(hora) + duracionDe(itemIds))),
    clienteNombre,
    resumen: resumenDe(itemIds, estiloCorte),
    itemIds,
    estiloCorte,
    estado,
    ...extra,
  };
}

const hoy = fechaEnCancun(new Date());
const ayer = sumarDias(hoy, -1);
const manana = sumarDias(hoy, 1);
const pasado = sumarDias(hoy, 2);

const citas: CitaAgenda[] = [
  // Hoy: las mismas que ve cada barbero en su inicio.
  crear("carlos", hoy, "11:30", "Miguel Torres", ["selecto"], "clasico", "atendida"),
  crear("carlos", hoy, "12:30", "Andrés Morales", ["ejecutivo"], "fade", "confirmada"),
  crear("carlos", hoy, "13:30", "Fernando Silva", ["corte-fade", "afeitado"], "fade", "pendiente"),
  crear("mateo", hoy, "14:30", "Juan Pérez", ["vip"], "fade", "confirmada"),
  crear("mateo", hoy, "15:30", "Luis Gómez", ["corte-clasico", "delineado-barba"], "clasico", "pendiente"),
  crear("mateo", hoy, "16:30", "Roberto Díaz", ["tradicional"], "clasico", "atendida"),
  crear("diego", hoy, "14:30", "Óscar Ramírez", ["corte-fade"], "fade", "atendida"),
  crear("diego", hoy, "15:30", "Daniel Herrera", ["vip-barba"], "fade", "confirmada"),
  crear("diego", hoy, "17:00", "Jorge Mendoza", ["corte-clasico", "limpieza-profunda"], "clasico", "pendiente"),
  crear("diego", hoy, "18:30", "Mario Salas", ["corte-fade"], "fade", "cancelada"),

  crear("carlos", ayer, "11:00", "Juan Pérez", ["corte-clasico"], "clasico", "atendida"),
  crear("carlos", ayer, "12:00", "Luis Gómez", ["vip"], "clasico", "atendida"),
  crear("mateo", ayer, "16:00", "Carlos Méndez", ["delineado-barba"], "clasico", "no_llego"),

  crear("mateo", manana, "15:00", "Andrea Ruiz", ["corte-fade"], "fade", "confirmada", { clienteTelefono: "9981234567" }),
  crear("diego", manana, "17:00", "Sofía Torres", ["exclusivo"], "fade", "pendiente", { clienteTelefono: "9987654321" }),
  crear("carlos", pasado, "11:00", "Ricardo Lara", ["ejecutivo-barba"], "clasico", "pendiente"),
];

/** Las de un día, ordenadas por hora. */
function delDia(fecha: string) {
  return citas
    .filter((cita) => fechaEnCancun(new Date(cita.inicio)) === fecha)
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

function agendaDe(fecha: string): AgendaDia {
  const delDiaActual = delDia(fecha);
  const barberos = personalParaAgenda()
    // Un desactivado solo sale si todavía tiene citas ese día, para poder moverlas.
    .filter(({ id, activo }) => activo || delDiaActual.some((cita) => cita.barberoId === id))
    .map(({ activo, ...barbero }) => ({ ...barbero, turno: activo ? turnoDe(barbero.id, fecha) : null }));
  return {
    fecha,
    horarioSucursal: horarioSucursalDe(fecha),
    barberos,
    citas: delDiaActual.map((cita) => ({ ...cita })),
    bloqueos: bloqueosDe(fecha).filter((bloqueo) => barberos.some(({ id }) => id === bloqueo.barberoId)),
  };
}

export async function obtenerAgendaDia(fecha: string): Promise<AgendaDia> {
  await esperarRed();
  return agendaDe(fecha);
}

/** Los 7 días, de lunes a domingo, de la semana de esa fecha. */
export async function obtenerAgendaSemana(fecha: string): Promise<AgendaDia[]> {
  await esperarRed();
  const lunes = lunesDe(fecha);
  return Array.from({ length: 7 }, (_, dia) => agendaDe(sumarDias(lunes, dia)));
}

export async function crearCita(nueva: NuevaCita): Promise<CitaAgenda> {
  await esperarRed();
  if (!nueva.clienteNombre.trim()) throw new Error("Falta el nombre del cliente");
  const item = buscarItem(nueva.itemId);
  if (item.tipo === "promocion") throw new Error("Jueves de Amigos todavía no se agenda desde el panel");

  const agenda = agendaDe(nueva.fecha);
  const barbero = agenda.barberos.find(({ id }) => id === nueva.barberoId);
  const ahora = new Date();
  const libres = horariosLibres({
    turno: barbero?.turno ?? null,
    sucursal: agenda.horarioSucursal,
    ocupado: ocupadoEnAgenda(agenda, nueva.barberoId),
    duracionMin: item.duracionMin,
    desdeMinuto: nueva.fecha === fechaEnCancun(ahora) ? minutoDelDia(ahora.toISOString()) : 0,
  });
  if (nueva.fecha < fechaEnCancun(ahora) || !libres.includes(nueva.hora)) {
    throw new Error("Ese horario ya no está libre");
  }

  const cita = crear(nueva.barberoId, nueva.fecha, nueva.hora, nueva.clienteNombre.trim(), [item.id], nueva.estiloCorte, "confirmada", {
    clienteTelefono: nueva.clienteTelefono || undefined,
  });
  citas.push(cita);
  return { ...cita };
}

export async function moverCita({ citaId, barberoId, fecha, hora }: MovimientoCita): Promise<CitaAgenda> {
  await esperarRed();
  const cita = citas.find(({ id }) => id === citaId);
  if (!cita) throw new Error("Cita no encontrada");
  if (!apartaLugar(cita)) throw new Error("La cita ya está cerrada");
  if (cita.grupoId) throw new Error("Las citas de Jueves de Amigos todavía no se mueven desde el panel");

  const duracion = duracionDeCita(cita);
  const agenda = agendaDe(fecha);
  const barbero = agenda.barberos.find(({ id }) => id === barberoId);
  const ahora = new Date();
  const libres = horariosLibres({
    turno: barbero?.turno ?? null,
    sucursal: agenda.horarioSucursal,
    // Su propio lugar no cuenta como ocupado: se puede recorrer unos minutos.
    ocupado: ocupadoEnAgenda(agenda, barberoId, cita.id),
    duracionMin: duracion,
    desdeMinuto: fecha === fechaEnCancun(ahora) ? minutoDelDia(ahora.toISOString()) : 0,
  });
  if (fecha < fechaEnCancun(ahora) || !libres.includes(hora)) throw new Error("Ese horario ya no está libre");

  cita.barberoId = barberoId;
  cita.inicio = isoEnCancun(fecha, hora);
  cita.fin = isoEnCancun(fecha, deMinutos(aMinutos(hora) + duracion));
  return { ...cita };
}

export async function cambiarEstadoCita(id: string, estado: CambioEstadoCita): Promise<void> {
  await esperarRed();
  const cita = citas.find((otra) => otra.id === id);
  if (!cita) throw new Error("Cita no encontrada");
  if (!apartaLugar(cita)) throw new Error("La cita ya está cerrada");
  if (estado === "no_llego" && !puedeMarcarNoLlego(cita, new Date())) {
    throw new Error("Todavía no pasan los 10 minutos de tolerancia");
  }
  cita.estado = estado;
}

/** Al cobrar una venta ligada a una cita, la cita queda atendida. */
export function marcarAtendida(citaId: string) {
  const cita = citas.find(({ id }) => id === citaId);
  if (cita && apartaLugar(cita)) cita.estado = "atendida";
}

/** Las de hoy del barbero en la tablet, sin canceladas. */
export async function obtenerCitasDeHoy(barberoId: string): Promise<Cita[]> {
  await esperarRed();
  return delDia(fechaEnCancun(new Date()))
    .filter((cita) => cita.barberoId === barberoId && cita.estado !== "cancelada")
    .map(({ id, inicio, clienteNombre, resumen, itemIds, estiloCorte, estado }) => ({
      id,
      inicio,
      clienteNombre,
      resumen,
      itemIds,
      estiloCorte,
      estado,
    }));
}

/** Las citas activas de un barbero que quedan encima de un descanso o ausencia. */
export function citasQueChocan(bloqueo: { barberoId: string; inicio: string; fin: string }): Cita[] {
  return citas
    .filter((cita) => cita.barberoId === bloqueo.barberoId && apartaLugar(cita) && seEnciman(cita, bloqueo))
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .map(({ id, inicio, clienteNombre, resumen, itemIds, estiloCorte, estado }) => ({
      id,
      inicio,
      clienteNombre,
      resumen,
      itemIds,
      estiloCorte,
      estado,
    }));
}
