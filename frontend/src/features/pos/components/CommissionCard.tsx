import { formatoMXN, type Barbero, type Desglose } from "@mks/shared";

interface CommissionCardProps {
  desglose: Desglose;
  barbero: Barbero;
  /** Con quién se compartió Jueves de Amigos. */
  companero?: Barbero;
}

export function CommissionCard({ desglose, barbero, companero }: CommissionCardProps) {
  const { lineas, comisionCentavos, comisionCompaneroCentavos } = desglose;

  if (companero) {
    return (
      <div className="flex flex-col gap-1 rounded-xl bg-zinc-900 p-3 text-white">
        <p className="text-xs font-bold">COMISIÓN COMPARTIDA</p>
        <SharedRow label={`Tu comisión (${barbero.nombre}):`} centavos={comisionCentavos} />
        <SharedRow
          label={`Comisión asignada a ${companero.nombre}:`}
          centavos={comisionCompaneroCentavos}
        />
        <p className="text-[11px] font-medium text-zinc-200">
          {lineas.length === 1
            ? "Reparto 50/50 · Sin propina"
            : "La promo va 50/50, lo demás es tuyo · Sin propina"}
        </p>
      </div>
    );
  }

  const hasFixedRule = lineas.some(({ item }) => item.comision.tipo === "fijo");
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-zinc-900 p-3 text-white">
      <p className="text-xs font-bold tracking-[0.96px]">TU COMISIÓN EN ESTA VENTA</p>
      <p className="text-[27px] leading-none font-bold">{formatoMXN(comisionCentavos)}</p>
      <p className="text-[11px] font-medium text-zinc-200">
        {hasFixedRule ? "Incluye monto fijo por corte" : "Porcentaje de los servicios"} · No incluye
        propina
      </p>
    </div>
  );
}

function SharedRow({ label, centavos }: { label: string; centavos: number }) {
  return (
    <p className="flex items-center justify-between gap-2 text-xs font-semibold">
      {label} <span className="text-base font-bold">{formatoMXN(centavos)}</span>
    </p>
  );
}
