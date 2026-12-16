import type { EstiloCorte, ItemCatalogo, TipoItem } from "./catalogo";
import type { ReglaComision } from "./comision";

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

/** Una línea de una venta ya guardada, con la comisión congelada. */
export interface LineaRegistrada {
  itemId: string;
  nombre: string;
  tipo: TipoItem;
  precioCentavos: number;
  comisionCentavos: number;
  comisionCompaneroCentavos: number;
  /** Con la que se calculó. Nula si no había regla: la línea quedó en $0 y la venta, por revisar. */
  regla: ReglaComision | null;
}

/** Quién hizo algo desde el panel y cuándo (ISO 8601). */
export interface MarcaDueno {
  en: string;
  por: string;
}

export interface AnulacionVenta extends MarcaDueno {
  motivo: string;
}

/** Venta como la ve el dueño. Nunca se borra: se anula con motivo. */
export interface VentaRegistrada {
  id: string;
  /** "MKS-0248". Lo pone el servidor al guardarla. */
  folio: string;
  barberoId: string;
  companeroId: string | null;
  citaId: string | null;
  /** Hora de la tablet al cobrar (`creada_en_dispositivo`). */
  creadaEn: string;
  metodoPago: MetodoPago;
  propinaCentavos: number;
  lineas: LineaRegistrada[];
  subtotalCentavos: number;
  totalCentavos: number;
  comisionCentavos: number;
  comisionCompaneroCentavos: number;
  /** Se guardó con alguna línea sin regla. Se queda en verdadero; `revisada` dice si ya se atendió. */
  requiereRevision: boolean;
  revisada: MarcaDueno | null;
  anulada: AnulacionVenta | null;
}
