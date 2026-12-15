import {
  aMinutos,
  deMinutos,
  diaDeLaSemana,
  fechaEnCancun,
  horarioSucursal,
  intervaloDeBloqueo,
  isoEnCancun,
  minutoDelDia,
  ORDEN_SEMANA,
  sumarDias,
  validarTurnos,
  type Bloqueo,
  type Cita,
  type DiaSemana,
  type HorarioDia,
  type HorariosSemana,
  type NuevoBloqueo,
  type Turno,
} from "@mks/shared";
import { personalParaAgenda } from "./barberos.mock";
import { esperarRed } from "./red.mock";
import { citasQueChocan } from "./citas.mock";

/**
 * Hace de servidor mientras no existe la API. Se borra al conectar el backend.
 * Guarda los turnos por día (horarios_trabajo), qué días abre y los descansos y ausencias
 * (bloqueos_agenda). Se siembra la primera vez que se usa, así este archivo, barberos.mock y
 * citas.mock se pueden importar entre sí.
 */

const DUENO = "Carlos (Dueño)";
const TURNO_DUENO: Turno = { inicio: "11:00", fin: "14:30" };
const TURNO_BARBERO: Turno = { inicio: "14:30", fin: "20:00" };

// TODO(backend): falta que el cliente diga qué días abre y qué días descansa cada barbero (pendiente 12).
const abiertos = new Map<DiaSemana, boolean>(ORDEN_SEMANA.map((dia) => [dia, true]));
const turnos = new Map<string, Map<DiaSemana, Turno | null>>();

function turnosDe(barberoId: string): Map<DiaSemana, Turno | null> {
  let deEse = turnos.get(barberoId);
  if (!deEse) {
    const base = barberoId === "carlos" ? TURNO_DUENO : TURNO_BARBERO;
    deEse = new Map(ORDEN_SEMANA.map((dia) => [dia, { ...base }]));
    turnos.set(barberoId, deEse);
  }
  return deEse;
}

const diaDe = (fecha: string) => diaDeLaSemana(fecha) as DiaSemana;
const activos = () => personalParaAgenda().filter(({ activo }) => activo);

function horarioDia(dia: DiaSemana): HorarioDia {
  return {
    dia,
    abierto: abiertos.get(dia) ?? false,
    turnos: activos().map(({ id }) => {
      const turno = turnosDe(id).get(dia) ?? null;
      return { barberoId: id, turno: turno && { ...turno } };
    }),
  };
}

/** Turno de un barbero en una fecha. Nulo si no trabaja o la sucursal no abre. */
export function turnoDe(barberoId: string, fecha: string): Turno | null {
  const dia = diaDe(fecha);
  if (!abiertos.get(dia)) return null;
  const turno = turnosDe(barberoId).get(dia);
  return turno ? { ...turno } : null;
}

export function horarioSucursalDe(fecha: string): Turno | null {
  return horarioSucursal(horarioDia(diaDe(fecha)));
}

/** El turno que se ve en Barberos: el mismo todos los días que trabaja, o nulo si cambia. */
export function turnoGeneral(barberoId: string): Turno | null {
  const trabajados = ORDEN_SEMANA.flatMap((dia) => turnosDe(barberoId).get(dia) ?? []);
  const [primero] = trabajados;
  if (!primero) return null;
  return trabajados.every(({ inicio, fin }) => inicio === primero.inicio && fin === primero.fin) ? { ...primero } : null;
}

/** Desde Barberos: el turno queda igual en todos los días que trabaja (o en todos, si es nuevo). */
export function fijarTurnoGeneral(barberoId: string, turno: Turno) {
  const actual = turnoGeneral(barberoId);
  if (actual && actual.inicio === turno.inicio && actual.fin === turno.fin) return;
  const deEse = turnosDe(barberoId);
  const trabaja = ORDEN_SEMANA.filter((dia) => deEse.get(dia));
  for (const dia of trabaja.length > 0 ? trabaja : ORDEN_SEMANA) deEse.set(dia, { ...turno });
}

export async function obtenerHorarios(): Promise<HorariosSemana> {
  await esperarRed();
  return {
    dias: ORDEN_SEMANA.map(horarioDia),
    personal: activos().map(({ id, nombre, esDueno }) => ({ id, nombre, esDueno })),
  };
}

export async function guardarHorarioDia(horario: HorarioDia): Promise<void> {
  await esperarRed();
  const problema = validarTurnos(horario);
  if (problema) throw new Error(problema);
  abiertos.set(horario.dia, horario.abierto);
  for (const { barberoId, turno } of horario.turnos) turnosDe(barberoId).set(horario.dia, turno && { ...turno });
}

/** Abrir o cerrar un día. Al cerrarlo se guardan los turnos para cuando vuelva a abrir. */
export async function cambiarApertura(dia: DiaSemana, abierto: boolean): Promise<void> {
  await esperarRed();
  if (abierto) {
    const problema = validarTurnos({ ...horarioDia(dia), abierto: true });
    if (problema) throw new Error(problema);
  }
  abiertos.set(dia, abierto);
}

