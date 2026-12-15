import { claseDe, mismaRegla, reglaProgramada, reglaVigente, type ItemCatalogoAdmin, type ReglaVigencia } from "@mks/shared";

/** Una fila de "Reglas generales": un servicio o un grupo que comparte la misma regla. */
export interface FilaGeneral {
  clave: string;
  nombre: string;
  /** "9 servicios" cuando es un grupo. */
  detalle?: string;
  itemIds: string[];
  /** Valor del selector "Servicio o paquete" del modal. */
  objetivo: string;
  vigente: ReglaVigencia | null;
  programada: ReglaVigencia | null;
  aplicacion: string;
}

export const GRUPOS = {
  adicional: { objetivo: "grupo:adicional", nombre: "Adicionales", opcion: "Todos los adicionales", aplicacion: "Por servicio" },
  paquete: { objetivo: "grupo:paquete", nombre: "Paquetes", opcion: "Todos los paquetes", aplicacion: "Por paquete" },
} as const;

/** Los servicios activos que cubre un valor del selector (un grupo o un servicio). */
export function itemsDeObjetivo(objetivo: string, activos: ItemCatalogoAdmin[]): ItemCatalogoAdmin[] {
  const grupo = Object.entries(GRUPOS).find(([, datos]) => datos.objetivo === objetivo)?.[0];
  return grupo ? activos.filter((item) => claseDe(item) === grupo) : activos.filter(({ id }) => id === objetivo);
}

const iguales = (a: ReglaVigencia | null, b: ReglaVigencia | null) =>
  a === b || (a !== null && b !== null && a.desde === b.desde && mismaRegla(a.regla, b.regla));

/**
 * Como en Figma: cada corte en su fila, los adicionales y los paquetes en una sola fila si todos
 * tienen la misma regla (si alguno es distinto, cada uno en la suya) y cada promoción aparte.
 */
export function filasGenerales(activos: ItemCatalogoAdmin[], reglas: ReglaVigencia[], hoy: string): FilaGeneral[] {
  const fila = (item: ItemCatalogoAdmin, aplicacion: string): FilaGeneral => ({
    clave: item.id,
    nombre: item.nombre,
    itemIds: [item.id],
    objetivo: item.id,
    vigente: reglaVigente(reglas, item.id, null, hoy),
    programada: reglaProgramada(reglas, item.id, null, hoy),
    aplicacion,
  });

  const filas = activos.filter((item) => claseDe(item) === "corte").map((item) => fila(item, "Por corte"));
  for (const clase of ["adicional", "paquete"] as const) {
    const grupo = GRUPOS[clase];
    const propias = activos.filter((item) => claseDe(item) === clase).map((item) => fila(item, grupo.aplicacion));
    const [primera] = propias;
    if (!primera) continue;
    const todasIguales = propias.every(
      (otra) => otra.vigente && iguales(otra.vigente, primera.vigente) && iguales(otra.programada, primera.programada),
    );
    if (todasIguales && propias.length > 1) {
      filas.push({
        ...primera,
        clave: grupo.objetivo,
        nombre: grupo.nombre,
        detalle: `${propias.length} ${clase === "adicional" ? "servicios" : "paquetes"}`,
        itemIds: propias.flatMap(({ itemIds }) => itemIds),
        objetivo: grupo.objetivo,
      });
    } else {
      filas.push(...propias);
    }
  }
  filas.push(
    ...activos
      .filter((item) => claseDe(item) === "promocion")
      .map((item) => fila(item, item.id === "jueves-amigos" ? "Compartida: reparto 50/50" : "Por promoción")),
  );
  return filas;
}
