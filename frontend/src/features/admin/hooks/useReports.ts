import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { Periodo } from "@mks/shared";
import { obtenerReporteDueno } from "@/services/reportes.service";
import { ADMIN_KEY } from "./useOwnerSession";

export function useOwnerReport(periodo: Periodo) {
  return useQuery({
    queryKey: [ADMIN_KEY, "reporte", periodo],
    queryFn: () => obtenerReporteDueno(periodo),
    // Al cambiar de periodo se quedan los números anteriores mientras llegan los nuevos.
    placeholderData: keepPreviousData,
  });
}
