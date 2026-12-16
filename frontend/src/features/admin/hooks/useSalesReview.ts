import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rangoDePeriodo, type Periodo, type ReglaComision } from "@mks/shared";
import { INICIO_KEY } from "@/features/pos/hooks/useBarberHome";
import { anularVenta, asignarReglaVenta, obtenerVentas, obtenerVentasPorRevisar } from "@/services/ventas.service";
import { ADMIN_KEY } from "./useOwnerSession";

const VENTAS_KEY = [ADMIN_KEY, "ventas"];

export function useSalesToReview() {
  return useQuery({ queryKey: [...VENTAS_KEY, "por-revisar"], queryFn: obtenerVentasPorRevisar });
}

export function useSales(periodo: Periodo) {
  const { desde, hasta } = rangoDePeriodo(periodo);
  return useQuery({
    queryKey: [...VENTAS_KEY, "periodo", desde, hasta],
    queryFn: () => obtenerVentas(desde, hasta),
    placeholderData: keepPreviousData,
  });
}

/** Anular o asignar regla cambia la lista, los reportes y el inicio de los barberos. */
function useSaleMutation<Variables>(mutationFn: (variables: Variables) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: VENTAS_KEY }),
        queryClient.invalidateQueries({ queryKey: [ADMIN_KEY, "reporte"] }),
        queryClient.invalidateQueries({ queryKey: [INICIO_KEY] }),
      ]),
  });
}

export function useVoidSale() {
  return useSaleMutation(({ id, motivo }: { id: string; motivo: string }) => anularVenta(id, motivo));
}

export function useAssignSaleRule() {
  return useSaleMutation(({ id, regla }: { id: string; regla: ReglaComision }) => asignarReglaVenta(id, regla));
}
