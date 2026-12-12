import type { Cita, EstiloCorte, ItemCatalogo, MetodoPago } from "@mks/shared";

/** La venta mientras se arma. Los montos no se guardan aquí: salen de calcularDesglose. */
export interface SaleDraft {
  id: string;
  estilo: EstiloCorte;
  itemIds: string[];
  /** Con quién se comparte Jueves de Amigos; null si hace los dos cortes. */
  companeroId: string | null;
  citaId: string | null;
  metodoPago: MetodoPago;
  propinaCentavos: number;
}

export function createDraft(cita?: Cita): SaleDraft {
  return {
    id: crypto.randomUUID(),
    estilo: cita?.estiloCorte ?? "clasico",
    itemIds: cita?.itemIds ?? [],
    companeroId: null,
    citaId: cita?.id ?? null,
    metodoPago: "efectivo",
    propinaCentavos: 0,
  };
}

/** Agrega o quita. Un corte suelto fija el estilo y reemplaza al otro corte. */
export function toggleItem(
  draft: SaleDraft,
  item: ItemCatalogo,
  catalogo: ItemCatalogo[],
): SaleDraft {
  if (draft.itemIds.includes(item.id)) {
    return {
      ...draft,
      itemIds: draft.itemIds.filter((id) => id !== item.id),
      companeroId: item.tipo === "promocion" ? null : draft.companeroId,
    };
  }
  if (!item.estiloCorte) return { ...draft, itemIds: [...draft.itemIds, item.id] };

  const cortes = catalogo.filter(({ estiloCorte }) => estiloCorte).map(({ id }) => id);
  return {
    ...draft,
    estilo: item.estiloCorte,
    itemIds: [...draft.itemIds.filter((id) => !cortes.includes(id)), item.id],
  };
}

/** Si ya hay un corte suelto en el cobro, se cambia por el del nuevo estilo. */
export function changeStyle(
  draft: SaleDraft,
  estilo: EstiloCorte,
  catalogo: ItemCatalogo[],
): SaleDraft {
  const nuevoCorte = catalogo.find(({ estiloCorte }) => estiloCorte === estilo);
  const itemIds = draft.itemIds.map((id) => {
    const esCorte = catalogo.some((item) => item.id === id && item.estiloCorte);
    return esCorte && nuevoCorte ? nuevoCorte.id : id;
  });
  return { ...draft, estilo, itemIds };
}
