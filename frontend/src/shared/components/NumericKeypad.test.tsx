import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { NumericKeypad } from "./NumericKeypad";

afterEach(cleanup);

test("avisa qué dígito se tocó y cuándo se borra", () => {
  const onDigit = vi.fn();
  const onDelete = vi.fn();
  render(<NumericKeypad onDigit={onDigit} onDelete={onDelete} />);

  fireEvent.click(screen.getByRole("button", { name: "7" }));
  fireEvent.click(screen.getByRole("button", { name: "0" }));
  fireEvent.click(screen.getByRole("button", { name: "Borrar" }));

  expect(onDigit.mock.calls).toEqual([["7"], ["0"]]);
  expect(onDelete).toHaveBeenCalledOnce();
});

test("bloqueado no responde", () => {
  const onDigit = vi.fn();
  render(<NumericKeypad onDigit={onDigit} onDelete={vi.fn()} disabled />);

  fireEvent.click(screen.getByRole("button", { name: "1" }));

  expect(onDigit).not.toHaveBeenCalled();
});

test("solo muestra Cancelar cuando se usa", () => {
  const { rerender } = render(<NumericKeypad onDigit={vi.fn()} onDelete={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Cancelar" })).toBeNull();

  rerender(<NumericKeypad onDigit={vi.fn()} onDelete={vi.fn()} onCancel={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Cancelar" })).toBeTruthy();
});
