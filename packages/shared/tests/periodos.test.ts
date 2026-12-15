import { expect, test } from "vitest";
import { diasEntre, gananciaNegocio, nombrePeriodo, rangoDePeriodo } from "../src";

// Martes 15 de diciembre de 2026, 23:30 en Cancún (ya miércoles en UTC).
const martesNoche = new Date("2026-12-16T04:30:00Z");

test("hoy es el día de Cancún, no el de UTC", () => {
  expect(rangoDePeriodo({ tipo: "hoy" }, martesNoche)).toEqual({
    desde: "2026-12-15",
    hasta: "2026-12-15",
  });
});

test("la semana va de lunes a domingo", () => {
  expect(rangoDePeriodo({ tipo: "semana" }, martesNoche)).toEqual({
    desde: "2026-12-14",
    hasta: "2026-12-20",
  });
  // Un domingo sigue siendo de la semana que empezó el lunes anterior.
  expect(rangoDePeriodo({ tipo: "semana" }, new Date("2026-12-20T18:00:00Z")).desde).toBe(
    "2026-12-14",
  );
});

test("el mes va del 1 al último día, también en febrero", () => {
  expect(rangoDePeriodo({ tipo: "mes" }, martesNoche)).toEqual({
    desde: "2026-12-01",
    hasta: "2026-12-31",
  });
  expect(rangoDePeriodo({ tipo: "mes" }, new Date("2028-02-10T18:00:00Z")).hasta).toBe(
    "2028-02-29",
  );
});

test("el rango se lee con fechas y cuenta los dos extremos", () => {
  const rango = { tipo: "rango", desde: "2026-03-09", hasta: "2026-03-15" } as const;
  expect(nombrePeriodo(rango)).toBe("09/03/2026 – 15/03/2026");
  expect(nombrePeriodo({ tipo: "semana" })).toBe("Esta semana");
  expect(diasEntre(rango.desde, rango.hasta)).toBe(7);
});

test("la ganancia del negocio es lo cobrado menos comisiones", () => {
  expect(gananciaNegocio({ cobradoCentavos: 1845000, comisionesCentavos: 912000 })).toBe(933000);
});
