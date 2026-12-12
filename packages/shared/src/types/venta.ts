import type { EstiloCorte, ItemCatalogo } from "./catalogo";

export const METODOS_PAGO = ["efectivo", "transferencia", "tarjeta"] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

/**
 * Lo que la tablet manda al guardar. No lleva precios ni comisiones: los decide el servidor.
 * El id se genera en la tablet; si la misma venta llega dos veces, se guarda una.
 */
export interface VentaNueva {
  id: string;
  barberoId: string;
  itemIds: string[];
  estiloCorte: EstiloCorte;
  /** Barbero que hizo el otro corte de Jueves de Amigos, si se compartió. */
  companeroId: string | null;
  citaId: string | null;
  metodoPago: MetodoPago;
  propinaCentavos: number;
  creadaEnDispositivo: string;
}

export interface LineaVenta {
  item: ItemCatalogo;
  precioCentavos: number;
  comisionCentavos: number;
  comisionCompaneroCentavos: number;
}

export interface Desglose {
  lineas: LineaVenta[];
  subtotalCentavos: number;
  propinaCentavos: number;
  totalCentavos: number;
  comisionCentavos: number;
  comisionCompaneroCentavos: number;
}

/** Respuesta del servidor con los montos que quedaron guardados. */
export interface VentaGuardada {
  id: string;
  totalCentavos: number;
  comisionCentavos: number;
  comisionCompaneroCentavos: number;
}
