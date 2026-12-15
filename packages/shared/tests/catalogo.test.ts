import { describe, expect, test } from "vitest";
import { claseDe, descripcionPaquete, nombreDias, validarItemCatalogo, type ItemCatalogoFormulario } from "../src";

const adicional: ItemCatalogoFormulario = {
  clase: "adicional",
  nombre: "Afeitado",
  precioMinCentavos: 10000,
  precioMaxCentavos: 10000,
  duracionMin: 15,
  diasValidos: null,
};

describe("validarItemCatalogo", () => {
  test("acepta un adicional completo", () => {
    expect(validarItemCatalogo(adicional)).toBeNull();
  });

  test("solo los paquetes cambian de precio con el fade, y nunca hacia abajo", () => {
    expect(validarItemCatalogo({ ...adicional, precioMaxCentavos: 12000 })).toMatch(/Solo los paquetes/);
    const paquete = { ...adicional, clase: "paquete" as const, incluyeCorte: true, precioMinCentavos: 26000, precioMaxCentavos: 28000 };
    expect(validarItemCatalogo(paquete)).toBeNull();
    expect(validarItemCatalogo({ ...paquete, precioMaxCentavos: 25000 })).toMatch(/no puede ser menor/);
  });

  test("pide estilo en cortes, precio, duración y al menos un día", () => {
    expect(validarItemCatalogo({ ...adicional, clase: "corte" })).toMatch(/clásico o fade/);
    expect(validarItemCatalogo({ ...adicional, nombre: "  " })).toMatch(/nombre/);
    expect(validarItemCatalogo({ ...adicional, precioMinCentavos: 0, precioMaxCentavos: 0 })).toMatch(/mayor a \$0/);
    expect(validarItemCatalogo({ ...adicional, duracionMin: 0 })).toMatch(/duración/);
    expect(validarItemCatalogo({ ...adicional, diasValidos: [] })).toMatch(/al menos un día/);
  });
});

test("nombreDias y claseDe", () => {
  expect(nombreDias(null)).toBe("Todos los días");
  expect(nombreDias([4])).toBe("Solo jueves");
  expect(nombreDias([1, 2, 3, 4, 5, 6])).toBe("Lun a Sáb");
  expect(nombreDias([5, 1, 3])).toBe("Lun, Mié, Vie");
  expect(nombreDias([6, 0])).toBe("Sáb, Dom");
  expect(claseDe({ tipo: "servicio", estiloCorte: "fade" })).toBe("corte");
  expect(claseDe({ tipo: "servicio" })).toBe("adicional");
  expect(claseDe({ tipo: "paquete" })).toBe("paquete");
});

test("pesosACentavos y centavosAPesos", async () => {
  const { pesosACentavos, centavosAPesos } = await import("../src");
  expect(pesosACentavos("180")).toBe(18000);
  expect(pesosACentavos("$1,140.5")).toBe(114050);
  expect(pesosACentavos("149.50")).toBe(14950);
  expect(pesosACentavos("12.345")).toBeNull();
  expect(pesosACentavos("")).toBeNull();
  expect(pesosACentavos("abc")).toBeNull();
  expect(centavosAPesos(18000)).toBe("180");
  expect(centavosAPesos(14950)).toBe("149.50");
});

test("un paquete debe incluir algo y su descripción se arma sola", () => {
  const paquete = { ...adicional, clase: "paquete" as const };
  expect(validarItemCatalogo(paquete)).toMatch(/qué incluye/);
  expect(validarItemCatalogo({ ...paquete, otrosIncluidos: "toalla fría" })).toBeNull();
  expect(descripcionPaquete(true, ["Delineado de cejas", "Depilación de nariz"], " pigmentación en corte, toalla fría ,")).toBe(
    "Corte, delineado de cejas, depilación de nariz, pigmentación en corte, toalla fría",
  );
  expect(descripcionPaquete(false, ["Afeitado"])).toBe("Afeitado");
});
