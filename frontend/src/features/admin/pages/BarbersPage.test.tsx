import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { entrarConPin } from "@/services/auth.service";
import { obtenerBarberos } from "@/services/barberos.service";
import { BarbersPage } from "./BarbersPage";

afterEach(cleanup);

function abrir() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BarbersPage />
    </QueryClientProvider>,
  );
}

function escribir(etiqueta: string, valor: string) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

async function filaDe(nombre: string) {
  return (await screen.findByText(nombre, { selector: "td" })).closest("tr")!;
}

test("el dueño no tiene la opción de desactivarse", async () => {
  abrir();
  const carlos = await filaDe("Carlos (Dueño)");
  expect(within(carlos).queryByRole("button", { name: "Desactivar barbero" })).toBeNull();
  expect(within(await filaDe("Mateo")).getByRole("button", { name: "Desactivar barbero" })).toBeTruthy();
});

test("un barbero nuevo aparece en la lista y entra a la tablet con su PIN", async () => {
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "+ Nuevo barbero" }));
  escribir("Nombre", "Luis");
  escribir("PIN", "4321");
  fireEvent.click(screen.getByRole("button", { name: "Guardar barbero" }));

  expect(await filaDe("Luis")).toBeTruthy();
  const luis = (await obtenerBarberos()).find(({ nombre }) => nombre === "Luis")!;
  expect(await entrarConPin(luis.id, "4321")).toEqual({ ok: true });
});

test("desbloquear el PIN pide confirmarlo y deja entrar con el nuevo", async () => {
  for (let intento = 0; intento < 5; intento++) await entrarConPin("diego", "0000");
  abrir();
  fireEvent.click(within(await filaDe("Diego")).getByRole("button", { name: "Desbloquear PIN" }));

  escribir("Nuevo PIN", "5678");
  escribir("Confirmar nuevo PIN", "5679");
  expect(screen.getByRole("alert").textContent).toBe("Los PIN no coinciden.");
  expect((screen.getByRole("button", { name: "Guardar PIN" }) as HTMLButtonElement).disabled).toBe(true);

  escribir("Confirmar nuevo PIN", "5678");
  fireEvent.click(screen.getByRole("button", { name: "Guardar PIN" }));

  await waitFor(async () => expect(within(await filaDe("Diego")).getByText("PIN activo")).toBeTruthy());
  expect(await entrarConPin("diego", "5678")).toEqual({ ok: true });
});

test("desactivar lo quita de la tablet y se puede reactivar", async () => {
  abrir();
  fireEvent.click(within(await filaDe("Mateo")).getByRole("button", { name: "Desactivar barbero" }));
  expect(screen.getByText(/Tiene 3 citas pendientes/)).toBeTruthy();
  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Desactivar barbero" }));

  await waitFor(() => expect(within(screen.getByRole("table")).queryByText("Mateo")).toBeNull());
  expect((await obtenerBarberos()).some(({ id }) => id === "mateo")).toBe(false);

  fireEvent.click(screen.getByRole("button", { name: "Desactivados" }));
  fireEvent.click(within(await filaDe("Mateo")).getByRole("button", { name: "Reactivar" }));
  await waitFor(async () => expect((await obtenerBarberos()).some(({ id }) => id === "mateo")).toBe(true));
});
