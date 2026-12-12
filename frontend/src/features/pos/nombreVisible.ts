import type { Barbero } from "@mks/shared";

export function nombreVisible({ nombre, rol }: Barbero) {
  return rol === "dueno" ? `${nombre} (Dueño)` : nombre;
}
