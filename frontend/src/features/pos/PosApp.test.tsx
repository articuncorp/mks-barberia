import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, test } from "vitest";
import { PosApp } from "./PosApp";

afterEach(cleanup);

function abrirTerminal() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <PosApp />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function elegir(nombre: RegExp) {
  fireEvent.click(await screen.findByRole("button", { name: nombre }));
}

function escribirPin(pin: string) {
  for (const digito of pin) fireEvent.click(screen.getByRole("button", { name: digito }));
  fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
}

test("con el PIN correcto entra y puede cerrar sesión", async () => {
  abrirTerminal();
  await elegir(/Mateo/);
  escribirPin("1234");

  expect(await screen.findByText("Hola, Mateo")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
  expect(screen.getByText("¿Quién va a atender?")).toBeTruthy();
});

test("no deja ingresar con el PIN incompleto", async () => {
  abrirTerminal();
  await elegir(/Mateo/);
  fireEvent.click(screen.getByRole("button", { name: "1" }));

  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Ingresar" }).disabled).toBe(true);
});

test("bloquea tras 5 fallos y la lista lo muestra", async () => {
  abrirTerminal();
  await elegir(/Diego/);
  for (let intento = 1; intento <= 4; intento++) {
    escribirPin("0000");
    await screen.findByText(`PIN incorrecto. Intento ${intento} de 5.`);
  }
  escribirPin("0000");
  await screen.findByText("ACCESO BLOQUEADO");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "1" }).disabled).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "Cambiar de barbero" }));
  expect(await screen.findByRole("button", { name: /PIN bloqueado.*Diego/ })).toBeTruthy();
});
