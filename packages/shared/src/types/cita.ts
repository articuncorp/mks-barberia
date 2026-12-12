import type { EstiloCorte } from "./catalogo";

export type EstadoCita = "pendiente" | "confirmada" | "atendida" | "no_llego" | "cancelada";

export interface Cita {
  id: string;
  /** Fecha y hora ISO 8601. */
  inicio: string;
  clienteNombre: string;
  /** Lo que pidió, listo para mostrar. Ej. "Paquete VIP (Fade)". */
  resumen: string;
  /** Lo que se agendó, para llenar el cobro. */
  itemIds: string[];
  estiloCorte: EstiloCorte;
  estado: EstadoCita;
}
