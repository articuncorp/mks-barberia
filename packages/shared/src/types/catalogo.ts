import type { ReglaComision } from "./comision";

export type EstiloCorte = "clasico" | "fade";
export type TipoItem = "servicio" | "paquete" | "promocion";

export interface ItemCatalogo {
  id: string;
  tipo: TipoItem;
  nombre: string;
  /** Cómo se lee en el cobro cuando el nombre solo no basta. Ej. "Paquete VIP". */
  nombreEnVenta?: string;
  descripcion?: string;
  duracionMin: number;
  /** Precio con corte clásico. */
  precioMinCentavos: number;
  /** Precio con corte fade. Igual al mínimo si el estilo no lo cambia. */
  precioMaxCentavos: number;
  /** Solo en los cortes sueltos: el estilo que representa el servicio. */
  estiloCorte?: EstiloCorte;
  /** La regla vigente para el barbero que consulta, ya con su excepción si la tiene. */
  comision: ReglaComision;
  /** Lo decide el servidor (Jueves de Amigos solo en jueves), no la fecha de la tablet. */
  disponibleHoy: boolean;
}
