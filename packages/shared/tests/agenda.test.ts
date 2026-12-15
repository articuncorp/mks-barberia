import { describe, expect, test } from "vitest";
import {
  formatoDiaCorto,
  formatoFechaLarga,
  formatoRango,
  horariosLibres,
  isoEnCancun,
  lunesDe,
  puedeMarcarNoLlego,
  redondearDuracion,
} from "../src";

const sucursal = { inicio: "11:00", fin: "20:00" };
const tarde = { inicio: "14:30", fin: "20:00" };

describe("horariosLibres", () => {
  test("respeta el turno, la sucursal y que alcance el tiempo para terminar", () => {
    const libres = horariosLibres({ turno: tarde, sucursal, ocupado: [], duracionMin: 60 });
    expect(libres[0]).toBe("14:30");
    expect(libres.at(-1)).toBe("19:00");
    expect(libres).toHaveLength(55);
  });

  test("no se encima con lo apartado, pero puede empezar justo cuando termina otra", () => {
    const libres = horariosLibres({
      turno: tarde,
      sucursal,
      ocupado: [{ inicio: 15 * 60, fin: 15 * 60 + 30 }],
      duracionMin: 30,
    });
    expect(libres).toContain("14:30");
    expect(libres).not.toContain("14:35");
    expect(libres).not.toContain("15:15");
    expect(libres).toContain("15:30");
  });

  test("no ofrece horas pasadas y redondea a 5 minutos", () => {
    const libres = horariosLibres({ turno: tarde, sucursal, ocupado: [], duracionMin: 2, desdeMinuto: 16 * 60 + 2 });
    expect(libres[0]).toBe("16:05");
    expect(redondearDuracion(2)).toBe(5);
    expect(redondearDuracion(45)).toBe(45);
  });

  test("sin turno o con la sucursal cerrada no hay horarios", () => {
    expect(horariosLibres({ turno: null, sucursal, ocupado: [], duracionMin: 30 })).toEqual([]);
    expect(horariosLibres({ turno: tarde, sucursal: null, ocupado: [], duracionMin: 30 })).toEqual([]);
  });
});

test("No llegó solo pasados los 10 minutos y en citas activas", () => {
  const cita = { inicio: isoEnCancun("2026-12-17", "15:00"), estado: "confirmada" as const };
  expect(puedeMarcarNoLlego(cita, new Date("2026-12-17T15:09:59-05:00"))).toBe(false);
  expect(puedeMarcarNoLlego(cita, new Date("2026-12-17T15:10:00-05:00"))).toBe(true);
  expect(puedeMarcarNoLlego({ ...cita, estado: "cancelada" }, new Date("2026-12-17T16:00:00-05:00"))).toBe(false);
});

test("fechas de la agenda", () => {
  expect(formatoFechaLarga("2026-12-17")).toBe("Jueves 17 de diciembre");
  expect(formatoDiaCorto("2026-12-17")).toBe("Jue 17");
  expect(lunesDe("2026-12-20")).toBe("2026-12-14");
  expect(lunesDe("2026-12-14")).toBe("2026-12-14");
  expect(formatoRango("2026-12-14", "2026-12-20")).toBe("14–20 de diciembre de 2026");
  expect(formatoRango("2026-12-28", "2027-01-03")).toBe("28 de diciembre de 2026 – 3 de enero de 2027");
  expect(formatoRango("2026-11-30", "2026-12-06")).toBe("30 de noviembre – 6 de diciembre de 2026");
});
