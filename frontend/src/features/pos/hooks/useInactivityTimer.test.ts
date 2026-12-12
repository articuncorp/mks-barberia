import { act, cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useInactivityTimer } from "./useInactivityTimer";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const pasar = (segundos: number) => act(() => vi.advanceTimersByTime(segundos * 1000));

test("cierra una sola vez al cumplirse el tiempo", () => {
  const onTimeout = vi.fn();
  const { result } = renderHook(() => useInactivityTimer(120, onTimeout));

  pasar(100);
  expect(result.current).toBe(20);
  expect(onTimeout).not.toHaveBeenCalled();

  pasar(30);
  expect(onTimeout).toHaveBeenCalledOnce();
});

test("un toque reinicia la cuenta", () => {
  const onTimeout = vi.fn();
  const { result } = renderHook(() => useInactivityTimer(120, onTimeout));

  pasar(100);
  act(() => void fireEvent.pointerDown(window));
  expect(result.current).toBe(120);

  pasar(100);
  expect(onTimeout).not.toHaveBeenCalled();
});

test("si la tablet se durmió, el toque que la despierta cierra la sesión", () => {
  const onTimeout = vi.fn();
  renderHook(() => useInactivityTimer(120, onTimeout));

  // Pasa el tiempo sin que corran los intervalos, como con la pantalla apagada.
  vi.setSystemTime(Date.now() + 10 * 60 * 1000);
  act(() => void fireEvent.pointerDown(window));

  expect(onTimeout).toHaveBeenCalledOnce();
});
