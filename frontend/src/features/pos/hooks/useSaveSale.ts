import { useMutation, useQueryClient } from "@tanstack/react-query";
import { guardarVenta } from "@/data/ventasRepo";
import { INICIO_KEY } from "./useBarberHome";

export function useSaveSale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: guardarVenta,
    // Todos los barberos: en Jueves de Amigos también cambian los números del compañero.
    // Sin devolver la promesa: la confirmación no espera a que se recarguen.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [INICIO_KEY] });
    },
  });
}
