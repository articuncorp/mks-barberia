import {
  diaEnCancun,
  formatoMXN,
  type Barbero,
  type Desglose,
  type ItemCatalogo,
  type TipoItem,
} from "@mks/shared";
import { useState } from "react";
import { Button } from "@/shared/components/Button";
import { ChoiceButton } from "@/shared/components/ChoiceButton";
import { Modal } from "@/shared/components/Modal";
import { Skeleton } from "@/shared/components/Skeleton";
import { TopBar } from "@/shared/components/TopBar";
import { CartPanel } from "../components/CartPanel";
import { CatalogItemCard } from "../components/CatalogItemCard";
import { JuevesSplitModal } from "../components/JuevesSplitModal";
import { useBarberHome } from "../hooks/useBarberHome";
import { useBarberos } from "../hooks/useBarberos";
import { useCatalogo } from "../hooks/useCatalogo";
import { NOMBRE_ESTILO } from "../nombres";
import { changeStyle, toggleItem, type SaleDraft } from "../saleDraft";

type Tab = "servicios" | "paquetes" | "jueves";

const TABS: Array<{ id: Tab; label: string; tipos: TipoItem[] }> = [
  { id: "servicios", label: "Servicios", tipos: ["servicio"] },
  { id: "paquetes", label: "Paquetes", tipos: ["paquete", "promocion"] },
  { id: "jueves", label: "Jueves de Amigos", tipos: ["promocion"] },
];

interface RegisterSaleScreenProps {
  barbero: Barbero;
  draft: SaleDraft;
  desglose: Desglose;
  secondsLeft: number;
  onDraftChange: (draft: SaleDraft) => void;
  onReview: () => void;
  onBack: () => void;
}

