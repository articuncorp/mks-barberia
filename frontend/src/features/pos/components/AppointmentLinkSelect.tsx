import { formatoHora, type Cita } from "@mks/shared";

interface AppointmentLinkSelectProps {
  citas: Cita[];
  value: string | null;
  onChange: (citaId: string | null) => void;
}

/** Select nativo: en la tablet abre la lista del sistema, fácil de tocar. */
export function AppointmentLinkSelect({ citas, value, onChange }: AppointmentLinkSelectProps) {
  const abiertas = citas.filter(({ estado }) => estado === "confirmada" || estado === "pendiente");

  return (
    <label className="relative block rounded-xl border border-zinc-200 bg-zinc-100 hover:border-zinc-400">
      <span className="pointer-events-none absolute top-2 left-2.5 text-xs font-semibold">
        Ligar a una cita de hoy (opcional)
      </span>
      <select
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value || null)}
        className="h-[54px] w-full cursor-pointer appearance-none truncate rounded-xl bg-transparent pt-5 pr-9 pl-2.5 text-xs font-medium text-zinc-600"
      >
        <option value="">Sin cita vinculada</option>
        {abiertas.map((cita) => (
          <option key={cita.id} value={cita.id}>
            {`${formatoHora(cita.inicio)} · ${cita.clienteNombre}`}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 fill-none stroke-zinc-900 stroke-2"
      >
        <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}
