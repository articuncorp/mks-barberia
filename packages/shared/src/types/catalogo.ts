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

/** Cómo lo agrupa el dueño. Un corte es un servicio con estilo; un adicional, uno sin estilo. */
export type ClaseItem = "corte" | "adicional" | "paquete" | "promocion";

export function claseDe(item: Pick<ItemCatalogo, "tipo" | "estiloCorte">): ClaseItem {
  if (item.tipo === "servicio") return item.estiloCorte ? "corte" : "adicional";
  return item.tipo;
}

/** 0 = domingo … 6 = sábado. */
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Lo que ve y edita el dueño en Catálogo. */
export interface ItemCatalogoAdmin {
  id: string;
  tipo: TipoItem;
  nombre: string;
  nombreEnVenta?: string;
  descripcion?: string;
  duracionMin: number;
  precioMinCentavos: number;
  precioMaxCentavos: number;
  estiloCorte?: EstiloCorte;
  /** Solo paquetes: si trae corte (el estilo se elige al cobrar). */
  incluyeCorte?: boolean;
  /** Solo paquetes: ids de los adicionales del catálogo que trae (paquete_servicios en la BD). */
  serviciosIncluidos?: string[];
  /** Solo paquetes: lo que no se vende suelto, como pigmentación o toalla fría. */
  otrosIncluidos?: string;
  activo: boolean;
  /** Nulo = todos los días que abre la sucursal. Jueves de Amigos = [4]. */
  diasValidos: DiaSemana[] | null;
}

export interface ItemCatalogoFormulario {
  /** Al editar no cambia: cambiar de clase rompería el historial y las comisiones. */
  clase: ClaseItem;
  nombre: string;
  /** Solo en cortes. */
  estiloCorte?: EstiloCorte;
  precioMinCentavos: number;
  precioMaxCentavos: number;
  duracionMin: number;
  /** Solo promociones: texto libre. En paquetes se arma con lo que incluye. */
  descripcion?: string;
  /** Solo paquetes: si trae corte (el estilo se elige al cobrar). */
  incluyeCorte?: boolean;
  /** Solo paquetes: ids de los adicionales del catálogo que trae (paquete_servicios en la BD). */
  serviciosIncluidos?: string[];
  /** Solo paquetes: lo que no se vende suelto, como pigmentación o toalla fría. */
  otrosIncluidos?: string;
  diasValidos: DiaSemana[] | null;
}

export const DURACION_MAXIMA_MIN = 240;

/**
 * Reglas del formulario de catálogo, las mismas para el panel y para la API.
 * Devuelve el primer problema o nulo si está bien.
 */
export function validarItemCatalogo(item: ItemCatalogoFormulario): string | null {
  if (!item.nombre.trim()) return "Falta el nombre.";
  if (item.clase === "corte" && !item.estiloCorte) return "Elige si el corte es clásico o fade.";
  if (!Number.isInteger(item.precioMinCentavos) || item.precioMinCentavos <= 0) return "El precio debe ser mayor a $0.";
  if (item.precioMaxCentavos < item.precioMinCentavos) return "El precio con fade no puede ser menor al clásico.";
  if (item.clase !== "paquete" && item.precioMaxCentavos !== item.precioMinCentavos) {
    return "Solo los paquetes tienen precio distinto para clásico y fade.";
  }
  if (!Number.isInteger(item.duracionMin) || item.duracionMin < 1 || item.duracionMin > DURACION_MAXIMA_MIN) {
    return `La duración debe ser de 1 a ${DURACION_MAXIMA_MIN} minutos.`;
  }
  if (
    item.clase === "paquete" &&
    !item.incluyeCorte &&
    !item.serviciosIncluidos?.length &&
    !item.otrosIncluidos?.trim()
  ) {
    return "Marca qué incluye el paquete.";
  }
  if (item.diasValidos && item.diasValidos.length === 0) return "Elige al menos un día.";
  return null;
}

const NOMBRES_DIA = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"] as const;
const ORDEN_SEMANA: DiaSemana[] = [1, 2, 3, 4, 5, 6, 0];

/** null → "Todos los días"; [4] → "Solo jueves"; [1..6] → "Lun a Sáb"; otros → "Lun, Mié, Vie". */
export function nombreDias(dias: DiaSemana[] | null): string {
  if (!dias || dias.length === 7) return "Todos los días";
  if (dias.length === 1 && dias[0] === 4) return "Solo jueves";
  const ordenados = ORDEN_SEMANA.filter((dia) => dias.includes(dia));
  const posiciones = ordenados.map((dia) => ORDEN_SEMANA.indexOf(dia));
  const seguidos = posiciones.every((pos, i) => i === 0 || pos === posiciones[i - 1]! + 1);
  if (seguidos && ordenados.length >= 3) return `${NOMBRES_DIA[ordenados[0]!]} a ${NOMBRES_DIA[ordenados.at(-1)!]}`;
  return ordenados.map((dia) => NOMBRES_DIA[dia]).join(", ");
}

export { NOMBRES_DIA, ORDEN_SEMANA };

/**
 * Lo que se lee en la tablet bajo el nombre del paquete:
 * (true, ["Delineado de cejas"], "toalla fría") → "Corte, delineado de cejas, toalla fría".
 */
export function descripcionPaquete(incluyeCorte: boolean, nombresServicios: string[], otros = ""): string {
  const partes = [
    ...(incluyeCorte ? ["corte"] : []),
    ...nombresServicios.map((nombre) => nombre.toLowerCase()),
    ...otros
      .split(",")
      .map((otro) => otro.trim())
      .filter(Boolean),
  ];
  const texto = partes.join(", ");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
