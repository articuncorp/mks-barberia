import { fechaEnCancun, formatoFechaLarga, lunesDe, sumarDias } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { ToggleButton } from "@/shared/components/ToggleButton";

interface AgendaDatePickerProps {
  fecha: string;
  onSelect: (fecha: string) => void;
  onClose: () => void;
}

/** Fecha de agenda: los días de la semana que se ve, o cualquier otra. */
export function AgendaDatePicker({ fecha, onSelect, onClose }: AgendaDatePickerProps) {
  const hoy = fechaEnCancun(new Date());
  const [otra, setOtra] = useState(fecha);
  const lunes = lunesDe(fecha);
  const dias = Array.from({ length: 7 }, (_, dia) => sumarDias(lunes, dia));

  const elegir = (nueva: string) => {
    onSelect(nueva);
    onClose();
  };
  const irAOtra = (event: FormEvent) => {
    event.preventDefault();
    if (otra) elegir(otra);
  };

  return (
    <Modal onClose={onClose} title="Fecha de agenda" className="max-w-[456px]">
      <div className="flex flex-col gap-2">
        {fecha !== hoy && (
          <ToggleButton selected={false} className="justify-start" onClick={() => elegir(hoy)}>
            Hoy · {formatoFechaLarga(hoy)}
          </ToggleButton>
        )}
        {dias.map((dia) => (
          <ToggleButton key={dia} selected={dia === fecha} className="justify-start" onClick={() => elegir(dia)}>
            {formatoFechaLarga(dia)}
            {dia === hoy && " · Hoy"}
          </ToggleButton>
        ))}
      </div>
      <form onSubmit={irAOtra} className="flex items-end gap-2">
        <TextField label="Otra fecha" type="date" value={otra} onChange={(event) => setOtra(event.target.value)} />
        <Button type="submit" variant="secondary" size="xs">
          Ir
        </Button>
      </form>
      <Button variant="ghost" size="xs" className="self-start" onClick={onClose}>
        Cancelar
      </Button>
    </Modal>
  );
}
