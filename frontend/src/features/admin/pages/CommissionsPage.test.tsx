import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { fechaEnCancun, sumarDias } from "@mks/shared";
import { obtenerCatalogo } from "@/services/catalogo.service";
import { CommissionsPage } from "./CommissionsPage";

afterEach(cleanup);

function abrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CommissionsPage />
    </QueryClientProvider>,
  );
}

const dialogo = () => within(screen.getByRole("dialog"));
const elegir = (etiqueta: string, valor: string) =>
  fireEvent.change(dialogo().getByLabelText(etiqueta), { target: { value: valor } });

async function fila(nombre: string) {
  return (await screen.findByText(nombre, { selector: "td, td *" })).closest("tr")!;
}

const comisionEnTablet = async (barberoId: string, itemId: string) =>
  (await obtenerCatalogo(barberoId)).find(({ id }) => id === itemId)?.comision;

test("muestra las reglas generales como en Figma y el reparto del Jueves", async () => {
  abrir();
  const clasico = await fila("Corte clásico");
  expect(within(clasico).getByText("Monto fijo")).toBeTruthy();
  expect(within(clasico).getByText("$80")).toBeTruthy();
  const adicionales = await fila("Adicionales");
  expect(within(adicionales).getByText("50%")).toBeTruthy();
  expect(within(adicionales).getByText("· 9 servicios")).toBeTruthy();
  expect(await fila("Paquetes")).toBeTruthy();
  expect(screen.getByText(/\$74\.75 para cada barbero/)).toBeTruthy();
});

test("cambiar una regla general llega a la tablet y la anterior pasa al historial", async () => {
  abrir();
  fireEvent.click(within(await fila("Corte fade")).getByRole("button", { name: "Cambiar" }));
  expect((dialogo().getByLabelText("Tipo de cálculo") as HTMLSelectElement).value).toBe("fijo");
  expect((dialogo().getByLabelText("Monto (MXN)") as HTMLInputElement).value).toBe("100");
  elegir("Monto (MXN)", "110");
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar regla" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(within(await fila("Corte fade")).getByText("$110")).toBeTruthy();
  expect(await comisionEnTablet("diego", "corte-fade")).toEqual({ tipo: "fijo", montoCentavos: 11000 });

  fireEvent.click(screen.getByRole("button", { name: "Historial" }));
  const anterior = await screen.findByRole("table", { name: "Historial" });
  expect(within(anterior).getByText("Monto fijo · $100")).toBeTruthy();
});

test("una regla con fecha futura queda programada sin cambiar la de hoy", async () => {
  abrir();
  fireEvent.click(within(await fila("Corte clásico")).getByRole("button", { name: "Cambiar" }));
  elegir("Monto (MXN)", "90");
  const manana = sumarDias(fechaEnCancun(new Date()), 1);
  elegir("Vigente desde", manana);
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar regla" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const clasico = await fila("Corte clásico");
  expect(within(clasico).getByText("$80")).toBeTruthy();
  expect(within(clasico).getByText(/: \$90$/)).toBeTruthy();
  expect(await comisionEnTablet("diego", "corte-clasico")).toEqual({ tipo: "fijo", montoCentavos: 8000 });
});

test("una excepción solo cambia la comisión de ese barbero y se puede quitar", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "Excepciones por barbero" }));
  expect(await screen.findByText(/No hay excepciones/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "+ Nueva regla" }));
  await waitFor(() => expect((dialogo().getByLabelText("Para") as HTMLSelectElement).value).toBe("mateo"));
  elegir("Servicio o paquete", "delineado-barba");
  elegir("Tipo de cálculo", "fijo");
  elegir("Monto (MXN)", "65");
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar regla" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const mateo = await fila("Mateo");
  expect(within(mateo).getByText("Monto fijo · $65")).toBeTruthy();
  expect(await comisionEnTablet("mateo", "delineado-barba")).toEqual({ tipo: "fijo", montoCentavos: 6500 });
  expect(await comisionEnTablet("diego", "delineado-barba")).toEqual({ tipo: "porcentaje", porcentaje: 50 });

  fireEvent.click(within(mateo).getByRole("button", { name: "Quitar" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Quitar" }));
  expect(await screen.findByText(/No hay excepciones/)).toBeTruthy();
  expect(await comisionEnTablet("mateo", "delineado-barba")).toEqual({ tipo: "porcentaje", porcentaje: 50 });
});

test("no deja guardar un porcentaje mayor a 100 ni un monto mayor al precio", async () => {
  abrir();
  fireEvent.click(within(await fila("Adicionales")).getByRole("button", { name: "Cambiar" }));
  elegir("Porcentaje (%)", "150");
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar regla" }));
  expect(dialogo().getByRole("alert").textContent).toMatch(/0 a 100/);

  elegir("Tipo de cálculo", "fijo");
  elegir("Monto (MXN)", "15");
  // Línea en ceja cuesta $10: un fijo de $15 para todos los adicionales no cabe.
  expect(dialogo().getByRole("alert").textContent).toMatch(/no puede pasar del precio \(\$10\)/);
});
