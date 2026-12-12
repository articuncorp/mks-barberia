// Todo el dinero se maneja en centavos enteros: 149.50 * 100 sin errores de decimales.

const opciones = { style: "currency", currency: "MXN" } as const;
const sinCentavos = new Intl.NumberFormat("es-MX", { ...opciones, maximumFractionDigits: 0 });
const conCentavos = new Intl.NumberFormat("es-MX", opciones);

/** 114000 → "$1,140" y 7475 → "$74.75". */
export function formatoMXN(centavos: number): string {
  const formato = centavos % 100 === 0 ? sinCentavos : conCentavos;
  return formato.format(centavos / 100);
}
