import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ItemCatalogoFormulario, ReglaComision } from "@mks/shared";
import {
  cambiarEstadoItemCatalogo,
  crearItemCatalogo,
  editarItemCatalogo,
  obtenerCatalogoAdmin,
} from "@/services/catalogo.service";
import { ADMIN_KEY } from "./useOwnerSession";

const CATALOGO_ADMIN_KEY = [ADMIN_KEY, "catalogo"];

export function useCatalogAdmin() {
  return useQuery({ queryKey: CATALOGO_ADMIN_KEY, queryFn: obtenerCatalogoAdmin });
}

/** Tras cada cambio se recarga el catálogo del dueño, el de "Nueva cita" y el de la tablet. */
function useCatalogMutation<Variables>(mutationFn: (variables: Variables) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CATALOGO_ADMIN_KEY }),
        queryClient.invalidateQueries({ queryKey: [ADMIN_KEY, "catalogo-agenda"] }),
        queryClient.invalidateQueries({ queryKey: ["catalogo"] }),
      ]),
  });
}

export function useCreateCatalogItem() {
  return useCatalogMutation(({ datos, comision }: { datos: ItemCatalogoFormulario; comision: ReglaComision }) =>
    crearItemCatalogo(datos, comision),
  );
}

export function useEditCatalogItem() {
  return useCatalogMutation(({ id, datos }: { id: string; datos: ItemCatalogoFormulario }) =>
    editarItemCatalogo(id, datos),
  );
}

export function useSetCatalogItemActive() {
  return useCatalogMutation(({ id, activo }: { id: string; activo: boolean }) =>
    cambiarEstadoItemCatalogo(id, activo),
  );
}
