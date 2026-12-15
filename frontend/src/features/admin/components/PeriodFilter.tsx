import { rangoDePeriodo, type Periodo, type PeriodoRapido } from "@mks/shared";
import { useState } from "react";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { CustomRangeModal } from "../modals/CustomRangeModal";

const RAPIDOS: { tipo: PeriodoRapido; label: string }[] = [
  { tipo: "hoy", label: "Hoy" },
  { tipo: "semana", label: "Esta semana" },
  { tipo: "mes", label: "Este mes" },
];

interface PeriodFilterProps {
  value: Periodo;
  onChange: (periodo: Periodo) => void;
}

/** Hoy / Esta semana / Este mes / Rango personalizado (el año se ve con el rango). */
export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  const [rangoAbierto, setRangoAbierto] = useState(false);
  const actual = rangoDePeriodo(value);

  return (
    <div role="group" aria-label="Periodo del reporte" className="-mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
      {RAPIDOS.map(({ tipo, label }) => (
        <ToggleButton key={tipo} selected={value.tipo === tipo} onClick={() => onChange({ tipo })}>
          {label}
        </ToggleButton>
      ))}
      <ToggleButton selected={value.tipo === "rango"} onClick={() => setRangoAbierto(true)}>
        Rango personalizado
      </ToggleButton>

      {rangoAbierto && (
        <CustomRangeModal
          desde={actual.desde}
          hasta={actual.hasta}
          onClose={() => setRangoAbierto(false)}
          onApply={(rango) => {
            onChange({ tipo: "rango", ...rango });
            setRangoAbierto(false);
          }}
        />
      )}
    </div>
  );
}