/** "Aplicar este horario a otros días": copia apertura y turnos. */
export async function copiarHorario(origen: DiaSemana, destinos: DiaSemana[]): Promise<void> {
  await esperarRed();
  const fuente = horarioDia(origen);
  for (const dia of destinos) {
    abiertos.set(dia, fuente.abierto);
    for (const { barberoId, turno } of fuente.turnos) turnosDe(barberoId).set(dia, turno && { ...turno });
  }
}

// ——— Descansos y ausencias ———

let siguienteId = 1;
let bloqueos: Bloqueo[] | null = null;

function todos(): Bloqueo[] {
  if (!bloqueos) {
    const hoy = fechaEnCancun(new Date());
    const manana = sumarDias(hoy, 1);
    const pasado = sumarDias(hoy, 3);
    bloqueos = [
      { id: `bloqueo-${siguienteId++}`, barberoId: "mateo", tipo: "descanso", inicio: isoEnCancun(manana, "16:30"), fin: isoEnCancun(manana, "17:00"), creadoPor: DUENO },
      { id: `bloqueo-${siguienteId++}`, barberoId: "diego", tipo: "ausencia", inicio: isoEnCancun(pasado, "14:30"), fin: isoEnCancun(pasado, "20:00"), creadoPor: DUENO },
    ];
  }
  return bloqueos;
}

const copia = (bloqueo: Bloqueo): Bloqueo => ({ ...bloqueo });

/** Los que tocan una fecha (para la agenda). */
export function bloqueosDe(fecha: string): Bloqueo[] {
  return todos().filter((bloqueo) => intervaloDeBloqueo(bloqueo, fecha)).map(copia);
}

/** Los que todavía no terminan, del más próximo al más lejano. */
export async function obtenerBloqueos(): Promise<Bloqueo[]> {
  await esperarRed();
  const ahora = Date.now();
  return todos()
    .filter(({ fin }) => new Date(fin).getTime() > ahora)
    .sort((a, b) => a.inicio.localeCompare(b.inicio))
    .map(copia);
}

/** Lo anota el dueño. No se bloquea si hay citas encima: regresa cuáles para avisar. */
export async function crearBloqueo(nuevo: NuevoBloqueo): Promise<{ choques: Cita[] }> {
  await esperarRed();
  if (new Date(nuevo.fin) <= new Date(nuevo.inicio)) throw new Error("El fin debe ser después del inicio.");
  if (new Date(nuevo.fin).getTime() <= Date.now()) throw new Error("Ese intervalo ya pasó.");
  const bloqueo: Bloqueo = { ...nuevo, id: `bloqueo-${siguienteId++}`, creadoPor: DUENO };
  todos().push(bloqueo);
  return { choques: citasQueChocan(bloqueo) };
}

/** Si ya empezó, se recorta a ahora (queda el registro); si no, se quita. */
export async function quitarBloqueo(id: string): Promise<void> {
  await esperarRed();
  const bloqueo = todos().find((otro) => otro.id === id);
  if (!bloqueo) throw new Error("Ese bloqueo ya no existe");
  terminarAhora(bloqueo);
}

function terminarAhora(bloqueo: Bloqueo) {
  const ahora = new Date();
  if (new Date(bloqueo.inicio) <= ahora) bloqueo.fin = ahora.toISOString();
  else bloqueos = todos().filter((otro) => otro.id !== bloqueo.id);
}

// ——— "Tomar descanso" desde la tablet ———

function descansoActivo(barberoId: string): Bloqueo | undefined {
  const ahora = new Date();
  return todos().find(
    (bloqueo) =>
      bloqueo.barberoId === barberoId && new Date(bloqueo.inicio) <= ahora && new Date(bloqueo.fin) > ahora,
  );
}

function intervaloDesdeAhora(minutos: number) {
  const hoy = fechaEnCancun(new Date());
  const minuto = minutoDelDia(new Date().toISOString());
  return { inicio: isoEnCancun(hoy, deMinutos(minuto)), fin: isoEnCancun(hoy, deMinutos(Math.min(minuto + minutos, aMinutos("23:59")))) };
}

/** El descanso o ausencia en curso del barbero, si tiene. */
export async function obtenerDescansoActivo(barberoId: string): Promise<Bloqueo | null> {
  await esperarRed();
  const activo = descansoActivo(barberoId);
  return activo ? copia(activo) : null;
}

/** Antes de confirmar: qué citas quedarían encima de un descanso desde ahora. */
export async function revisarDescanso(barberoId: string, minutos: number): Promise<Cita[]> {
  await esperarRed();
  return citasQueChocan({ barberoId, ...intervaloDesdeAhora(minutos) });
}

export async function tomarDescanso(barberoId: string, minutos: number): Promise<Bloqueo> {
  await esperarRed();
  if (descansoActivo(barberoId)) throw new Error("Ya estás en descanso");
  const barbero = personalParaAgenda().find(({ id }) => id === barberoId);
  const bloqueo: Bloqueo = {
    id: `bloqueo-${siguienteId++}`,
    barberoId,
    tipo: "descanso",
    ...intervaloDesdeAhora(minutos),
    creadoPor: barbero?.nombre ?? barberoId,
  };
  todos().push(bloqueo);
  return copia(bloqueo);
}

export async function terminarDescanso(barberoId: string): Promise<void> {
  await esperarRed();
  const activo = descansoActivo(barberoId);
  if (activo) terminarAhora(activo);
}

