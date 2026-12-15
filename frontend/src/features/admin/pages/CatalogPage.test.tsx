import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { obtenerCatalogo } from "@/services/catalogo.service";
import { CatalogPage } from "./CatalogPage";

afterEach(cleanup);

function abrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CatalogPage />
    </QueryClientProvider>,
  );
}

const dialogo = () => within(screen.getByRole("dialog"));
const escribir = (etiqueta: string, valor: string) =>
  fireEvent.change(dialogo().getByLabelText(etiqueta), { target: { value: valor } });

async function fila(nombre: string) {
  return (await screen.findByText(nombre, { selector: "td" })).closest("tr")!;
}

const enTablet = async (nombre: string) => (await obtenerCatalogo("mateo")).find((item) => item.nombre === nombre);

test("muestra servicios y paquetes con el precio de cada estilo", async () => {
  abrir();
  const clasico = await fila("Corte clásico");
  expect(within(clasico).getByText("$180")).toBeTruthy();
  expect(within(clasico).getByText("—")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Servicios (11)" })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Paquetes (10)" }));
  const jueves = await fila("Jueves de Amigos");
  expect(within(jueves).getByText("Solo jueves")).toBeTruthy();
  expect(within(jueves).getByText("Promoción")).toBeTruthy();
});

test("agregar un adicional pide su comisión y llega a la tablet", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "+ Agregar" }));
  escribir("Nombre", "Lavado de cabello");
  escribir("Precio", "60");
  escribir("Duración (minutos)", "10");
  escribir("Porcentaje (%)", "0");
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar" }));
  expect(dialogo().getByRole("alert").textContent).toMatch(/1% a 100%/);

  escribir("Porcentaje (%)", "40");
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar" }));

  expect(await fila("Lavado de cabello")).toBeTruthy();
  expect(await enTablet("Lavado de cabello")).toMatchObject({
    precioMinCentavos: 6000,
    duracionMin: 10,
    comision: { tipo: "porcentaje", porcentaje: 40 },
  });
});

test("editar un paquete no deja el precio fade abajo del clásico", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "Paquetes (10)" }));
  fireEvent.click(within(await fila("VIP")).getByRole("button", { name: "Editar" }));
  escribir("Precio Clásico", "270");
  escribir("Precio Fade", "265");
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar" }));
  expect(dialogo().getByRole("alert").textContent).toMatch(/no puede ser menor/);

  escribir("Precio Fade", "290");
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await enTablet("VIP")).toMatchObject({ precioMinCentavos: 27000, precioMaxCentavos: 29000 });
});

test("desactivar lo quita de la tablet y se reactiva desde inactivos", async () => {
  abrir();
  fireEvent.click(within(await fila("Greca básica")).getByRole("button", { name: "Desactivar" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Desactivar" }));

  await waitFor(() => expect(screen.queryByText("Greca básica", { selector: "td" })).toBeNull());
  expect(await enTablet("Greca básica")).toBeUndefined();

  fireEvent.click(screen.getByRole("button", { name: "Ver inactivos (1)" }));
  fireEvent.click(within(await fila("Greca básica")).getByRole("button", { name: "Reactivar" }));
  await waitFor(async () => expect(await enTablet("Greca básica")).toBeTruthy());
});

test("lo que incluye un paquete se marca de la lista y se ve en la tablet", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "Paquetes (10)" }));
  fireEvent.click(within(await fila("Selecto")).getByRole("button", { name: "Editar" }));

  const marcada = (nombre: string) => (dialogo().getByRole("checkbox", { name: nombre }) as HTMLInputElement).checked;
  await waitFor(() => expect(marcada("Delineado de cejas")).toBe(true));
  expect(marcada("Corte (clásico o fade al cobrar)")).toBe(true);
  expect(marcada("Afeitado")).toBe(false);

  fireEvent.click(dialogo().getByRole("checkbox", { name: "Afeitado" }));
  escribir("Otros que incluye (opcional)", "toalla fría");
  expect(dialogo().getByText("Corte, afeitado, delineado de cejas, toalla fría")).toBeTruthy();
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect((await enTablet("Selecto"))?.descripcion).toBe("Corte, afeitado, delineado de cejas, toalla fría");
});

test("un paquete sin nada marcado no se guarda", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "+ Agregar" }));
  escribir("Nombre", "Express");
  fireEvent.change(dialogo().getByLabelText("Tipo"), { target: { value: "paquete" } });
  escribir("Precio Clásico", "150");
  escribir("Precio Fade", "170");
  escribir("Duración (minutos)", "30");
  fireEvent.click(dialogo().getByRole("checkbox", { name: "Corte (clásico o fade al cobrar)" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar" }));
  expect(dialogo().getByRole("alert").textContent).toMatch(/qué incluye/);
});
