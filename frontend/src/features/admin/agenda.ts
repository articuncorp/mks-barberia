import type { BarberoEnAgenda, EstadoCita } from "@mks/shared";
import type { ComponentProps } from "react";
import type { StatusBadge } from "@/shared/components/StatusBadge";

export const NOMBRE_ESTADO_CITA: Record<EstadoCita, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  atendida: "Atendida",
  no_llego: "No llegó",
  cancelada: "Cancelada",
};

/** Como en Figma: "No llegó" resalta en negro; confirmada y cancelada con borde. */
export const TONO_ESTADO_CITA: Record<EstadoCita, ComponentProps<typeof StatusBadge>["tone"]> = {
  pendiente: "soft",
  confirmada: "outline",
  atendida: "muted",
  no_llego: "strong",
  cancelada: "outline",
};

export function nombreEnAgenda(barbero: Pick<BarberoEnAgenda, "nombre" | "esDueno">) {
  return barbero.esDueno ? `${barbero.nombre} (Dueño)` : barbero.nombre;
}
