import type { ReglaComision } from "../types/comision";
import type { LineaRegistrada, MarcaDueno, VentaRegistrada } from "../types/venta";
import { calcularComision } from "./desglose";

/** 248 → "MKS-0248". */
export function formatoFolio(numero: number): string {
  return `MKS-${String(numero).padStart(4, "0")}`;
}

/** Comisión de una línea con una regla. En Jueves de Amigos compartido, la mitad es del compañero. */
export function lineaConRegla(linea: LineaRegistrada, regla: ReglaComision, compartida: boolean): LineaRegistrada {
  const total = calcularComision(regla, linea.precioCentavos);
  const comisionCompaneroCentavos = compartida && linea.tipo === "promocion" ? Math.floor(total / 2) : 0;
  return { ...linea, regla, comisionCentavos: total - comisionCompaneroCentavos, comisionCompaneroCentavos };
}

/** Sigue esperando al dueño: se guardó sin regla, no se ha revisado y no está anulada. */
export function estaPorRevisar(venta: Pick<VentaRegistrada, "requiereRevision" | "revisada" | "anulada">): boolean {
  return venta.requiereRevision && venta.revisada === null && venta.anulada === null;
}

/**
 * "Revisar y asignar regla": las líneas que se guardaron sin regla toman la elegida.
 * Las que ya tenían regla no se tocan (su comisión quedó congelada al cobrar).
 */
export function asignarReglaAVenta(venta: VentaRegistrada, regla: ReglaComision, marca: MarcaDueno): VentaRegistrada {
  if (!estaPorRevisar(venta)) throw new Error("Esta venta ya no está por revisar.");
  const compartida = venta.companeroId !== null;
  const lineas = venta.lineas.map((linea) => (linea.regla ? linea : lineaConRegla(linea, regla, compartida)));
  const sumar = (monto: (linea: LineaRegistrada) => number) => lineas.reduce((total, linea) => total + monto(linea), 0);
  return {
    ...venta,
    lineas,
    comisionCentavos: sumar((linea) => linea.comisionCentavos),
    comisionCompaneroCentavos: sumar((linea) => linea.comisionCompaneroCentavos),
    revisada: marca,
  };
}

export const MOTIVO_MINIMO = 5;

/** El motivo de anulación es obligatorio. Devuelve el problema o null. */
export function validarMotivoAnulacion(motivo: string): string | null {
  const limpio = motivo.trim();
  if (limpio === "") return "Escribe el motivo de la anulación.";
  if (limpio.length < MOTIVO_MINIMO) return `Escribe un motivo más claro (mínimo ${MOTIVO_MINIMO} letras).`;
  return null;
}

/** "Corte fade + Delineado de barba". */
export function resumenVenta(venta: Pick<VentaRegistrada, "lineas">): string {
  return venta.lineas.map(({ nombre }) => nombre).join(" + ");
}