export function RegisterSaleScreen({
  barbero,
  draft,
  desglose,
  secondsLeft,
  onDraftChange,
  onReview,
  onBack,
}: RegisterSaleScreenProps) {
  const catalogo = useCatalogo(barbero.id);
  const inicio = useBarberHome(barbero.id);
  const barberos = useBarberos();
  const [chosenTab, setChosenTab] = useState<Tab | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSplitOpen, setIsSplitOpen] = useState(false);

  const items = catalogo.data ?? [];
  const companeros = (barberos.data ?? []).filter(({ id }) => id !== barbero.id);
  const itemCount = desglose.lineas.length;
  // Al cobrar una cita de puros servicios abre en esa pestaña, para verlos marcados.
  const onlyServices =
    itemCount > 0 && desglose.lineas.every(({ item }) => item.tipo === "servicio");
  const activeTab = chosenTab ?? (onlyServices ? "servicios" : "paquetes");
  const visibleTypes = TABS.find(({ id }) => id === activeTab)?.tipos ?? [];

  const toggle = (item: ItemCatalogo) => {
    const isAdding = !draft.itemIds.includes(item.id);
    setChosenTab(activeTab);
    onDraftChange(toggleItem(draft, item, items));
    if (isAdding && item.tipo === "promocion") setIsSplitOpen(true);
  };

  const cart = (
    <CartPanel
      draft={draft}
      desglose={desglose}
      citas={inicio.data?.citas ?? []}
      companero={companeros.find(({ id }) => id === draft.companeroId)}
      onChange={(changes) => onDraftChange({ ...draft, ...changes })}
      onRemove={toggle}
      onEditSplit={() => setIsSplitOpen(true)}
      onReview={onReview}
    />
  );

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <TopBar
        barberName={barbero.nombre}
        inactivitySecondsLeft={secondsLeft}
        actionLabel="Volver a tu inicio"
        onAction={onBack}
      />

      <main className="mks-screen-transition mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-4 px-4 pt-4 pb-28 md:grid-cols-[minmax(0,1fr)_minmax(320px,35%)] md:px-6 md:py-5">
        <section aria-label="Catálogo" className="flex min-w-0 flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2.5">
            <h1 className="text-[26px] leading-tight font-bold md:text-[32px]">Registrar venta</h1>
            <p className="flex h-[30px] shrink-0 items-center rounded-xl bg-zinc-200 px-3 text-[11px] font-bold text-zinc-600 uppercase md:px-6">
              {diaEnCancun(new Date())}
              <span className="hidden lg:inline">&nbsp;· Catálogo</span>
            </p>
          </div>

          <div role="group" aria-label="Categorías del catálogo" className="flex gap-1.5 md:gap-2">
            {TABS.map(({ id, label }) => (
              <ChoiceButton
                key={id}
                selected={id === activeTab}
                onClick={() => setChosenTab(id)}
                className="flex-auto gap-1.5 text-xs lg:flex-none lg:gap-2 lg:px-4 lg:text-sm"
              >
                {label}
              </ChoiceButton>
            ))}
          </div>

          <div className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-6">
            <div className="flex items-baseline justify-between gap-2 lg:flex-col lg:gap-0.5">
              <p className="text-[15px] font-bold">Estilo de corte</p>
              <p className="text-[11px] font-bold tracking-[0.77px] text-zinc-600">OBLIGATORIO</p>
            </div>
            <div role="group" aria-label="Estilo de corte" className="grid grid-cols-2 gap-2">
              {(["clasico", "fade"] as const).map((estilo) => (
                <ChoiceButton
                  key={estilo}
                  selected={draft.estilo === estilo}
                  onClick={() => onDraftChange(changeStyle(draft, estilo, items))}
                  className="lg:px-5"
                >
                  {NOMBRE_ESTILO[estilo]}
                </ChoiceButton>
              ))}
            </div>
          </div>

          <p className="text-[13px] font-medium text-zinc-600">Toca para agregar o quitar.</p>

          {catalogo.isError ? (
            <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
              <p className="font-semibold">No se pudo cargar el catálogo. Revisa el internet.</p>
              <Button onClick={() => catalogo.refetch()}>Reintentar</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {catalogo.isPending
                ? Array.from({ length: 9 }, (_, index) => (
                    <Skeleton key={index} className="h-24 rounded-xl" />
                  ))
                : items
                    .filter(({ tipo }) => visibleTypes.includes(tipo))
                    .map((item) => (
                      <CatalogItemCard
                        key={item.id}
                        item={item}
                        estilo={draft.estilo}
                        selected={draft.itemIds.includes(item.id)}
                        onToggle={() => toggle(item)}
                      />
                    ))}
            </div>
          )}
        </section>

        <aside
          aria-label="Cobro"
          className="sticky top-[100px] hidden flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 md:flex"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Cobro</h2>
            <p className="rounded-xl bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600">
              <span className="text-[13px] font-bold text-zinc-900">{itemCount}</span>{" "}
              {itemCount === 1 ? "ítem" : "ítems"}
            </p>
          </div>
          {cart}
        </aside>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-zinc-300 bg-white px-4 py-2.5 md:hidden">
        <div>
          <p className="text-[10px] font-bold tracking-[0.7px] text-zinc-600">TOTAL A COBRAR</p>
          <p className="text-2xl leading-tight font-bold">{formatoMXN(desglose.totalCentavos)}</p>
        </div>
        <Button size="sm" onClick={() => setIsCartOpen(true)} className="text-sm">
          Ver cobro ({itemCount})
        </Button>
      </div>

      {isCartOpen && (
        <Modal
          title="Cobro"
          onClose={() => setIsCartOpen(false)}
          className="mks-sheet-up mb-0 max-h-[92dvh] w-full max-w-none rounded-b-none"
        >
          {cart}
          <Button variant="secondary" size="sm" onClick={() => setIsCartOpen(false)}>
            Seguir agregando
          </Button>
        </Modal>
      )}

      {isSplitOpen && (
        <JuevesSplitModal
          companeros={companeros}
          companeroId={draft.companeroId}
          onChange={(companeroId) => onDraftChange({ ...draft, companeroId })}
          onClose={() => setIsSplitOpen(false)}
        />
      )}
    </div>
  );
}
