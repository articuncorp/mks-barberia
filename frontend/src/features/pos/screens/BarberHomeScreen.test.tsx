import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fechaEnCancun, isoEnCancun } from "@mks/shared";
import { obtenerAgendaDia } from "@/services/citas.service";
import { BarberHomeScreen } from "./BarberHomeScreen";

const hoy = fechaEnCancun(new Date());

beforeEach(() => {
  // Solo se finge la hora (los temporizadores siguen reales): hoy a las 15:20 en Cancún.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(isoEnCancun(hoy, "15:20")));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function abrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BarberHomeScreen
        barbero={{ id: "mateo", nombre: "Mateo", rol: "barbero", pinBloqueado: false }}
        secondsLeft={120}
        onNewSale={() => {}}
        onLogout={() => {}}
      />
    </QueryClientProvider>,
  );
}

test("tomar un descanso avisa de las citas encima, bloquea la agenda y se puede terminar", async () => {
  abrir();
  const tomar = await screen.findByRole("button", { name: "Tomar descanso" });
  await waitFor(() => expect((tomar as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(tomar);
  const dialogo = within(screen.getByRole("dialog"));
  fireEvent.click(dialogo.getByRole("button", { name: "30 min" }));
  // A las 15:30 Mateo tiene a Luis Gómez.
  expect(await dialogo.findByText(/Luis Gómez a las 15:30/)).toBeTruthy();
  fireEvent.click(dialogo.getByRole("button", { name: "Tomar descanso" }));

  const aviso = await screen.findByRole("region", { name: "Descanso en curso" });
  expect(within(aviso).getByText(/Estás en descanso hasta las 15:50/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Tomar descanso" })).toBeNull();
  const agenda = await obtenerAgendaDia(hoy);
  expect(agenda.bloqueos.some(({ barberoId, creadoPor }) => barberoId === "mateo" && creadoPor === "Mateo")).toBe(true);

  fireEvent.click(within(aviso).getByRole("button", { name: "Terminar descanso" }));
  await waitFor(() => expect(screen.queryByRole("region", { name: "Descanso en curso" })).toBeNull());
  expect(await screen.findByRole("button", { name: "Tomar descanso" })).toBeTruthy();
});
