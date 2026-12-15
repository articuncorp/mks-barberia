import { describe, expect, test } from "vitest";
import {
  agregarRegla,
  nombreRegla,
  reglaProgramada,
  reglaVigente,
  terminarExcepcion,
  validarRegla,
  type ReglaVigencia,
} from "../src";

const fijo = (pesos: number) => ({ tipo: "fijo" as const, montoCentavos: pesos * 100 });
const pct = (porcentaje: number) => ({ tipo: "porcentaje" as const, porcentaje });

const base: ReglaVigencia[] = [
  { id: "g1", itemId: "corte-fade", barberoId: null, regla: fijo(100), desde: "2026-12-01", hasta: null, creadaPor: "Carlos" },
  { id: "e1", itemId: "corte-fade", barberoId: "mateo", regla: fijo(110), desde: "2026-12-10", hasta: null, creadaPor: "Carlos" },
];

describe("reglaVigente", () => {
  test("primero la excepción del barbero, luego la general", () => {
    expect(reglaVigente(base, "corte-fade", "mateo", "2026-12-15")?.id).toBe("e1");
    expect(reglaVigente(base, "corte-fade", "diego", "2026-12-15")?.id).toBe("g1");
    expect(reglaVigente(base, "corte-fade", "mateo", "2026-12-05")?.id).toBe("g1");
    expect(reglaVigente(base, "afeitado", "mateo", "2026-12-15")).toBeNull();
  });
});

describe("agregarRegla", () => {
  test("cierra la anterior el día antes y no toca el pasado", () => {
    const reglas = agregarRegla(base, { id: "g2", itemId: "corte-fade", barberoId: null, regla: fijo(120), desde: "2027-01-01", creadaPor: "Carlos" });
    expect(reglas.find((r) => r.id === "g1")?.hasta).toBe("2026-12-31");
    expect(reglaVigente(reglas, "corte-fade", "diego", "2026-12-31")?.id).toBe("g1");
    expect(reglaVigente(reglas, "corte-fade", "diego", "2027-01-01")?.id).toBe("g2");
    // La excepción de Mateo sigue ganando.
    expect(reglaVigente(reglas, "corte-fade", "mateo", "2027-01-01")?.id).toBe("e1");
    expect(reglaProgramada(reglas, "corte-fade", null, "2026-12-15")?.id).toBe("g2");
  });

  test("reemplaza lo programado desde ese día o después", () => {
    const programada = agregarRegla(base, { id: "g2", itemId: "corte-fade", barberoId: null, regla: fijo(120), desde: "2027-01-01", creadaPor: "Carlos" });
    const reglas = agregarRegla(programada, { id: "g3", itemId: "corte-fade", barberoId: null, regla: fijo(115), desde: "2026-12-20", creadaPor: "Carlos" });
    expect(reglas.some((r) => r.id === "g2")).toBe(false);
    expect(reglas.find((r) => r.id === "g1")?.hasta).toBe("2026-12-19");
    expect(reglas.filter((r) => r.itemId === "corte-fade" && r.barberoId === null && r.hasta === null)).toHaveLength(1);
  });
});

test("terminar una excepción regresa al barbero a la general desde hoy", () => {
  const reglas = terminarExcepcion(base, "corte-fade", "mateo", "2026-12-15");
  expect(reglas.find((r) => r.id === "e1")?.hasta).toBe("2026-12-14");
  expect(reglaVigente(reglas, "corte-fade", "mateo", "2026-12-15")?.id).toBe("g1");
  // Si empezaba hoy, se quita.
  const deHoy = terminarExcepcion(base, "corte-fade", "mateo", "2026-12-10");
  expect(deHoy.some((r) => r.id === "e1")).toBe(false);
});

test("validarRegla y nombreRegla", () => {
  expect(validarRegla(pct(50), 20000)).toBeNull();
  expect(validarRegla(pct(0), 20000)).toBeNull();
  expect(validarRegla(pct(101), 20000)).toMatch(/0 a 100/);
  expect(validarRegla(pct(12.5), 20000)).toMatch(/entero/);
  expect(validarRegla(fijo(200), 20000)).toBeNull();
  expect(validarRegla(fijo(201), 20000)).toMatch(/no puede pasar/);
  expect(nombreRegla(fijo(80))).toBe("Monto fijo · $80");
  expect(nombreRegla(pct(50))).toBe("Porcentaje · 50%");
});
