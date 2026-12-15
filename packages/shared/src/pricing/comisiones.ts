import { sumarDias } from "../dates";
import { formatoMXN } from "../money";
import type { ReglaComision, ReglaVigencia } from "../types/comision";

/** "Monto fijo · $80" o "Porcentaje · 50%". */
export function nombreRegla(regla: ReglaComision): string {
  return regla.tipo === "fijo" ? `Monto fijo · ${formatoMXN(regla.montoCentavos)}` : `Porcentaje · ${regla.porcentaje}%`;
}

/** Solo el valor: "$80" o "50%". */
export function valorRegla(regla: ReglaComision): string {
  return regla.tipo === "fijo" ? formatoMXN(regla.montoCentavos) : `${regla.porcentaje}%`;
}

export function mismaRegla(a: ReglaComision, b: ReglaComision): boolean {
  return valorRegla(a) === valorRegla(b) && a.tipo === b.tipo;
}

const cubre = (regla: ReglaVigencia, fecha: string) =>
  regla.desde <= fecha && (regla.hasta === null || regla.hasta >= fecha);

/**
 * La regla que aplica a una venta: primero la excepción del barbero, luego la general, ambas
 * vigentes en la fecha de la venta. Nulo si no hay (la venta se guarda en $0 y queda por revisar).
 */
export function reglaVigente(
  reglas: ReglaVigencia[],
  itemId: string,
  barberoId: string | null,
  fecha: string,
): ReglaVigencia | null {
  const delItem = reglas.filter((regla) => regla.itemId === itemId && cubre(regla, fecha));
  return (
    (barberoId ? delItem.find((regla) => regla.barberoId === barberoId) : undefined) ??
    delItem.find((regla) => regla.barberoId === null) ??
    null
  );
}

/** La siguiente regla ya programada (desde después de `fecha`) para el mismo servicio y barbero. */
export function reglaProgramada(
  reglas: ReglaVigencia[],
  itemId: string,
  barberoId: string | null,
  fecha: string,
): ReglaVigencia | null {
  return (
    reglas
      .filter((regla) => regla.itemId === itemId && regla.barberoId === barberoId && regla.desde > fecha)
      .sort((a, b) => a.desde.localeCompare(b.desde))[0] ?? null
  );
}

/** Problema con la regla o nulo. El porcentaje va de 0 a 100; el monto fijo, hasta el precio. */
export function validarRegla(regla: ReglaComision, precioMinCentavos: number): string | null {
  if (regla.tipo === "porcentaje") {
    if (!Number.isInteger(regla.porcentaje) || regla.porcentaje < 0 || regla.porcentaje > 100) {
      return "El porcentaje debe ser un número entero de 0 a 100.";
    }
    return null;
  }
  if (!Number.isInteger(regla.montoCentavos) || regla.montoCentavos < 0) return "Escribe un monto válido.";
  if (regla.montoCentavos > precioMinCentavos) {
    return `El monto no puede pasar del precio (${formatoMXN(precioMinCentavos)}).`;
  }
  return null;
}

/**
 * Deja sin regla al servicio y barbero (o general) desde `fecha`: la que venía de antes se cierra
 * el día anterior y las que empezaban ese día o después se quitan. Nunca toca días anteriores.
 */
function cortarDesde(reglas: ReglaVigencia[], itemId: string, barberoId: string | null, fecha: string) {
  const anterior = sumarDias(fecha, -1);
  return reglas.flatMap((regla) => {
    const mismaClave = regla.itemId === itemId && regla.barberoId === barberoId;
    if (!mismaClave || (regla.hasta !== null && regla.hasta < fecha)) return [regla];
    return regla.desde < fecha ? [{ ...regla, hasta: anterior }] : [];
  });
}

/**
 * Agrega una regla desde `desde` para un servicio y barbero (o general). La anterior se cierra el
 * día antes y lo que estaba programado desde esa fecha se reemplaza. Las ventas pasadas siguen con
 * su regla (y su comisión ya está congelada). Es la misma lógica que usará el backend.
 */
export function agregarRegla(reglas: ReglaVigencia[], nueva: Omit<ReglaVigencia, "hasta">): ReglaVigencia[] {
  return [...cortarDesde(reglas, nueva.itemId, nueva.barberoId, nueva.desde), { ...nueva, hasta: null }];
}

/** Termina una excepción: desde `hoy` el barbero vuelve a la regla general. */
export function terminarExcepcion(
  reglas: ReglaVigencia[],
  itemId: string,
  barberoId: string,
  hoy: string,
): ReglaVigencia[] {
  return cortarDesde(reglas, itemId, barberoId, hoy);
}
