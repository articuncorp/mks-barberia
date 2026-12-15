import { MINUTOS_ACCESO_PROTEGIDO } from "@mks/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
import { routes } from "@/app/router";

// <dialog> de jsdom no trae showModal ni close.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.useRealTimers();
});

function abrir(ruta: string) {
  const router = createMemoryRouter(routes, { initialEntries: [ruta] });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

function escribir(etiqueta: string, valor: string) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

/** El menú existe dos veces (lateral y el de celular); jsdom no aplica el CSS que oculta uno. */
function irA(seccion: RegExp) {
  fireEvent.click(screen.getAllByRole("link", { name: seccion })[0]!);
}

async function iniciarSesion(contrasena = "prueba-dueno") {
  escribir("Usuario", "carlos");
  escribir("Contraseña", contrasena);
  fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
}

test("sin sesión manda al login y, al entrar, muestra los reportes sin volver a pedir la contraseña", async () => {
  abrir("/admin");
  expect(await screen.findByText("Inicio de sesión del dueño")).toBeTruthy();

  await iniciarSesion();

  expect(await screen.findByText("Reportes y dinero")).toBeTruthy();
  expect(await screen.findByText("Ganancia del negocio")).toBeTruthy();
  expect(screen.queryByText("Acceso protegido")).toBeNull();
});

test("con la contraseña equivocada avisa cuántos intentos quedan", async () => {
  abrir("/admin/login");
  await screen.findByText("Inicio de sesión del dueño");
  await iniciarSesion("otra");

  expect((await screen.findByRole("alert")).textContent).toContain("Te quedan 4 intentos");

  // El intento bueno reinicia el contador para las demás pruebas.
  await iniciarSesion();
  expect(await screen.findByText("Reportes y dinero")).toBeTruthy();
});

test("pasado el tiempo, los reportes vuelven a pedir la contraseña y Cancelar saca de ahí", async () => {
  const router = abrir("/admin/login");
  await screen.findByText("Inicio de sesión del dueño");
  await iniciarSesion();
  await screen.findByText("Reportes y dinero");

  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(Date.now() + (MINUTOS_ACCESO_PROTEGIDO + 1) * 60_000);
  irA(/Agenda/);
  await screen.findByRole("heading", { name: "Agenda" });
  irA(/Reportes/);

  expect(await screen.findByText("Acceso protegido")).toBeTruthy();
  expect(screen.queryByText("Reportes y dinero")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  await screen.findByRole("heading", { name: "Barberos" });
  expect(router.state.location.pathname).toBe("/admin/barberos");
});
