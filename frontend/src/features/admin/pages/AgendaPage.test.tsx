import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { obtenerCitasDeHoy } from "@/services/citas.service";
import { AgendaPage } from "./AgendaPage";

afterEach(cleanup);




function abrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AgendaPage />
    </QueryClientProvider>,
  );
}

const dialogo = () => within(screen.getByRole("dialog"));

async function irAManana() {
  fireEvent.click(await screen.findByRole("button", { name: "Día siguiente" }));
}

test("muestra una columna por barbero con sus citas del día", async () => {
  abrir();
  const mateo = await screen.findByRole("group", { name: "Agenda de Mateo" });
  expect(within(mateo).getByRole("button", { name: /^Juan Pérez/ })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Agenda de Carlos" })).toBeTruthy();
  expect(screen.getByRole("group", { name: "Agenda de Diego" })).toBeTruthy();
});

test("cancelar una cita pide confirmación y la quita de la tablet", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: /^Luis Gómez/ }));
  fireEvent.click(dialogo().getByRole("button", { name: "Cancelar cita" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Sí, cancelar cita" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByRole("button", { name: /^Luis Gómez.*Cancelada$/ })).toBeTruthy();
  expect((await obtenerCitasDeHoy("mateo")).some(({ clienteNombre }) => clienteNombre === "Luis Gómez")).toBe(false);
});

test("No llegó no se puede marcar antes de la tolerancia", async () => {
  abrir();
  await irAManana();
  fireEvent.click(await screen.findByRole("button", { name: /^Andrea Ruiz/ }));
  const noLlego = dialogo().getByRole("button", { name: "Marcar no llegó (desde las 15:10)" }) as HTMLButtonElement;
  expect(noLlego.disabled).toBe(true);
  expect(dialogo().getByDisplayValue("9981234567")).toBeTruthy();
});

test("nueva cita: solo ofrece horas libres y aparece en la agenda", async () => {
  abrir();
  await irAManana();
  await screen.findByRole("button", { name: /^Andrea Ruiz/ });
  fireEvent.click(screen.getByRole("button", { name: "+ Nueva cita" }));

  fireEvent.change(dialogo().getByLabelText("Cliente"), { target: { value: "Pedro Ramos" } });
  const servicio = dialogo().getByLabelText("Servicio");
  await within(servicio).findByRole("option", { name: "Corte fade · 30 min" });
  fireEvent.change(servicio, { target: { value: "corte-fade" } });
  const barbero = dialogo().getByLabelText("Barbero");
  await waitFor(() => expect(within(barbero).getAllByRole("option").length).toBeGreaterThan(1));
  fireEvent.change(barbero, { target: { value: "mateo" } });

  // Andrea Ruiz tiene a Mateo de 15:00 a 15:30.
  const hora = dialogo().getByLabelText("Hora");
  const horas = within(hora).getAllByRole("option").map((opcion) => opcion.textContent);
  expect(horas).toContain("14:30");
  expect(horas).not.toContain("14:35");
  expect(horas).not.toContain("15:00");
  expect(horas).toContain("15:30");

  fireEvent.change(hora, { target: { value: "15:30" } });
  fireEvent.click(dialogo().getByRole("button", { name: "Guardar cita" }));

  expect(await screen.findByRole("button", { name: /^Pedro Ramos, Corte fade, 15:30–16:00/ })).toBeTruthy();
});

test("la vista semana lleva al día que se toca", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "Vista Semana" }));
  const dias = await screen.findAllByRole("button", { name: /^Ver el .* por barbero$/ });
  expect(dias).toHaveLength(7);

  const domingo = dias[6]!;
  fireEvent.click(domingo);
  expect(await screen.findByRole("group", { name: "Agenda de Carlos" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Vista Día" }).getAttribute("aria-pressed")).toBe("true");
});

test("el filtro deja solo al barbero elegido", async () => {
  abrir();
  await screen.findByRole("group", { name: "Agenda de Diego" });
  fireEvent.click(screen.getByRole("button", { name: "Todos los barberos" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Diego" }));

  await waitFor(() => expect(screen.queryByRole("group", { name: "Agenda de Mateo" })).toBeNull());
  expect(screen.getByRole("group", { name: "Agenda de Diego" })).toBeTruthy();
});
