import {
  NOMBRES_DIA,
  ORDEN_SEMANA,
  centavosAPesos,
  claseDe,
  descripcionPaquete,
  pesosACentavos,
  validarItemCatalogo,
  type ClaseItem,
  type DiaSemana,
  type EstiloCorte,
  type ItemCatalogoAdmin,
  type ItemCatalogoFormulario,
  type ReglaComision,
} from "@mks/shared";
import { useState, type FormEvent, type ReactNode } from "react";
import { Modal } from "@/shared/components/Modal";
import { SelectField } from "@/shared/components/SelectField";
import { TextField } from "@/shared/components/TextField";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { cn } from "@/shared/lib/cn";
import { NOMBRE_CLASE } from "../catalogo";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useCatalogAdmin, useCreateCatalogItem, useEditCatalogItem } from "../hooks/useCatalog";

const SOLO_LECTURA = "bg-zinc-50 text-zinc-600 hover:border-zinc-200";

interface CatalogItemFormModalProps {
  /** Sin item es alta; con item, edición. */
  item?: ItemCatalogoAdmin;
  onClose: () => void;
}

/**
 * Agregar y editar servicio o paquete. Al agregar se pide también la comisión, porque un
 * servicio sin regla vendería con comisión $0. Al editar, la comisión se cambia en Comisiones.
 */
