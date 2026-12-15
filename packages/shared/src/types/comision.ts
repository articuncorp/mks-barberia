export type ReglaComision =
  | { tipo: "fijo"; montoCentavos: number }
  | { tipo: "porcentaje"; porcentaje: number };

/**
 * Una regla con su vigencia, como la fila de reglas_comision. `barberoId` nulo = regla general;
 * con barbero = excepción. Las fechas son días de Cancún ("2026-12-15") y `hasta` es inclusivo.
 */
export interface ReglaVigencia {
  id: string;
  itemId: string;
  barberoId: string | null;
  regla: ReglaComision;
  desde: string;
  /** Nulo = sigue vigente. */
  hasta: string | null;
  /** Quién la guardó. */
  creadaPor: string;
}

export interface NuevaReglaComision {
  /** Varios cuando se aplica a un grupo ("todos los adicionales"): se guarda una por servicio. */
  itemIds: string[];
  barberoId: string | null;
  regla: ReglaComision;
  desde: string;
}
