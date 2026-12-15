import {
  claseDe,
  fechaEnCancun,
  formatoFecha,
  mismaRegla,
  nombreRegla,
  pesosACentavos,
  reglaVigente,
  validarRegla,
  type ItemCatalogoAdmin,
  type ReglaComision,
  type ReglaVigencia,
} from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { SelectField } from "@/shared/components/SelectField";
import { TextField } from "@/shared/components/TextField";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { GRUPOS, itemsDeObjetivo } from "../comisiones";
import { useSaveCommissionRule } from "../hooks/useCommissions";

export interface InicioRegla {
  objetivo?: string;
  barberoId?: string | null;
}

interface CommissionRuleModalProps {
  activos: ItemCatalogoAdmin[];
  reglas: ReglaVigencia[];
  personal: { id: string; nombre: string }[];
  inicio?: InicioRegla;
  onClose: () => void;
}

/** Nueva regla general o excepción de un barbero, desde la fecha que diga el dueño. */
export function CommissionRuleModal({ activos, reglas, personal, inicio, onClose }: CommissionRuleModalProps) {
  const guardar = useSaveCommissionRule();
  const hoy = fechaEnCancun(new Date());
  const [objetivo, setObjetivo] = useState(inicio?.objetivo ?? activos[0]?.id ?? "");
  const [barberoId, setBarberoId] = useState(inicio?.barberoId ?? "");
  const items = itemsDeObjetivo(objetivo, activos);
  const actual = actualDe(items, reglas, barberoId || null, hoy);

  const [tipo, setTipo] = useState<ReglaComision["tipo"]>(actual && actual !== "varia" ? actual.tipo : "porcentaje");
  const [valor, setValor] = useState(actual ? valorEnTexto(actual) : "50");
  const [desde, setDesde] = useState(hoy);
  const [intentado, setIntentado] = useState(false);

  const regla: ReglaComision | null =
    tipo === "porcentaje"
      ? /^\d+$/.test(valor.trim())
        ? { tipo, porcentaje: Number(valor) }
        : null
      : (() => {
          const montoCentavos = pesosACentavos(valor);
          return montoCentavos === null ? null : { tipo, montoCentavos };
        })();
  const precioMenor = Math.min(...items.map(({ precioMinCentavos }) => precioMinCentavos));
  const problema =
    items.length === 0
      ? "Elige a qué servicio aplica."
      : !regla
        ? tipo === "porcentaje"
          ? "El porcentaje debe ser un número entero de 0 a 100."
          : "Escribe un monto válido."
        : (validarRegla(regla, precioMenor) ??
          (!/^\d{4}-\d{2}-\d{2}$/.test(desde) || desde < hoy ? "La fecha debe ser hoy o después." : null));

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    setIntentado(true);
    if (problema || !regla) return;
    guardar.mutate(
      { itemIds: items.map(({ id }) => id), barberoId: barberoId || null, regla, desde },
      { onSuccess: onClose },
    );
  };

  // Al cambiar de servicio o de barbero, el formulario arranca con la regla que tiene hoy.
  const elegir = (nuevoObjetivo: string, nuevoBarbero: string) => {
    setObjetivo(nuevoObjetivo);
    setBarberoId(nuevoBarbero);
    const deHoy = actualDe(itemsDeObjetivo(nuevoObjetivo, activos), reglas, nuevoBarbero || null, hoy);
    setTipo(deHoy && deHoy !== "varia" ? deHoy.tipo : "porcentaje");
    setValor(deHoy ? valorEnTexto(deHoy) : "50");
  };

  const nombreBarbero = personal.find(({ id }) => id === barberoId)?.nombre;
  const deClase = (clase: "corte" | "adicional" | "paquete" | "promocion") =>
    activos.filter((item) => claseDe(item) === clase);

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Regla de comisión"
      description="Define el cálculo y la fecha a partir de la cual se aplica."
    >
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        <SelectField label="Servicio o paquete" value={objetivo} onChange={(event) => elegir(event.target.value, barberoId)}>
          <optgroup label="Cortes">
            {deClase("corte").map(({ id, nombre }) => (
              <option key={id} value={id}>{nombre}</option>
            ))}
          </optgroup>
          <optgroup label="Adicionales">
            <option value={GRUPOS.adicional.objetivo}>{GRUPOS.adicional.opcion}</option>
            {deClase("adicional").map(({ id, nombre }) => (
              <option key={id} value={id}>{nombre}</option>
            ))}
          </optgroup>
          <optgroup label="Paquetes y promociones">
            <option value={GRUPOS.paquete.objetivo}>{GRUPOS.paquete.opcion}</option>
            {[...deClase("paquete"), ...deClase("promocion")].map(({ id, nombre }) => (
              <option key={id} value={id}>{nombre}</option>
            ))}
          </optgroup>
        </SelectField>

        <SelectField label="Para" value={barberoId} onChange={(event) => elegir(objetivo, event.target.value)}>
          <option value="">Todos (regla general)</option>
          {personal.map(({ id, nombre }) => (
            <option key={id} value={id}>Solo {nombre} (excepción)</option>
          ))}
        </SelectField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SelectField
            label="Tipo de cálculo"
            value={tipo}
            onChange={(event) => {
              const nuevo = event.target.value as ReglaComision["tipo"];
              setTipo(nuevo);
              setValor(nuevo === "porcentaje" ? "50" : "");
            }}
          >
            <option value="porcentaje">Porcentaje del precio</option>
            <option value="fijo">Monto fijo</option>
          </SelectField>
          <TextField
            label={tipo === "porcentaje" ? "Porcentaje (%)" : "Monto (MXN)"}
            inputMode={tipo === "porcentaje" ? "numeric" : "decimal"}
            value={valor}
            aria-invalid={intentado && Boolean(problema) && problema !== "La fecha debe ser hoy o después."}
            onChange={(event) => setValor(event.target.value)}
          />
        </div>

        <TextField
          label="Vigente desde"
          type="date"
          min={hoy}
          value={desde}
          aria-invalid={intentado && problema === "La fecha debe ser hoy o después."}
          onChange={(event) => setDesde(event.target.value)}
        />

        <p className="text-xs font-medium text-zinc-600">
          {actual ? (
            <>
              Hoy {nombreBarbero ? `${nombreBarbero} cobra` : "se cobra"} con{" "}
              <span className="font-semibold text-zinc-900">{actual === "varia" ? "reglas distintas" : nombreRegla(actual)}</span>.{" "}
            </>
          ) : (
            "Hoy no tiene regla y se cobra en $0. "
          )}
          {desde > hoy
            ? `La nueva aplica desde el ${formatoFecha(desde)}; hasta entonces sigue la actual.`
            : "La nueva aplica desde hoy."}{" "}
          Las ventas anteriores conservan su comisión.
        </p>

        <FormError>
          {(intentado && problema) || (guardar.isError && (guardar.error instanceof Error ? guardar.error.message : "No se pudo guardar."))}
        </FormError>
        <DialogActions onCancel={onClose} submitLabel="Guardar regla" pending={guardar.isPending} />
      </form>
    </Modal>
  );
}

/** La regla de hoy para lo elegido: la misma para todos, "varia" si no, o nulo si no hay. */
function actualDe(items: ItemCatalogoAdmin[], reglas: ReglaVigencia[], barberoId: string | null, hoy: string) {
  const actuales = items.map((item) => reglaVigente(reglas, item.id, barberoId, hoy)?.regla ?? null);
  const [primera] = actuales;
  if (!primera) return null;
  return actuales.every((otra) => otra && mismaRegla(otra, primera)) ? primera : ("varia" as const);
}

function valorEnTexto(regla: ReglaComision | "varia") {
  if (regla === "varia") return "50";
  return regla.tipo === "porcentaje" ? String(regla.porcentaje) : String(regla.montoCentavos / 100);
}