export function CatalogItemFormModal({ item, onClose }: CatalogItemFormModalProps) {
  const esNuevo = !item;
  const [clase, setClase] = useState<ClaseItem>(item ? claseDe(item) : "adicional");
  const [nombre, setNombre] = useState(item?.nombre ?? "");
  const [estilo, setEstilo] = useState<EstiloCorte | undefined>(item?.estiloCorte);
  const [precio, setPrecio] = useState(item ? centavosAPesos(item.precioMinCentavos) : "");
  const [precioFade, setPrecioFade] = useState(item ? centavosAPesos(item.precioMaxCentavos) : "");
  const [duracion, setDuracion] = useState(item ? String(item.duracionMin) : "");
  const [descripcion, setDescripcion] = useState(item?.descripcion ?? "");
  const [incluyeCorte, setIncluyeCorte] = useState(item?.incluyeCorte ?? true);
  const [incluidos, setIncluidos] = useState<string[]>(item?.serviciosIncluidos ?? []);
  const [otros, setOtros] = useState(item?.otrosIncluidos ?? "");
  const [dias, setDias] = useState<DiaSemana[] | null>(item?.diasValidos ?? null);
  const [tipoComision, setTipoComision] = useState<ReglaComision["tipo"]>("porcentaje");
  const [valorComision, setValorComision] = useState("50");
  const [intentado, setIntentado] = useState(false);

  const catalogo = useCatalogAdmin();
  const crear = useCreateCatalogItem();
  const editar = useEditCatalogItem();
  const guardando = crear.isPending || editar.isPending;

  const esPaquete = clase === "paquete";
  // Para marcar en un paquete: los adicionales activos y los que ya trae aunque estén inactivos.
  const adicionales = (catalogo.data ?? []).filter(
    (otro) => claseDe(otro) === "adicional" && (otro.activo || incluidos.includes(otro.id)),
  );
  const nombresIncluidos = adicionales.filter(({ id }) => incluidos.includes(id)).map(({ nombre }) => nombre);
  const cambiarIncluido = (id: string) =>
    setIncluidos(incluidos.includes(id) ? incluidos.filter((otro) => otro !== id) : [...incluidos, id]);
  const min = pesosACentavos(precio);
  const max = esPaquete ? pesosACentavos(precioFade) : min;

  const datos: ItemCatalogoFormulario = {
    clase,
    nombre,
    estiloCorte: clase === "corte" ? estilo : undefined,
    precioMinCentavos: min ?? 0,
    precioMaxCentavos: max ?? 0,
    duracionMin: Number(duracion) || 0,
    descripcion: clase === "promocion" ? descripcion : undefined,
    ...(esPaquete && {
      incluyeCorte,
      // En el orden del catálogo, para que la tablet lo lea igual siempre.
      serviciosIncluidos: adicionales.filter(({ id }) => incluidos.includes(id)).map(({ id }) => id),
      otrosIncluidos: otros,
    }),
    diasValidos: dias,
  };

  let comision: ReglaComision | null = null;
  const valor = Number(valorComision);
  if (tipoComision === "porcentaje" && valor > 0 && valor <= 100) comision = { tipo: "porcentaje", porcentaje: valor };
  const montoComision = pesosACentavos(valorComision);
  if (tipoComision === "fijo" && montoComision && montoComision <= (min ?? 0)) {
    comision = { tipo: "fijo", montoCentavos: montoComision };
  }

  let problema = validarItemCatalogo(datos);
  if (!problema && esNuevo && !comision) {
    problema =
      tipoComision === "porcentaje"
        ? "La comisión debe ser de 1% a 100%."
        : "El monto de la comisión debe ser mayor a $0 y no pasar del precio.";
  }

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    setIntentado(true);
    if (problema) return;
    if (item) editar.mutate({ id: item.id, datos }, { onSuccess: onClose });
    else if (comision) crear.mutate({ datos, comision }, { onSuccess: onClose });
  };

  const cambiarDia = (dia: DiaSemana) => {
    const actuales = dias ?? ORDEN_SEMANA;
    setDias(actuales.includes(dia) ? actuales.filter((otro) => otro !== dia) : [...actuales, dia]);
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title={esNuevo ? "Agregar servicio o paquete" : `Editar ${NOMBRE_CLASE[clase].toLowerCase()}`}
      description="Define los datos que se muestran en el POS y en el bot."
      className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
    >
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField
            label="Nombre"
            placeholder="Nombre del servicio o paquete"
            autoComplete="off"
            autoFocus={esNuevo}
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
          />
          {esNuevo ? (
            <SelectField label="Tipo" value={clase} onChange={(event) => setClase(event.target.value as ClaseItem)}>
              <option value="corte">Corte (clásico o fade)</option>
              <option value="adicional">Adicional</option>
              <option value="paquete">Paquete</option>
            </SelectField>
          ) : (
            <TextField label="Tipo" readOnly value={NOMBRE_CLASE[clase]} className={SOLO_LECTURA} />
          )}
          {clase === "corte" && (
            <div className="flex flex-col gap-1">
              <span id="estilo-item" className="text-[13px] font-semibold">
                Estilo
              </span>
              <div role="group" aria-labelledby="estilo-item" className="grid grid-cols-2 gap-2">
                <ToggleButton selected={estilo === "clasico"} onClick={() => setEstilo("clasico")}>
                  Clásico
                </ToggleButton>
                <ToggleButton selected={estilo === "fade"} onClick={() => setEstilo("fade")}>
                  Fade
                </ToggleButton>
              </div>
            </div>
          )}
          {esPaquete ? (
            <div className="grid grid-cols-2 gap-2">
              <PriceField label="Precio Clásico" value={precio} onChange={setPrecio} />
              <PriceField label="Precio Fade" value={precioFade} onChange={setPrecioFade} />
            </div>
          ) : (
            <PriceField label="Precio" value={precio} onChange={setPrecio} />
          )}
          <TextField
            label="Duración (minutos)"
            inputMode="numeric"
            placeholder="minutos"
            value={duracion}
            onChange={(event) => setDuracion(event.target.value.replace(/\D/g, "").slice(0, 3))}
          />
          {clase === "promocion" && (
            <TextField
              label="Incluye"
              placeholder="Dos cortes…"
              value={descripcion}
              onChange={(event) => setDescripcion(event.target.value)}
            />
          )}
          {esPaquete && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-[13px] font-semibold">Incluye</legend>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                <Casilla checked={incluyeCorte} onChange={() => setIncluyeCorte(!incluyeCorte)}>
                  Corte <span className="font-medium text-zinc-600">(clásico o fade al cobrar)</span>
                </Casilla>
                {adicionales.map((otro) => (
                  <Casilla key={otro.id} checked={incluidos.includes(otro.id)} onChange={() => cambiarIncluido(otro.id)}>
                    {otro.nombre}
                    {!otro.activo && <span className="font-medium text-zinc-600"> (inactivo)</span>}
                  </Casilla>
                ))}
              </div>
              <TextField
                label="Otros que incluye (opcional)"
                placeholder="Lo que no se vende suelto: pigmentación, toalla fría…"
                value={otros}
                onChange={(event) => setOtros(event.target.value)}
              />
              <p className="text-[11px] font-medium text-zinc-600">
                Separa los otros con comas. En la tablet se verá:{" "}
                <span className="font-semibold text-zinc-900">
                  {descripcionPaquete(incluyeCorte, nombresIncluidos, otros) || "—"}
                </span>
              </p>
            </fieldset>
          )}
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-[13px] font-semibold">Días disponibles</legend>
            <div className="flex flex-wrap gap-1">
              <ToggleButton selected={dias === null} onClick={() => setDias(null)}>
                Todos
              </ToggleButton>
              {ORDEN_SEMANA.map((dia) => (
                <ToggleButton
                  key={dia}
                  selected={dias !== null && dias.includes(dia)}
                  onClick={() => cambiarDia(dia)}
                  className="w-12 px-0"
                >
                  {NOMBRES_DIA[dia]}
                </ToggleButton>
              ))}
            </div>
          </fieldset>
          {esNuevo && (
            <fieldset className="flex flex-col gap-1">
              <legend className="mb-1 text-[13px] font-semibold">Comisión del barbero</legend>
              <div className="grid grid-cols-2 gap-2">
                <SelectField
                  label="Tipo de comisión"
                  value={tipoComision}
                  onChange={(event) => {
                    const tipo = event.target.value as ReglaComision["tipo"];
                    setTipoComision(tipo);
                    setValorComision(tipo === "porcentaje" ? "50" : "");
                  }}
                >
                  <option value="porcentaje">Porcentaje del precio</option>
                  <option value="fijo">Monto fijo</option>
                </SelectField>
                <TextField
                  label={tipoComision === "porcentaje" ? "Porcentaje (%)" : "Monto (MXN)"}
                  inputMode="decimal"
                  value={valorComision}
                  onChange={(event) => setValorComision(event.target.value)}
                />
              </div>
              <p className="text-[11px] font-medium text-zinc-600">
                Queda como regla general desde hoy. Las excepciones por barbero se ponen en Comisiones.
              </p>
            </fieldset>
          )}
          {!esNuevo && (
            <p className="text-[11px] font-medium text-zinc-600">
              Los precios nuevos aplican a las ventas nuevas; las ya registradas no cambian.
            </p>
          )}
        </div>
        <FormError>
          {intentado && problema
            ? problema
            : (crear.error ?? editar.error) && "No se pudo guardar. Revisa el internet."}
        </FormError>
        <DialogActions onCancel={onClose} submitLabel="Guardar" pending={guardando} />
      </form>
    </Modal>
  );
}

function PriceField({ label, value, onChange }: { label: string; value: string; onChange: (valor: string) => void }) {
  return (
    <TextField
      label={label}
      inputMode="decimal"
      placeholder="MXN"
      autoComplete="off"
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/[^\d.]/g, ""))}
    />
  );
}

function Casilla({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-semibold transition-colors",
        checked ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 bg-white hover:border-zinc-400",
      )}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="size-4 shrink-0 accent-zinc-900" />
      <span>{children}</span>
    </label>
  );
}
