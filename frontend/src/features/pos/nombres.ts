import type { EstiloCorte, ItemCatalogo, MetodoPago } from "@mks/shared";

export const NOMBRE_ESTILO: Record<EstiloCorte, string> = {
  clasico: "Corte Clásico",
  fade: "Corte Fade",
};

export const NOMBRE_METODO_PAGO: Record<MetodoPago, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  tarjeta: "Tarjeta",
};

export function nombreEnVenta({ nombre, nombreEnVenta }: ItemCatalogo) {
  return nombreEnVenta ?? nombre;
}
