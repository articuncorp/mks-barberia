import type { EstiloCorte, ItemCatalogo } from "../types/catalogo";
import type { ReglaComision } from "../types/comision";
import type { Desglose, LineaVenta } from "../types/venta";

// Reglas de dinero de una venta. El frontend las usa para mostrar el total mientras se arma
// el cobro; el backend, para decidir lo que se guarda.

export function precioSegunEstilo(item: ItemCatalogo, estilo: EstiloCorte): number {
  return estilo === "fade" ? item.precioMaxCentavos : item.precioMinCentavos;
}

export function calcularComision(regla: ReglaComision, precioCentavos: number): number {
  return regla.tipo === "fijo"
    ? regla.montoCentavos
    : Math.round((precioCentavos * regla.porcentaje) / 100);
}

interface DatosDesglose {
  items: ItemCatalogo[];
  estilo: EstiloCorte;
  propinaCentavos: number;
  /** Solo reparte la promoción; lo demás es del barbero que cobra. */
  compartida: boolean;
}

/** La propina se suma al total, pero nunca a la comisión. */
export function calcularDesglose({
  items,
  estilo,
  propinaCentavos,
  compartida,
}: DatosDesglose): Desglose {
  const lineas = items.map((item): LineaVenta => {
    const precioCentavos = precioSegunEstilo(item, estilo);
    const comision = calcularComision(item.comision, precioCentavos);
    const comisionCompaneroCentavos =
      compartida && item.tipo === "promocion" ? Math.floor(comision / 2) : 0;
    return {
      item,
      precioCentavos,
      comisionCentavos: comision - comisionCompaneroCentavos,
      comisionCompaneroCentavos,
    };
  });

  const sumar = (monto: (linea: LineaVenta) => number) =>
    lineas.reduce((total, linea) => total + monto(linea), 0);
  const subtotalCentavos = sumar((linea) => linea.precioCentavos);

  return {
    lineas,
    subtotalCentavos,
    propinaCentavos,
    totalCentavos: subtotalCentavos + propinaCentavos,
    comisionCentavos: sumar((linea) => linea.comisionCentavos),
    comisionCompaneroCentavos: sumar((linea) => linea.comisionCompaneroCentavos),
  };
}
