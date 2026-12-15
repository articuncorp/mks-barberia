import {
  calcularComision,
  fechaEnCancun,
  formatoFecha,
  formatoMXN,
  nombreRegla,
  reglaVigente,
  valorRegla,
  type ReglaVigencia,
} from "@mks/shared";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/shared/components/Button";
import { DataTable, type Column } from "@/shared/components/DataTable";
import { Modal } from "@/shared/components/Modal";
import { Skeleton } from "@/shared/components/Skeleton";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { filasGenerales, type FilaGeneral } from "../comisiones";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { PageHeader } from "../components/PageHeader";
import { useStaff } from "../hooks/useBarbers";
import { useCatalogAdmin } from "../hooks/useCatalog";
import { useCommissionRules, useRemoveCommissionException } from "../hooks/useCommissions";
import { CommissionRuleModal, type InicioRegla } from "../modals/CommissionRuleModal";

type Pestana = "generales" | "excepciones" | "historial";
type Dialogo = { tipo: "regla"; inicio?: InicioRegla } | { tipo: "quitar"; regla: ReglaVigencia };

const TIPO = { fijo: "Monto fijo", porcentaje: "Porcentaje" } as const;

export function CommissionsPage() {
  const reglas = useCommissionRules();
  const catalogo = useCatalogAdmin();
  const personal = useStaff();
  const [pestana, setPestana] = useState<Pestana>("generales");
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const cerrar = () => setDialogo(null);

  const hoy = fechaEnCancun(new Date());
  const todas = reglas.data ?? [];
  const items = catalogo.data ?? [];
  const activos = items.filter(({ activo }) => activo);
  const gente = (personal.data ?? []).map(({ id, nombre, rol }) => ({
    id,
    nombre: rol === "dueno" ? `${nombre} (Dueño)` : nombre,
  }));
  const nombreItem = (id: string) => items.find((item) => item.id === id)?.nombre ?? id;
  const nombrePersona = (id: string) => gente.find((persona) => persona.id === id)?.nombre ?? id;

  const generales = filasGenerales(activos, todas, hoy);
  const excepciones = todas
    .filter((regla) => regla.barberoId !== null && (regla.hasta === null || regla.hasta >= hoy))
    .sort((a, b) => nombrePersona(a.barberoId!).localeCompare(nombrePersona(b.barberoId!)) || a.desde.localeCompare(b.desde));
  const historial = todas
    .filter((regla) => regla.hasta !== null && regla.hasta < hoy)
    .sort((a, b) => b.hasta!.localeCompare(a.hasta!) || nombreItem(a.itemId).localeCompare(nombreItem(b.itemId)));

  const jueves = activos.find(({ id }) => id === "jueves-amigos");
  const reglaJueves = jueves && reglaVigente(todas, jueves.id, null, hoy);

  const columnasGenerales: Column<FilaGeneral>[] = [
    {
      header: "Servicio o paquete",
      strong: true,
      cell: (fila) => (
        <>
          {fila.nombre}
          {fila.detalle && <span className="ml-1.5 font-medium text-zinc-600">· {fila.detalle}</span>}
        </>
      ),
    },
    { header: "Tipo de cálculo", cell: (fila) => (fila.vigente ? TIPO[fila.vigente.regla.tipo] : <StatusBadge tone="strong">Sin regla</StatusBadge>) },
    { header: "Valor", cell: (fila) => (fila.vigente ? valorRegla(fila.vigente.regla) : "$0") },
    {
      header: "Vigente desde",
      cell: (fila) => (
        <div className="flex flex-col">
          <span>{fila.vigente ? formatoFecha(fila.vigente.desde) : "—"}</span>
          {fila.programada && (
            <span className="text-[11px] font-medium text-zinc-600">
              Desde {formatoFecha(fila.programada.desde)}: {valorRegla(fila.programada.regla)}
            </span>
          )}
        </div>
      ),
    },
    { header: "Aplicación", cell: (fila) => fila.aplicacion },
    {
      header: "Acciones",
      cell: (fila) => (
        <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "regla", inicio: { objetivo: fila.objetivo, barberoId: null } })}>
          Cambiar
        </Button>
      ),
    },
  ];

  const columnasExcepciones: Column<ReglaVigencia>[] = [
    { header: "Barbero", strong: true, cell: (regla) => nombrePersona(regla.barberoId!) },
    { header: "Servicio", cell: (regla) => nombreItem(regla.itemId) },
    { header: "Cálculo", cell: (regla) => nombreRegla(regla.regla) },
    { header: "Vigente desde", cell: (regla) => formatoFecha(regla.desde) },
    {
      header: "Estado",
      cell: (regla) =>
        regla.desde > hoy ? <StatusBadge tone="outline">Programada</StatusBadge> : <StatusBadge>Vigente</StatusBadge>,
    },
    {
      header: "Acciones",
      cell: (regla) => (
        <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "quitar", regla })}>
          Quitar
        </Button>
      ),
    },
  ];

  const columnasHistorial: Column<ReglaVigencia>[] = [
    {
      header: "Servicio o paquete",
      strong: true,
      cell: (regla) => (regla.barberoId ? `${nombreItem(regla.itemId)} · ${nombrePersona(regla.barberoId)}` : nombreItem(regla.itemId)),
    },
    { header: "Regla anterior", cell: (regla) => nombreRegla(regla.regla) },
    { header: "Vigente desde", cell: (regla) => formatoFecha(regla.desde) },
    { header: "Vigente hasta", cell: (regla) => formatoFecha(regla.hasta!) },
    { header: "Actualizó", cell: (regla) => regla.creadaPor },
  ];

  const cargando = reglas.isPending || catalogo.isPending;
  const error = reglas.isError || catalogo.isError;

  return (
    <div className="mks-screen-transition flex flex-col gap-4">
      <PageHeader
        area="Comisiones"
        title="Comisiones"
        description="Administra las reglas de cálculo y consulta su vigencia histórica."
        actions={
          <Button
            size="xs"
            disabled={cargando || error}
            onClick={() =>
              setDialogo({
                tipo: "regla",
                inicio: pestana === "excepciones" ? { barberoId: personal.data?.find(({ rol }) => rol === "barbero")?.id ?? null } : undefined,
              })
            }
          >
            + Nueva regla
          </Button>
        }
      />

      <div role="group" aria-label="Mostrar" className="flex flex-wrap gap-2">
        <ToggleButton selected={pestana === "generales"} onClick={() => setPestana("generales")}>
          Reglas generales
        </ToggleButton>
        <ToggleButton selected={pestana === "excepciones"} onClick={() => setPestana("excepciones")}>
          Excepciones por barbero{reglas.data && excepciones.length > 0 && ` (${excepciones.length})`}
        </ToggleButton>
        <ToggleButton selected={pestana === "historial"} onClick={() => setPestana("historial")}>
          Historial
        </ToggleButton>
      </div>

      {cargando ? (
        <div role="status" aria-label="Cargando comisiones" className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="font-semibold">No se pudieron cargar las comisiones. Revisa el internet.</p>
          <Button onClick={() => Promise.all([reglas.refetch(), catalogo.refetch()])}>Reintentar</Button>
        </div>
      ) : pestana === "generales" ? (
        <>
          <Tabla>
            <DataTable label="Reglas generales" columns={columnasGenerales} rows={generales} rowKey={(fila) => fila.clave} />
          </Tabla>
          {jueves && reglaJueves && <TarjetaJueves precioCentavos={jueves.precioMinCentavos} regla={reglaJueves} />}
        </>
      ) : pestana === "excepciones" ? (
        <>
          {excepciones.length === 0 ? (
            <Vacio>No hay excepciones. Todos cobran con las reglas generales.</Vacio>
          ) : (
            <Tabla>
              <DataTable label="Excepciones por barbero" columns={columnasExcepciones} rows={excepciones} rowKey={(regla) => regla.id} />
            </Tabla>
          )}
          <p className="text-xs font-medium text-zinc-600">
            La excepción se aplica únicamente a ese barbero y servicio mientras esté vigente.
          </p>
        </>
      ) : historial.length === 0 ? (
        <Vacio>Todavía no hay reglas anteriores.</Vacio>
      ) : (
        <Tabla>
          <DataTable label="Historial" columns={columnasHistorial} rows={historial} rowKey={(regla) => regla.id} />
        </Tabla>
      )}

      {dialogo?.tipo === "regla" && (
        <CommissionRuleModal activos={activos} reglas={todas} personal={gente} inicio={dialogo.inicio} onClose={cerrar} />
      )}
      {dialogo?.tipo === "quitar" && (
        <QuitarExcepcionModal
          regla={dialogo.regla}
          barbero={nombrePersona(dialogo.regla.barberoId!)}
          servicio={nombreItem(dialogo.regla.itemId)}
          onClose={cerrar}
        />
      )}
    </div>
  );
}

