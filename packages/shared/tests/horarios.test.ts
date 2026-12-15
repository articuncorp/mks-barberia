import { expect, test } from "vitest";
import {
  horarioSucursal,
  intervaloDeBloqueo,
  intervalosBloqueados,
  quienAbre,
  seEnciman,
  validarTurnos,
  type HorarioDia,
} from "../src";

const jueves: HorarioDia = {
  dia: 4,
  abierto: true,
  turnos: [
    { barberoId: "carlos", turno: { inicio: "10:00", fin: "14:30" } },
    { barberoId: "mateo", turno: { inicio: "14:30", fin: "20:00" } },
    { barberoId: "diego", turno: null },
  ],
};

test("el horario de la sucursal sale de los turnos", () => {
  expect(horarioSucursal(jueves)).toEqual({ inicio: "10:00", fin: "20:00" });
  expect(quienAbre(jueves)).toBe("carlos");
  expect(horarioSucursal({ ...jueves, abierto: false })).toBeNull();
  expect(horarioSucursal({ ...jueves, turnos: [{ barberoId: "diego", turno: null }] })).toBeNull();
});

test("validarTurnos", () => {
  expect(validarTurnos(jueves)).toBeNull();
  expect(validarTurnos({ ...jueves, turnos: [{ barberoId: "mateo", turno: { inicio: "15:00", fin: "14:00" } }] })).toMatch(/después/);
  expect(validarTurnos({ ...jueves, turnos: [{ barberoId: "mateo", turno: { inicio: "15:02", fin: "18:00" } }] })).toMatch(/5 minutos/);
  expect(validarTurnos({ ...jueves, turnos: [{ barberoId: "mateo", turno: null }] })).toMatch(/al menos un barbero/);
  expect(validarTurnos({ ...jueves, abierto: false, turnos: [{ barberoId: "mateo", turno: null }] })).toBeNull();
});

test("un bloqueo se recorta a cada día que toca", () => {
  const ausencia = { inicio: "2026-12-17T18:00:00-05:00", fin: "2026-12-19T12:00:00-05:00" };
  expect(intervaloDeBloqueo(ausencia, "2026-12-16")).toBeNull();
  expect(intervaloDeBloqueo(ausencia, "2026-12-17")).toEqual({ inicio: 18 * 60, fin: 24 * 60 });
  expect(intervaloDeBloqueo(ausencia, "2026-12-18")).toEqual({ inicio: 0, fin: 24 * 60 });
  expect(intervaloDeBloqueo(ausencia, "2026-12-19")).toEqual({ inicio: 0, fin: 12 * 60 });
  const bloqueos = [
    { id: "b1", barberoId: "mateo", tipo: "descanso" as const, inicio: "2026-12-17T16:00:00-05:00", fin: "2026-12-17T16:30:00-05:00", creadoPor: "Mateo" },
  ];
  expect(intervalosBloqueados(bloqueos, "mateo", "2026-12-17")).toEqual([{ inicio: 960, fin: 990 }]);
  expect(intervalosBloqueados(bloqueos, "diego", "2026-12-17")).toEqual([]);
});

test("seEnciman", () => {
  const a = { inicio: "2026-12-17T16:00:00-05:00", fin: "2026-12-17T16:30:00-05:00" };
  expect(seEnciman(a, { inicio: "2026-12-17T16:30:00-05:00", fin: "2026-12-17T17:00:00-05:00" })).toBe(false);
  expect(seEnciman(a, { inicio: "2026-12-17T16:15:00-05:00", fin: "2026-12-17T17:00:00-05:00" })).toBe(true);
});
