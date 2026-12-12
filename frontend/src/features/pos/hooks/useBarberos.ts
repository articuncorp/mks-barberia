import { useQuery } from "@tanstack/react-query";
import { obtenerBarberos } from "@/services/barberos.service";

export const BARBEROS_KEY = ["barberos"];

export function useBarberos() {
  return useQuery({ queryKey: BARBEROS_KEY, queryFn: obtenerBarberos });
}