function Tabla({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-zinc-200 bg-white p-3">{children}</div>;
}

function Vacio({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm font-medium text-zinc-600">{children}</p>;
}

/** La regla operativa de Jueves de Amigos, con los montos de la regla de hoy. */
function TarjetaJueves({ precioCentavos, regla }: { precioCentavos: number; regla: ReglaVigencia }) {
  const total = calcularComision(regla.regla, precioCentavos);
  const mitad = Math.floor(total / 2);
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-4">
      <h2 className="text-base font-bold">Jueves de Amigos · reparto 50/50</h2>
      <p className="mt-3 text-[13px] font-medium text-zinc-700">
        Promoción de {formatoMXN(precioCentavos)}. La comisión total es de {formatoMXN(total)}: {formatoMXN(mitad)} para
        cada barbero si hacen un corte cada uno. Si una sola persona hace ambos, recibe los {formatoMXN(total)}.
      </p>
    </section>
  );
}

function QuitarExcepcionModal({
  regla,
  barbero,
  servicio,
  onClose,
}: {
  regla: ReglaVigencia;
  barbero: string;
  servicio: string;
  onClose: () => void;
}) {
  const quitar = useRemoveCommissionException();
  const enviar = (event: FormEvent) => {
    event.preventDefault();
    quitar.mutate({ itemId: regla.itemId, barberoId: regla.barberoId! }, { onSuccess: onClose });
  };
  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Quitar excepción"
      description={`Desde hoy, ${barbero} cobra ${servicio} con la regla general.`}
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <p className="text-xs font-medium text-zinc-600">
          Las ventas anteriores conservan su comisión. Si tenía otra excepción programada para este servicio, también se
          quita.
        </p>
        <FormError>{quitar.isError && "No se pudo quitar. Revisa el internet."}</FormError>
        <DialogActions onCancel={onClose} submitLabel="Quitar" pendingLabel="Quitando…" pending={quitar.isPending} />
      </form>
    </Modal>
  );
}
