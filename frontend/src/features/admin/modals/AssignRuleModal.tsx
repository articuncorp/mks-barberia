import {
  asignarReglaAVenta,
  fechaEnCancun,
  formatoMXN,
  mismaRegla,
  nombreRegla,
  reglaVigente,
  type ReglaComision,
  type VentaRegistrada,
} from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { SelectField } from "@/shared/components/SelectField";
import { TextField } from "@/shared/components/TextField";
import { FormError } from "../components/FormError";
import { useCommissionRules } from "../hooks/useCommissions";
import { useAssignSaleRule } from "../hooks/useSalesReview";

const SOLO_LECTURA = "bg-zinc-50 text-zinc-600 hover:border-zinc-200";
const SIN_COMISION: ReglaComision = { tipo: "porcentaje", porcentaje: 0 };

interface Opcion {
  clave: string;
  regla: ReglaComision;
  etiqueta: string;
}

/** Primero los porcentajes, luego los montos fijos, de menor a mayor. */
const orden = (regla: ReglaComision) => (regla.tipo === "porcentaje" ? regla.porcentaje : 1000 + regla.montoCentavos);

const clave = (regla: ReglaComision) => (regla.tipo === "fijo" ? `fijo:${regla.montoCentavos}` : `porcentaje:${regla.porcentaje}`);

interface AssignRuleModalProps {
  venta: VentaRegistrada;
  barbero: string;
  onClose: () => void;
  /** "Anular venta" desde aquí, como en Figma. */
  onVoid: () => void;
}

/** Revisar y asignar regla: las líneas que se guardaron sin regla toman la que elija el dueño. */
export function AssignRuleModal({ venta, barbero, onClose, onVoid }: AssignRuleModalProps) {
  const reglas = useCommissionRules();
  const asignar = useAssignSaleRule();
  const [elegida, setElegida] = useState("");

  const hoy = fechaEnCancun(new Date());
  const sinRegla = venta.lineas.filter(({ regla }) => regla === null);

  // La que hoy le tocaría a este barbero por ese servicio, si ya existe, va primero como sugerencia.
  const sugerida = sinRegla
    .map(({ itemId }) => (reglas.data ? reglaVigente(reglas.data, itemId, venta.barberoId, hoy)?.regla : undefined))
    .find((regla) => regla !== undefined);

  const opciones: Opcion[] = [];
  const agregar = (regla: ReglaComision, etiqueta = nombreRegla(regla)) => {
    if (!opciones.some((opcion) => mismaRegla(opcion.regla, regla))) opciones.push({ clave: clave(regla), regla, etiqueta });
  };
  if (sugerida) agregar(sugerida, `${nombreRegla(sugerida)} (la de hoy para ${sinRegla[0]?.nombre})`);
  const vigentes = (reglas.data ?? [])
    .filter(({ desde, hasta }) => desde <= hoy && (hasta === null || hasta >= hoy))
    .map(({ regla }) => regla)
    .sort((a, b) => orden(a) - orden(b));
  for (const regla of vigentes) if (!mismaRegla(regla, SIN_COMISION)) agregar(regla);
  agregar(SIN_COMISION, "Sin comisión ($0, todo para el negocio)");

  const opcion = opciones.find((otra) => otra.clave === elegida);
  const vista = opcion ? asignarReglaAVenta(venta, opcion.regla, { en: "", por: "" }) : null;

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    if (!opcion) return;
    asignar.mutate({ id: venta.id, regla: opcion.regla }, { onSuccess: onClose });
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Revisar y asignar regla"
      description="Venta guardada automáticamente con comisión de $0 por falta de una regla."
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField label="Folio" readOnly value={`${venta.folio} · ${barbero}`} className={SOLO_LECTURA} />
          <TextField
            label="Sin regla"
            readOnly
            value={sinRegla.map(({ nombre, precioCentavos }) => `${nombre} (${formatoMXN(precioCentavos)})`).join(", ")}
            className={SOLO_LECTURA}
          />
          <SelectField label="Regla de comisión" value={elegida} disabled={reglas.isPending} onChange={(event) => setElegida(event.target.value)}>
            <option value="" disabled>
              {reglas.isPending ? "Cargando reglas…" : "Selecciona una regla vigente"}
            </option>
            {opciones.map(({ clave: valor, etiqueta }) => (
              <option key={valor} value={valor}>
                {etiqueta}
              </option>
            ))}
          </SelectField>
          {vista && (
            <p role="status" className="rounded-lg bg-zinc-100 px-3 py-2 text-[13px] font-semibold">
              Comisión de la venta: {formatoMXN(vista.comisionCentavos + vista.comisionCompaneroCentavos)}
              {vista.comisionCompaneroCentavos > 0 && ` (${formatoMXN(vista.comisionCentavos)} para cada barbero)`}
            </p>
          )}
          <p className="text-[11px] font-medium text-zinc-600">
            Queda congelada en esta venta. Para que no vuelva a pasar, revisa que el servicio tenga regla en Comisiones.
          </p>
        </div>
        <FormError>{asignar.error?.message}</FormError>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" size="xs" onClick={onClose}>
            Cerrar
          </Button>
          <Button type="submit" size="xs" disabled={!opcion || asignar.isPending}>
            {asignar.isPending ? "Asignando…" : "Asignar regla"}
          </Button>
          <Button variant="secondary" size="xs" disabled={asignar.isPending} onClick={onVoid}>
            Anular venta
          </Button>
        </div>
      </form>
    </Modal>
  );
}
