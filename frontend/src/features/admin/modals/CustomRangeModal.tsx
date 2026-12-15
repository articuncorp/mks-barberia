import { fechaEnCancun } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";

interface CustomRangeModalProps {
  desde: string;
  hasta: string;
  onApply: (rango: { desde: string; hasta: string }) => void;
  onClose: () => void;
}

export function CustomRangeModal({ desde: desdeInicial, hasta: hastaInicial, onApply, onClose }: CustomRangeModalProps) {
  const hoy = fechaEnCancun(new Date());
  const [desde, setDesde] = useState(desdeInicial);
  const [hasta, setHasta] = useState(hastaInicial > hoy ? hoy : hastaInicial);
  const invertido = !!desde && !!hasta && desde > hasta;

  const aplicar = (event: FormEvent) => {
    event.preventDefault();
    if (desde && hasta && !invertido) onApply({ desde, hasta });
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Rango personalizado"
      description="Selecciona el inicio y el fin del periodo del reporte."
    >
      <form onSubmit={aplicar} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField label="Desde" type="date" required max={hoy} value={desde} onChange={(event) => setDesde(event.target.value)} />
          <TextField
            label="Hasta"
            type="date"
            required
            max={hoy}
            value={hasta}
            onChange={(event) => setHasta(event.target.value)}
            aria-invalid={invertido}
          />
        </div>
        {invertido && (
          <p role="alert" className="text-xs font-semibold">
            La fecha final no puede ser antes de la inicial.
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="xs" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" size="xs" disabled={!desde || !hasta || invertido}>
            Aplicar rango
          </Button>
        </div>
      </form>
    </Modal>
  );
}
