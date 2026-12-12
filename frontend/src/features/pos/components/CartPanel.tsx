import {
  formatoMXN,
  METODOS_PAGO,
  type Barbero,
  type Cita,
  type Desglose,
  type ItemCatalogo,
  type LineaVenta,
} from "@mks/shared";
import { Button } from "@/shared/components/Button";
import { ChoiceButton } from "@/shared/components/ChoiceButton";
import { NOMBRE_ESTILO, NOMBRE_METODO_PAGO, nombreEnVenta } from "../nombres";
import type { SaleDraft } from "../saleDraft";
import { AppointmentLinkSelect } from "./AppointmentLinkSelect";
import { TipSelector } from "./TipSelector";

interface CartPanelProps {
  draft: SaleDraft;
  desglose: Desglose;
  citas: Cita[];
  companero?: Barbero;
  onChange: (changes: Partial<SaleDraft>) => void;
  onRemove: (item: ItemCatalogo) => void;
  onEditSplit: () => void;
  onReview: () => void;
}

export function CartPanel({
  draft,
  desglose,
  citas,
  companero,
  onChange,
  onRemove,
  onEditSplit,
  onReview,
}: CartPanelProps) {
  const isEmpty = desglose.lineas.length === 0;

  return (
    <div className="flex w-full flex-col gap-3">
      <AppointmentLinkSelect
        citas={citas}
        value={draft.citaId}
        onChange={(citaId) => onChange({ citaId })}
      />

      <section aria-label="Ítems agregados" className="flex flex-col gap-1.5">
        <p className="text-[11px] font-bold tracking-[0.77px] text-zinc-600">ÍTEMS AGREGADOS</p>
        {isEmpty ? (
          <div className="flex min-h-32 flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-zinc-300 px-4 text-center md:min-h-[185px]">
            <p className="text-[13px] font-semibold text-zinc-600">Aún no has agregado servicios</p>
            <p className="text-xs font-medium text-zinc-500">
              Toca una tarjeta del catálogo para agregarla al cobro.
            </p>
          </div>
        ) : (
          <ul className="flex max-h-60 min-h-32 flex-col gap-1.5 overflow-y-auto md:min-h-[185px]">
            {desglose.lineas.map((linea) => (
              <CartLine
                key={linea.item.id}
                linea={linea}
                detail={detalleLinea(linea, draft, companero)}
                onEdit={linea.item.tipo === "promocion" ? onEditSplit : undefined}
                onRemove={() => onRemove(linea.item)}
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Método de pago" className="flex flex-col gap-1.5">
        <p className="text-[11px] font-bold tracking-[0.77px] text-zinc-600">
          MÉTODO DE PAGO · UNO POR VENTA
        </p>
        <div className="grid grid-cols-[1fr_1.5fr_1fr] gap-1.5">
          {METODOS_PAGO.map((metodo) => (
            <ChoiceButton
              key={metodo}
              selected={draft.metodoPago === metodo}
              onClick={() => onChange({ metodoPago: metodo })}
              className="gap-1 px-1 text-xs lg:gap-1.5 lg:text-[13px]"
            >
              {NOMBRE_METODO_PAGO[metodo]}
            </ChoiceButton>
          ))}
        </div>
      </section>

      <TipSelector
        value={draft.propinaCentavos}
        onChange={(propinaCentavos) => onChange({ propinaCentavos })}
      />

      <div className="flex items-center justify-between pt-1">
        <p className="text-[17px] font-bold">Total</p>
        <p className="text-[34px] leading-none font-bold">{formatoMXN(desglose.totalCentavos)}</p>
      </div>
      <Button onClick={onReview} disabled={isEmpty} className="w-full">
        Revisar resumen →
      </Button>
    </div>
  );
}

function detalleLinea({ item }: LineaVenta, draft: SaleDraft, companero?: Barbero) {
  if (item.tipo === "paquete") return NOMBRE_ESTILO[draft.estilo];
  if (item.tipo === "promocion") {
    return companero ? `Tú 1 corte · ${companero.nombre} 1 corte` : "Haces los dos cortes";
  }
  return undefined;
}

interface CartLineProps {
  linea: LineaVenta;
  detail?: string;
  onEdit?: () => void;
  onRemove: () => void;
}

function CartLine({ linea, detail, onEdit, onRemove }: CartLineProps) {
  const nombre = nombreEnVenta(linea.item);
  return (
    <li className="mks-item-enter flex min-h-[50px] shrink-0 items-center gap-2 rounded-xl bg-zinc-100 p-px pl-2.5">
      <div className="flex min-w-0 flex-1 flex-col py-1">
        <p className="text-[13px] leading-tight font-semibold">{nombre}</p>
        {detail && <p className="truncate text-[11px] font-medium text-zinc-600">{detail}</p>}
      </div>
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="h-12 cursor-pointer px-1 text-xs font-semibold underline underline-offset-2"
        >
          Cambiar
        </button>
      )}
      <p className="shrink-0 text-sm font-bold">{formatoMXN(linea.precioCentavos)}</p>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar ${nombre}`}
        className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-xl border border-zinc-200 bg-white text-[15px] font-semibold transition duration-150 ease-out hover:border-zinc-400 active:scale-[0.94]"
      >
        ×
      </button>
    </li>
  );
}
