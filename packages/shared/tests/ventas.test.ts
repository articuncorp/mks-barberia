import { expect, test } from "vitest";
import {
  asignarReglaAVenta,
  estaPorRevisar,
  formatoFolio,
  validarMotivoAnulacion,
  type LineaRegistrada,
  type VentaRegistrada,
} from "../src";

const marca = { en: "2026-12-16T18:00:00.000Z", por: "Carlos (Dueño)" };

function venta(lineas: LineaRegistrada[], companeroId: string | null = null): VentaRegistrada {
  const subtotal = lineas.reduce((total, { precioCentavos }) => total + precioCentavos, 0);
  return {
    id: "v1",
    folio: formatoFolio(248),
    barberoId: "diego",
    companeroId,
    citaId: null,
    creadaEn: "2026-12-15T22:40:00.000Z",
    metodoPago: "efectivo",
    propinaCentavos: 0,
    lineas,
    subtotalCentavos: subtotal,
    totalCentavos: subtotal,
    comisionCentavos: lineas.reduce((total, { comisionCentavos }) => total + comisionCentavos, 0),
    comisionCompaneroCentavos: 0,
    requiereRevision: lineas.some(({ regla }) => regla === null),
    revisada: null,
    anulada: null,
  };
}

const sinRegla = (itemId: string, tipo: LineaRegistrada["tipo"], precioCentavos: number): LineaRegistrada => ({
  itemId,
  nombre: itemId,
  tipo,
  precioCentavos,
  comisionCentavos: 0,
  comisionCompaneroCentavos: 0,
  regla: null,
});

test("el folio lleva cuatro dígitos", () => {
  expect(formatoFolio(248)).toBe("MKS-0248");
  expect(formatoFolio(12345)).toBe("MKS-12345");
});

test("asignar regla solo toca las líneas sin regla y marca la venta como revisada", () => {
  const conRegla: LineaRegistrada = {
    ...sinRegla("corte-fade", "servicio", 20000),
    comisionCentavos: 10000,
    regla: { tipo: "fijo", montoCentavos: 10000 },
  };
  const original = venta([conRegla, sinRegla("limpieza-profunda", "servicio", 12000)]);
  expect(estaPorRevisar(original)).toBe(true);

  const revisada = asignarReglaAVenta(original, { tipo: "porcentaje", porcentaje: 50 }, marca);
  expect(revisada.lineas.map(({ comisionCentavos }) => comisionCentavos)).toEqual([10000, 6000]);
  expect(revisada.comisionCentavos).toBe(16000);
  expect(revisada.revisada).toEqual(marca);
  expect(estaPorRevisar(revisada)).toBe(false);
  expect(() => asignarReglaAVenta(revisada, { tipo: "porcentaje", porcentaje: 50 }, marca)).toThrow();
});

test("Jueves de Amigos compartido reparte la comisión asignada", () => {
  const revisada = asignarReglaAVenta(
    venta([sinRegla("jueves-amigos", "promocion", 29900)], "mateo"),
    { tipo: "porcentaje", porcentaje: 50 },
    marca,
  );
  expect(revisada.comisionCentavos + revisada.comisionCompaneroCentavos).toBe(14950);
  expect(revisada.comisionCompaneroCentavos).toBe(7475);
});

test("el motivo de anulación es obligatorio", () => {
  expect(validarMotivoAnulacion("  ")).toMatch(/Escribe el motivo/);
  expect(validarMotivoAnulacion("ok")).toMatch(/mínimo/);
  expect(validarMotivoAnulacion("Se cobró dos veces")).toBeNull();
});
