import {
  agregarRegla,
  fechaEnCancun,
  reglaVigente,
  sumarDias,
  terminarExcepcion,
  validarRegla,
  type NuevaReglaComision,
  type ReglaComision,
  type ReglaVigencia,
} from "@mks/shared";
import { esperarRed } from "./red.mock";
import { catalogo } from "./catalogo.mock";

/**
 * Hace de servidor mientras no existe la API. Se borra al conectar el backend.
 * Las reglas se siembran la primera vez que se usan (con la comisión de cada servicio del
 * catálogo), así este archivo y catalogo.mock.ts se pueden importar entre sí sin problema.
 */

const QUIEN = "Carlos (Dueño)";
/** Desde cuándo valen las reglas de inicio. */
const INICIO = "2026-12-01";

let reglas: ReglaVigencia[] | null = null;
let siguienteId = 1;
const nuevoId = () => `regla-${siguienteId++}`;

function todas(): ReglaVigencia[] {
  if (!reglas) {
    reglas = [
      // Un poco de historia para la pestaña Historial.
      { id: nuevoId(), itemId: "corte-clasico", barberoId: null, regla: { tipo: "fijo", montoCentavos: 7000 }, desde: "2026-11-01", hasta: sumarDias(INICIO, -1), creadaPor: QUIEN },
      { id: nuevoId(), itemId: "corte-fade", barberoId: null, regla: { tipo: "fijo", montoCentavos: 9000 }, desde: "2026-11-01", hasta: sumarDias(INICIO, -1), creadaPor: QUIEN },
      ...catalogo.map((item) => ({
        id: nuevoId(),
        itemId: item.id,
        barberoId: null,
        regla: item.comision,
        desde: INICIO,
        hasta: null,
        creadaPor: QUIEN,
      })),
    ];
  }
  return reglas;
}

const SIN_REGLA: ReglaComision = { tipo: "porcentaje", porcentaje: 0 };

/** La regla vigente en esa fecha (hoy si no se dice), o nula si no hay. */
export function reglaParaBarbero(itemId: string, barberoId: string, fecha = fechaEnCancun(new Date())): ReglaComision | null {
  return reglaVigente(todas(), itemId, barberoId, fecha)?.regla ?? null;
}

/** La que se usa al cobrar hoy. Sin regla, $0 (la venta quedará por revisar). */
export function comisionParaBarbero(itemId: string, barberoId: string): ReglaComision {
  return reglaParaBarbero(itemId, barberoId) ?? SIN_REGLA;
}

/** Al dar de alta un servicio se crea su regla general desde hoy. */
export function registrarReglaGeneral(itemId: string, regla: ReglaComision) {
  reglas = agregarRegla(todas(), {
    id: nuevoId(),
    itemId,
    barberoId: null,
    regla,
    desde: fechaEnCancun(new Date()),
    creadaPor: QUIEN,
  });
}

export async function obtenerReglasComision(): Promise<ReglaVigencia[]> {
  await esperarRed();
  return todas().map((regla) => ({ ...regla, regla: { ...regla.regla } }));
}

export async function guardarReglaComision(nueva: NuevaReglaComision): Promise<void> {
  await esperarRed();
  if (nueva.itemIds.length === 0) throw new Error("Elige a qué servicio aplica");
  if (nueva.desde < fechaEnCancun(new Date())) throw new Error("La regla no puede empezar antes de hoy");
  for (const itemId of nueva.itemIds) {
    const item = catalogo.find(({ id }) => id === itemId);
    if (!item) throw new Error("Servicio no encontrado");
    const problema = validarRegla(nueva.regla, item.precioMinCentavos);
    if (problema) throw new Error(`${item.nombre}: ${problema}`);
  }
  let actuales = todas();
  for (const itemId of nueva.itemIds) {
    actuales = agregarRegla(actuales, {
      id: nuevoId(),
      itemId,
      barberoId: nueva.barberoId,
      regla: nueva.regla,
      desde: nueva.desde,
      creadaPor: QUIEN,
    });
  }
  reglas = actuales;
}

export async function quitarExcepcionComision(itemId: string, barberoId: string): Promise<void> {
  await esperarRed();
  reglas = terminarExcepcion(todas(), itemId, barberoId, fechaEnCancun(new Date()));
}
