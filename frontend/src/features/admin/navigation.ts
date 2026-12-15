import type { NombreIcono } from "@/shared/components/Assets";

export interface AdminSection {
  path: string;
  label: string;
  /** Rótulo de la ruta arriba del título: "ADMINISTRACIÓN / REPORTES". */
  area: string;
  icon: NombreIcono;
  /** Vuelve a pedir la contraseña si pasaron más de MINUTOS_ACCESO_PROTEGIDO. */
  protegido?: boolean;
}

/** Menú del panel del dueño, en el orden de Figma. */
export const ADMIN_SECTIONS: AdminSection[] = [
  { path: "reportes", label: "Reportes", area: "Reportes", icon: "reportes", protegido: true },
  { path: "barberos", label: "Barberos", area: "Personal", icon: "sesion" },
  { path: "agenda", label: "Agenda", area: "Citas", icon: "agenda" },
  { path: "catalogo", label: "Catálogo", area: "Catálogo", icon: "catalogo" },
  { path: "comisiones", label: "Comisiones", area: "Comisiones", icon: "comisiones" },
  { path: "horarios", label: "Horarios y bloqueos", area: "Disponibilidad", icon: "cuenta-regresiva" },
  {
    path: "ventas",
    label: "Ventas anuladas y por revisar",
    area: "Ventas",
    icon: "informacion",
    protegido: true,
  },
];

/** A dónde manda "Cancelar" en el acceso protegido: la primera sección sin candado. */
export const SECCION_SIN_CANDADO = "/admin/barberos";
