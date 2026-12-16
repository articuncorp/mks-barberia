import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { isoEnCancun } from "@mks/shared";
import { obtenerReporteDueno } from "@/services/reportes.service";
import { obtenerVentas } from "@/services/ventas.service";
import { SalesReviewPage } from "./SalesReviewPage";

// La contraseña del dueño se prueba en AdminPanel.test; aquí se entra directo.
vi.mock("@/app/config", () => ({ SIN_ACCESO_PROTEGIDO: true }));

beforeEach(() => {
  // Jueves 17 de diciembre al mediodía: las ventas de ejemplo caen del lunes 14 al miércoles 16.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(isoEnCancun("2026-12-17", "12:00")));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function abrir() {
  render(
    <MemoryRouter>
      <QueryClientProvider client={new QueryClient()}>
        <SalesReviewPage />
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

const dialogo = () => within(screen.getByRole("dialog"));
const fila = (tabla: HTMLElement, folio: string) => within(tabla).getByText(folio).closest("tr") as HTMLElement;

test("asignar una regla a una venta en $0 calcula su comisión y la saca de por revisar", async () => {
  abrir();
  const tabla = await screen.findByRole("table", { name: "Ventas por revisar" });
  expect(within(tabla).getByText("MKS-0248")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Por revisar (2)" })).toBeTruthy();

  fireEvent.click(within(fila(tabla, "MKS-0246")).getByRole("button", { name: "Revisar y asignar regla" }));
  const regla = dialogo().getByLabelText("Regla de comisión") as HTMLSelectElement;
  await waitFor(() => expect(regla.disabled).toBe(false));
  const mitad = [...regla.options].find(({ text }) => text.startsWith("Porcentaje · 50%"));
  fireEvent.change(regla, { target: { value: mitad?.value } });
  expect(dialogo().getByRole("status").textContent).toBe("Comisión de la venta: $60");
  fireEvent.click(dialogo().getByRole("button", { name: "Asignar regla" }));

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(within(screen.getByRole("table", { name: "Ventas por revisar" })).queryByText("MKS-0246")).toBeNull());
  const venta = (await obtenerVentas("2026-12-14", "2026-12-17")).find(({ folio }) => folio === "MKS-0246");
  expect(venta?.comisionCentavos).toBe(6000);
  expect(venta?.revisada?.por).toBe("Carlos (Dueño)");
});

test("anular pide motivo, deja la venta en la lista y la saca del reporte", async () => {
  const antes = await obtenerReporteDueno({ tipo: "semana" });
  abrir();
  fireEvent.click(await screen.findByRole("button", { name: "Todas las ventas" }));
  const tabla = await screen.findByRole("table", { name: "Ventas del periodo" });
  fireEvent.click(within(fila(tabla, "MKS-0249")).getByRole("button", { name: "Anular" }));

  const confirmar = dialogo().getByRole("button", { name: "Confirmar anulación" }) as HTMLButtonElement;
  expect(confirmar.disabled).toBe(true);
  fireEvent.change(dialogo().getByLabelText("Motivo de anulación *"), { target: { value: "El cliente pidió su dinero" } });
  expect(confirmar.disabled).toBe(false);
  fireEvent.click(confirmar);

  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(within(fila(screen.getByRole("table", { name: "Ventas del periodo" }), "MKS-0249")).getByText("Anulada")).toBeTruthy());

  const despues = await obtenerReporteDueno({ tipo: "semana" });
  expect(antes.cobradoCentavos - despues.cobradoCentavos).toBe(22000);

  fireEvent.click(screen.getByRole("button", { name: "Ventas anuladas" }));
  const anuladas = await screen.findByRole("table", { name: "Ventas anuladas" });
  expect(within(anuladas).getByText("El cliente pidió su dinero")).toBeTruthy();
  expect(within(anuladas).getByText("Se registró dos veces")).toBeTruthy();
});

test("desde revisar se puede anular la venta", async () => {
  abrir();
  const tabla = await screen.findByRole("table", { name: "Ventas por revisar" });
  fireEvent.click(within(fila(tabla, "MKS-0248")).getByRole("button", { name: "Revisar y asignar regla" }));
  fireEvent.click(dialogo().getByRole("button", { name: "Anular venta" }));
  expect(dialogo().getByRole("heading", { name: "Anular venta" })).toBeTruthy();
  fireEvent.change(dialogo().getByLabelText("Motivo de anulación *"), { target: { value: "Era una prueba" } });
  fireEvent.click(dialogo().getByRole("button", { name: "Confirmar anulación" }));
  await waitFor(() => expect(screen.queryByRole("table", { name: "Ventas por revisar" })).toBeNull());
  expect(screen.getByText("No hay ventas por revisar. Todas tienen su comisión.")).toBeTruthy();
});
