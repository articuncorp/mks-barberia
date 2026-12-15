// Todo el dinero se maneja en centavos enteros: 149.50 * 100 sin errores de decimales.

const opciones = { style: "currency", currency: "MXN" } as const;
const sinCentavos = new Intl.NumberFormat("es-MX", { ...opciones, maximumFractionDigits: 0 });
const conCentavos = new Intl.NumberFormat("es-MX", opciones);

/** 114000 → "$1,140" y 7475 → "$74.75". */
export function formatoMXN(centavos: number): string {
  const formato = centavos % 100 === 0 ? sinCentavos : conCentavos;
  return formato.format(centavos / 100);
}

/** Lo que escribe el dueño en un campo de precio: "180", "149.5", "$1,140.00" → centavos. Nulo si no es un monto. */
export function pesosACentavos(texto: string): number | null {
  const limpio = texto.replace(/[$,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  return Math.round(Number(limpio) * 100);
}

/** 18000 → "180"; 14950 → "149.50". Para llenar un campo editable. */
export function centavosAPesos(centavos: number): string {
  return centavos % 100 === 0 ? String(centavos / 100) : (centavos / 100).toFixed(2);
}
