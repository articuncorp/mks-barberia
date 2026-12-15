import {
  diasEntre,
  fechaEnCancun,
  METODOS_PAGO,
  rangoDePeriodo,
  type FilaReporteBarbero,
  type Periodo,
  type ReporteDueno,
} from "@mks/shared";
import { esperarRed } from "./barberos.mock";

/**
 * Hace de servidor mientras no existe la API. Se borra al conectar el backend.
 * Inventa un día de trabajo y lo repite por cada día del periodo que ya pasó (los días
 * futuros no tienen ventas). Así un rango en el futuro sirve para ver el reporte vacío.
 */
const BARBEROS: Pick<FilaReporteBarbero, "barberoId" | "nombre" | "esDueno">[] = [
  { barberoId: "carlos", nombre: "Carlos", esDueno: true },
  { barberoId: "mateo", nombre: "Mateo", esDueno: false },
  { barberoId: "diego", nombre: "Diego", esDueno: false },
];

const NUMEROS_DEL_DIA: Record<string, [servicios: number, cobrado: number, comision: number, propinas: number]> = {
  carlos: [5, 108000, 53000, 6500],
  mateo: [5, 120000, 59500, 8500],
  diego: [4, 79000, 39500, 5500],
};

/** Reparto de lo cobrado: efectivo 50%, transferencia 30%, tarjeta 20%. */
const REPARTO_METODOS = { efectivo: 0.5, transferencia: 0.3, tarjeta: 0.2 } as const;

const MAS_VENDIDOS_DEL_DIA = [
  { itemId: "corte-fade", nombre: "Corte fade", ventas: 4 },
  { itemId: "vip", nombre: "VIP", ventas: 3 },
  { itemId: "delineado-barba", nombre: "Delineado de barba", ventas: 2 },
  { itemId: "jueves-amigos", nombre: "Jueves de Amigos", ventas: 1 },
];

export async function obtenerReporteDueno(periodo: Periodo): Promise<ReporteDueno> {
  await esperarRed();
  const { desde, hasta } = rangoDePeriodo(periodo);
  const hoy = fechaEnCancun(new Date());
  const ultimoConVentas = hasta < hoy ? hasta : hoy;
  const dias = desde > ultimoConVentas ? 0 : diasEntre(desde, ultimoConVentas);

  const porBarbero = dias === 0 ? [] : BARBEROS.map((barbero) => {
    const [servicios, cobrado, comision, propinas] = NUMEROS_DEL_DIA[barbero.barberoId]!;
    return {
      ...barbero,
      servicios: servicios * dias,
      cobradoCentavos: cobrado * dias,
      comisionCentavos: comision * dias,
      propinasCentavos: propinas * dias,
    };
  });

  const sumar = (campo: "cobradoCentavos" | "comisionCentavos" | "propinasCentavos") =>
    porBarbero.reduce((total, fila) => total + fila[campo], 0);
  const cobradoCentavos = sumar("cobradoCentavos");

  // Lo que sobra por redondeo se le suma al efectivo para que la suma cuadre.
  const porMetodo = dias === 0 ? [] : METODOS_PAGO.map((metodo) => ({
    metodo,
    cobradoCentavos: Math.round(cobradoCentavos * REPARTO_METODOS[metodo]),
  }));
  const diferencia = cobradoCentavos - porMetodo.reduce((total, fila) => total + fila.cobradoCentavos, 0);
  if (porMetodo[0]) porMetodo[0].cobradoCentavos += diferencia;

  return {
    desde,
    hasta,
    cobradoCentavos,
    comisionesCentavos: sumar("comisionCentavos"),
    propinasCentavos: sumar("propinasCentavos"),
    porBarbero,
    porMetodo,
    masVendidos: dias === 0 ? [] : MAS_VENDIDOS_DEL_DIA.map((fila) => ({ ...fila, ventas: fila.ventas * dias })),
  };
}
