import type { BarberoEnAgenda } from "@mks/shared";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { ToggleButton } from "@/shared/components/ToggleButton";

interface BarberFilterPickerProps {
  barberos: BarberoEnAgenda[];
  barberoId: string | null;
  onSelect: (barberoId: string | null) => void;
  onClose: () => void;
}

export function BarberFilterPicker({ barberos, barberoId, onSelect, onClose }: BarberFilterPickerProps) {
  const elegir = (id: string | null) => {
    onSelect(id);
    onClose();
  };
  return (
    <Modal onClose={onClose} title="Filtrar por barbero" className="max-w-[456px]">
      <div className="flex flex-col items-start gap-2">
        <ToggleButton selected={barberoId === null} onClick={() => elegir(null)}>
          Todos los barberos
        </ToggleButton>
        {barberos.map(({ id, nombre }) => (
          <ToggleButton key={id} selected={barberoId === id} onClick={() => elegir(id)}>
            {nombre}
          </ToggleButton>
        ))}
      </div>
      <Button variant="ghost" size="xs" className="self-start" onClick={onClose}>
        Cancelar
      </Button>
    </Modal>
  );
}
