import type { MetodoPago } from "./venta";

/** Lo que ve el barbero en su inicio. Solo sus propios números. */
export interface ResumenBarbero {
  ventasHoyCentavos: number;
  serviciosHoy: number;
  comisionSemanaCentavos: number;
}

export type PeriodoRapido = "hoy" | "semana" | "mes";

/** Fechas en formato "2026-12-15", siempre en hora de Cancún. */
export type Periodo = { tipo: PeriodoRapido } | { tipo: "rango"; desde: string; hasta: string };

export interface FilaReporteBarbero {
  barberoId: string;
  nombre: string;
  esDueno: boolean;
  servicios: number;
  cobradoCentavos: number;
  /** Incluye su parte de Jueves de Amigos. */
  comisionCentavos: number;
  propinasCentavos: number;
}

export interface FilaReporteMetodo {
  metodo: MetodoPago;
  cobradoCentavos: number;
}

export interface FilaReporteServicio {
  itemId: string;
  nombre: string;
  ventas: number;
}

/** Reporte del dueño. No incluye ventas anuladas. */
export interface ReporteDueno {
  desde: string;
  hasta: string;
  /** Lo cobrado por servicios, paquetes y promociones, sin propinas. */
  cobradoCentavos: number;
  comisionesCentavos: number;
  propinasCentavos: number;
  porBarbero: FilaReporteBarbero[];
  porMetodo: FilaReporteMetodo[];
  /** Ordenado de más a menos vendido. */
  masVendidos: FilaReporteServicio[];
}

/** Lo que le queda al negocio: lo cobrado menos las comisiones (las propinas son del barbero). */
export function gananciaNegocio(reporte: Pick<ReporteDueno, "cobradoCentavos" | "comisionesCentavos">) {
  return reporte.cobradoCentavos - reporte.comisionesCentavos;
}
