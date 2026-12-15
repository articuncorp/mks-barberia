import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { diaDeLaSemana, fechaEnCancun, sumarDias } from "@mks/shared";
import { obtenerAgendaDia } from "@/services/citas.service";
import { obtenerHorarios } from "@/services/horarios.service";
import { SchedulesPage } from "./SchedulesPage";

afterEach(cleanup);

function abrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <SchedulesPage />
    </QueryClientProvider>,
  );
}

const hoy = fechaEnCancun(new Date());
/** La próxima fecha (desde mañana) que cae en ese día de la semana. */
function proximo(dia: number) {
  let fecha = sumarDias(hoy, 1);
  while (diaDeLaSemana(fecha) !== dia) fecha = sumarDias(fecha, 1);
  return fecha;
}
const editor = () => within(screen.getByRole("form", { name: /Turnos del/ }));
const dialogo = () => within(screen.getByRole("dialog"));
async function registrarBloqueo() {
  const boton = await screen.findByRole("button", { name: "+ Registrar descanso o ausencia" });
  await waitFor(() => expect((boton as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(boton);
}

test("calcula el horario de la sucursal con los turnos", async () => {
  abrir();
  expect(await screen.findByRole("form", { name: "Turnos del lunes" })).toBeTruthy();
  expect(editor().getByText("Horario de sucursal: 11:00 – 20:00 (inicio fijado por Carlos)")).toBeTruthy();
  expect(screen.getAllByText("11:00 – 20:00")).toHaveLength(7);
});

test("quitarle un día a un barbero lo saca de la agenda de ese día", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: /^Lunes/ }));
  fireEvent.click(editor().getByRole("switch", { name: "Diego trabaja el lunes" }));
  expect((editor().getByLabelText("Inicio de Diego") as HTMLSelectElement).disabled).toBe(true);
  fireEvent.click(editor().getByRole("button", { name: "Guardar cambios" }));

  await waitFor(() => expect(editor().getByText("Cambios guardados.")).toBeTruthy());
  const lunes = await obtenerAgendaDia(proximo(1));
  expect(lunes.barberos.find(({ id }) => id === "diego")?.turno).toBeNull();
  expect(lunes.barberos.find(({ id }) => id === "mateo")?.turno).toEqual({ inicio: "14:30", fin: "20:00" });
});

test("cerrar un día deja la sucursal sin horario y se puede copiar un día a otros", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("switch", { name: "Abrir el domingo" }));
  await waitFor(async () => expect((await obtenerAgendaDia(proximo(0))).horarioSucursal).toBeNull());

  fireEvent.click(screen.getByRole("button", { name: /^Martes/ }));
  fireEvent.change(editor().getByLabelText("Inicio de Mateo"), { target: { value: "15:00" } });
  fireEvent.click(editor().getByRole("button", { name: "Aplicar este horario a otros días" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Miércoles" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Aplicar" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), { timeout: 3000 });
  const { dias } = await obtenerHorarios();
  for (const dia of [2, 3]) {
    expect(dias.find((otro) => otro.dia === dia)?.turnos.find(({ barberoId }) => barberoId === "mateo")?.turno).toEqual({
      inicio: "15:00",
      fin: "20:00",
    });
  }
});

test("un descanso encima de una cita avisa, aparece en la lista y bloquea esas horas", async () => {
  abrir();
  await registrarBloqueo();
  const manana = sumarDias(hoy, 1);
  fireEvent.change(dialogo().getByLabelText("Barbero"), { target: { value: "mateo" } });
  fireEvent.change(dialogo().getByLabelText("Inicio · fecha y hora"), { target: { value: `${manana}T15:00` } });
  fireEvent.change(dialogo().getByLabelText("Fin · fecha y hora"), { target: { value: `${manana}T15:30` } });
  fireEvent.click(dialogo().getByRole("button", { name: "Registrar bloqueo" }));

  // Mañana a las 15:00 Mateo tiene a Andrea Ruiz: la cita se queda, pero avisa.
  expect(await dialogo().findByText(/Andrea Ruiz/)).toBeTruthy();
  fireEvent.click(dialogo().getByRole("button", { name: "Entendido" }));

  const tabla = await screen.findByRole("table", { name: "Descansos y ausencias" });
  await waitFor(() => expect(within(tabla).getAllByText("Mateo")).toHaveLength(2));
  const agenda = await obtenerAgendaDia(manana);
  expect(agenda.bloqueos.some(({ barberoId, tipo }) => barberoId === "mateo" && tipo === "descanso")).toBe(true);
});

test("no deja registrar un bloqueo sin barbero ni con el fin antes del inicio", async () => {
  abrir();
  await registrarBloqueo();
  fireEvent.click(dialogo().getByRole("button", { name: "Registrar bloqueo" }));
  expect(dialogo().getByRole("alert").textContent).toMatch(/Selecciona un barbero/);
  const manana = sumarDias(hoy, 1);
  fireEvent.change(dialogo().getByLabelText("Barbero"), { target: { value: "diego" } });
  fireEvent.change(dialogo().getByLabelText("Inicio · fecha y hora"), { target: { value: `${manana}T17:00` } });
  fireEvent.change(dialogo().getByLabelText("Fin · fecha y hora"), { target: { value: `${manana}T16:00` } });
  expect(dialogo().getByRole("alert").textContent).toMatch(/después del inicio/);
});
