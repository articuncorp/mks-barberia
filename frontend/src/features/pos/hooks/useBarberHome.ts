import { useQuery } from "@tanstack/react-query";
import { obtenerCitasDeHoy } from "@/services/citas.service";
import { obtenerResumenBarbero } from "@/services/reportes.service";

export const INICIO_KEY = "inicio-barbero";

export function useBarberHome(barberoId: string) {
  return useQuery({
    queryKey: [INICIO_KEY, barberoId],
    queryFn: async () => {
      const [resumen, citas] = await Promise.all([
        obtenerResumenBarbero(barberoId),
        obtenerCitasDeHoy(barberoId),
      ]);
      return { resumen, citas };
    },
  });
}
