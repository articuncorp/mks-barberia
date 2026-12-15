import { claseDe, formatoMXN, nombreDias, type ItemCatalogoAdmin } from "@mks/shared";
import { useState } from "react";
import { Button } from "@/shared/components/Button";
import { DataTable, type Column } from "@/shared/components/DataTable";
import { Skeleton } from "@/shared/components/Skeleton";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { NOMBRE_CLASE } from "../catalogo";
import { PageHeader } from "../components/PageHeader";
import { useCatalogAdmin, useSetCatalogItemActive } from "../hooks/useCatalog";
import { CatalogItemFormModal } from "../modals/CatalogItemFormModal";
import { DeactivateCatalogItemModal } from "../modals/DeactivateCatalogItemModal";

type Pestana = "servicios" | "paquetes" | "inactivos";
type Dialogo = { tipo: "nuevo" } | { tipo: "editar" | "desactivar"; item: ItemCatalogoAdmin };

/** Un corte clásico no tiene precio fade ni al revés: esa columna va con guion. */
function precioClasico(item: ItemCatalogoAdmin) {
  return item.estiloCorte === "fade" ? "—" : formatoMXN(item.precioMinCentavos);
}
function precioFade(item: ItemCatalogoAdmin) {
  return item.estiloCorte === "clasico" ? "—" : formatoMXN(item.precioMaxCentavos);
}

export function CatalogPage() {
  const catalogo = useCatalogAdmin();
  const reactivar = useSetCatalogItemActive();
  const [pestana, setPestana] = useState<Pestana>("servicios");
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const cerrar = () => setDialogo(null);

  const items = catalogo.data ?? [];
  const activos = items.filter(({ activo }) => activo);
  const servicios = activos.filter(({ tipo }) => tipo === "servicio");
  const paquetes = activos.filter(({ tipo }) => tipo !== "servicio");
  const inactivos = items.filter(({ activo }) => !activo);
  const filas = { servicios, paquetes, inactivos }[pestana];

  const columnas: Column<ItemCatalogoAdmin>[] = [
    { header: "Nombre", strong: true, cell: (item) => item.nombre },
    { header: "Tipo", cell: (item) => NOMBRE_CLASE[claseDe(item)] },
    { header: "Precio Clásico", cell: precioClasico },
    { header: "Precio Fade", cell: precioFade },
    { header: "Duración", cell: (item) => `${item.duracionMin} min` },
    {
      header: "Días disponibles",
      cell: (item) => <span className="text-zinc-600">{nombreDias(item.diasValidos)}</span>,
    },
    {
      header: "Acciones",
      cell: (item) =>
        item.activo ? (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "editar", item })}>
              Editar
            </Button>
            <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "desactivar", item })}>
              Desactivar
            </Button>
          </div>
        ) : (
          <Button
            variant="secondary"
            size="xs"
            className="px-2"
            disabled={reactivar.isPending}
            onClick={() => reactivar.mutate({ id: item.id, activo: true })}
          >
            Reactivar
          </Button>
        ),
    },
  ];

  return (
    <div className="mks-screen-transition flex flex-col gap-4">
      <PageHeader
        area="Catálogo"
        title="Catálogo"
        description="Precios y disponibilidad de servicios y paquetes en el POS y el bot."
        actions={
          <Button size="xs" onClick={() => setDialogo({ tipo: "nuevo" })}>
            + Agregar
          </Button>
        }
      />

      <div role="group" aria-label="Mostrar" className="flex flex-wrap gap-2">
        <ToggleButton selected={pestana === "servicios"} onClick={() => setPestana("servicios")}>
          Servicios{catalogo.data && ` (${servicios.length})`}
        </ToggleButton>
        <ToggleButton selected={pestana === "paquetes"} onClick={() => setPestana("paquetes")}>
          Paquetes{catalogo.data && ` (${paquetes.length})`}
        </ToggleButton>
        <ToggleButton selected={pestana === "inactivos"} onClick={() => setPestana("inactivos")}>
          Ver inactivos{catalogo.data && inactivos.length > 0 && ` (${inactivos.length})`}
        </ToggleButton>
      </div>

      {catalogo.isPending ? (
        <div role="status" aria-label="Cargando catálogo" className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-3">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : catalogo.isError ? (
        <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="font-semibold">No se pudo cargar el catálogo. Revisa el internet.</p>
          <Button onClick={() => catalogo.refetch()}>Reintentar</Button>
        </div>
      ) : filas.length === 0 ? (
        <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm font-medium text-zinc-600">
          {pestana === "inactivos" ? "No hay servicios ni paquetes inactivos." : "No hay nada activo aquí. Usa “+ Agregar”."}
        </p>
      ) : (
        <div className="rounded-xl border border-zinc-200 bg-white p-3">
          <DataTable
            label={{ servicios: "Servicios", paquetes: "Paquetes", inactivos: "Inactivos" }[pestana]}
            columns={columnas}
            rows={filas}
            rowKey={(item) => item.id}
          />
        </div>
      )}

      {dialogo?.tipo === "nuevo" && <CatalogItemFormModal onClose={cerrar} />}
      {dialogo?.tipo === "editar" && <CatalogItemFormModal item={dialogo.item} onClose={cerrar} />}
      {dialogo?.tipo === "desactivar" && <DeactivateCatalogItemModal item={dialogo.item} onClose={cerrar} />}
    </div>
  );
}
