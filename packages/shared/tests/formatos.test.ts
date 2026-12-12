import { expect, test } from "vitest";
import { fechaEnCancun, formatoHora, formatoMXN } from "../src";

test("el dinero muestra centavos solo cuando hay", () => {
  expect(formatoMXN(114000)).toBe("$1,140");
  expect(formatoMXN(7475)).toBe("$74.75");
  expect(formatoMXN(14950)).toBe("$149.50");
  expect(formatoMXN(0)).toBe("$0");
});

test("la hora y el día son los de Cancún aunque la fecha venga en UTC", () => {
  expect(formatoHora("2026-12-12T19:30:00Z")).toBe("14:30");
  expect(formatoHora("2026-12-12T05:05:00Z")).toBe("00:05");
  expect(fechaEnCancun(new Date("2026-12-13T03:00:00Z"))).toBe("2026-12-12");
});
