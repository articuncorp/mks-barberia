import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { fechaEnCancun, formatoHora, sumarDias } from "@mks/shared";
import { obtenerAgendaDia, obtenerCitasDeHoy } from "@/services/citas.service";
import { AgendaPage } from "./AgendaPage";

afterEach(cleanup);

const dialogo = () => within(screen.getByRole("dialog"));

test("mover una cita a otro día y otro barbero la quita de su lugar y conserva su duración", async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AgendaPage />
    </QueryClientProvider>,
  );
  const hoy = fechaEnCancun(new Date());
  const manana = sumarDias(hoy, 1);
  const original = (await obtenerAgendaDia(hoy)).citas.find(({ clienteNombre }) => clienteNombre === "Luis Gómez")!;
  const duracion = new Date(original.fin).getTime() - new Date(original.inicio).getTime();

  fireEvent.click(await screen.findByRole("button", { name: /^Luis Gómez/ }));
  fireEvent.click(dialogo().getByRole("button", { name: "Mover a otra hora o barbero" }));
  expect(dialogo().getByRole("heading", { name: "Mover cita" })).toBeTruthy();
  const mover = dialogo().getByRole("button", { name: "Mover cita" }) as HTMLButtonElement;

  fireEvent.change(dialogo().getByLabelText("Fecha"), { target: { value: manana } });
  const barbero = dialogo().getByLabelText("Barbero") as HTMLSelectElement;
  await waitFor(() => expect([...barbero.options].some(({ value }) => value === "diego")).toBe(true));
  fireEvent.change(barbero, { target: { value: "diego" } });
  const hora = dialogo().getByLabelText("Hora") as HTMLSelectElement;
  await waitFor(() => expect(hora.disabled).toBe(false));
  const elegida = hora.options[hora.options.length - 1]!.value;
  fireEvent.change(hora, { target: { value: elegida } });
  expect(mover.disabled).toBe(false);
  fireEvent.click(mover);

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const movida = (await obtenerAgendaDia(manana)).citas.find(({ id }) => id === original.id)!;
  expect(movida.barberoId).toBe("diego");
  expect(formatoHora(movida.inicio)).toBe(elegida);
  expect(new Date(movida.fin).getTime() - new Date(movida.inicio).getTime()).toBe(duracion);
  expect((await obtenerCitasDeHoy("mateo")).some(({ id }) => id === original.id)).toBe(false);
});

test("una cita no se puede mover a una hora ocupada", async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AgendaPage />
    </QueryClientProvider>,
  );
  fireEvent.click(await screen.findByRole("button", { name: /^Juan Pérez/ }));
  fireEvent.click(dialogo().getByRole("button", { name: "Mover a otra hora o barbero" }));
  const manana = sumarDias(fechaEnCancun(new Date()), 1);
  fireEvent.change(dialogo().getByLabelText("Fecha"), { target: { value: manana } });
  const hora = dialogo().getByLabelText("Hora") as HTMLSelectElement;
  await waitFor(() => expect(hora.options.length).toBeGreaterThan(1));
  // Mañana a las 15:00 Mateo tiene a Andrea Ruiz: esa hora no aparece.
  expect([...hora.options].some(({ value }) => value === "15:00")).toBe(false);
});
