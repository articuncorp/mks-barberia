import { useQuery } from "@tanstack/react-query";
import { obtenerCatalogo } from "@/services/catalogo.service";

export function useCatalogo(barberoId: string) {
  return useQuery({
    queryKey: ["catalogo", barberoId],
    queryFn: () => obtenerCatalogo(barberoId),
  });
}
