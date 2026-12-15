import { useEffect, useState } from "react";

/** La hora actual, refrescada cada `cadaMs` (por defecto 30 s). */
export function useNow(cadaMs = 30_000) {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), cadaMs);
    return () => clearInterval(id);
  }, [cadaMs]);
  return ahora;
}
