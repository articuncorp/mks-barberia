export type ReglaComision =
  | { tipo: "fijo"; montoCentavos: number }
  | { tipo: "porcentaje"; porcentaje: number };
