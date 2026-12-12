import { expect, test } from "vitest";
import { catalogo } from "@/services/mock/catalogo.mock";
import { changeStyle, createDraft, toggleItem } from "./saleDraft";

const item = (id: string) => catalogo.find((entry) => entry.id === id)!;

test("solo queda un corte suelto y el estilo lo sigue", () => {
  let draft = toggleItem(createDraft(), item("corte-clasico"), catalogo);
  draft = toggleItem(draft, item("afeitado"), catalogo);
  draft = toggleItem(draft, item("corte-fade"), catalogo);

  expect(draft.itemIds).toEqual(["afeitado", "corte-fade"]);
  expect(draft.estilo).toBe("fade");
});

test("cambiar el estilo cambia el corte que ya estaba", () => {
  const draft = toggleItem(createDraft(), item("corte-clasico"), catalogo);
  expect(changeStyle(draft, "fade", catalogo).itemIds).toEqual(["corte-fade"]);
});

test("quitar Jueves de Amigos olvida al compañero", () => {
  const draft = toggleItem(createDraft(), item("jueves-amigos"), catalogo);
  const compartida = { ...draft, companeroId: "diego" };
  expect(toggleItem(compartida, item("jueves-amigos"), catalogo).companeroId).toBeNull();
});
