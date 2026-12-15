import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NuevaReglaComision } from "@mks/shared";
import {
  guardarReglaComision,
  obtenerReglasComision,
  quitarExcepcionComision,
} from "@/services/comisiones.service";
import { ADMIN_KEY } from "./useOwnerSession";

const COMISIONES_KEY = [ADMIN_KEY, "comisiones"];

export function useCommissionRules() {
  return useQuery({ queryKey: COMISIONES_KEY, queryFn: obtenerReglasComision });
}

/** Tras cada cambio se recargan las reglas y el catálogo de la tablet (trae la comisión de hoy). */
function useCommissionMutation<Variables>(mutationFn: (variables: Variables) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: COMISIONES_KEY }),
        queryClient.invalidateQueries({ queryKey: ["catalogo"] }),
      ]),
  });
}

export function useSaveCommissionRule() {
  return useCommissionMutation((nueva: NuevaReglaComision) => guardarReglaComision(nueva));
}

export function useRemoveCommissionException() {
  return useCommissionMutation(({ itemId, barberoId }: { itemId: string; barberoId: string }) =>
    quitarExcepcionComision(itemId, barberoId),
  );
}
