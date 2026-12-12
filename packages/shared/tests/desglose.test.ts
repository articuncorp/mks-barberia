import { expect, test } from "vitest";
import { calcularDesglose, type ItemCatalogo } from "../src";

const base = { duracionMin: 30, disponibleHoy: true };
const mitad = { tipo: "porcentaje", porcentaje: 50 } as const;

const corteFade: ItemCatalogo = {
  ...base,
  id: "corte-fade",
  tipo: "servicio",
  nombre: "Corte fade",
  precioMinCentavos: 20000,
  precioMaxCentavos: 20000,
  comision: { tipo: "fijo", montoCentavos: 10000 },
};
const barba: ItemCatalogo = {
  ...base,
  id: "barba",
  tipo: "servicio",
  nombre: "Delineado de barba",
  precioMinCentavos: 12000,
  precioMaxCentavos: 12000,
  comision: mitad,
};
const vip: ItemCatalogo = {
  ...base,
  id: "vip",
  tipo: "paquete",
  nombre: "VIP",
  precioMinCentavos: 26000,
  precioMaxCentavos: 28000,
  comision: mitad,
};
const jueves: ItemCatalogo = {
  ...base,
  id: "jueves",
  tipo: "promocion",
  nombre: "Jueves de Amigos",
  precioMinCentavos: 29900,
  precioMaxCentavos: 29900,
  comision: mitad,
};

const venta = { estilo: "clasico", propinaCentavos: 0, compartida: false } as const;

test("el ejemplo de Figma: VIP fade + barba + $40 de propina", () => {
  const desglose = calcularDesglose({
    ...venta,
    items: [barba, vip],
    estilo: "fade",
    propinaCentavos: 4000,
  });
  expect(desglose.subtotalCentavos).toBe(40000);
  expect(desglose.totalCentavos).toBe(44000);
  expect(desglose.comisionCentavos).toBe(20000);
});

test("el paquete cuesta menos con corte clásico", () => {
  expect(calcularDesglose({ ...venta, items: [vip] }).subtotalCentavos).toBe(26000);
});

test("el corte paga monto fijo y los adicionales porcentaje", () => {
  const desglose = calcularDesglose({ ...venta, items: [corteFade, barba], estilo: "fade" });
  expect(desglose.comisionCentavos).toBe(10000 + 6000);
});

test("Jueves de Amigos: $149.50 si hace los dos cortes, $74.75 cada uno si comparte", () => {
  const solo = calcularDesglose({ ...venta, items: [jueves] });
  expect([solo.comisionCentavos, solo.comisionCompaneroCentavos]).toEqual([14950, 0]);

  const compartida = calcularDesglose({ ...venta, items: [jueves], compartida: true });
  expect([compartida.comisionCentavos, compartida.comisionCompaneroCentavos]).toEqual([7475, 7475]);
});

test("al compartir, lo que no es la promoción sigue siendo de quien cobra", () => {
  const desglose = calcularDesglose({ ...venta, items: [jueves, barba], compartida: true });
  expect(desglose.comisionCentavos).toBe(7475 + 6000);
  expect(desglose.comisionCompaneroCentavos).toBe(7475);
});
