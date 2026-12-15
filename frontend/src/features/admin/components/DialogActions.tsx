import { Button } from "@/shared/components/Button";

interface DialogActionsProps {
  onCancel: () => void;
  submitLabel: string;
  pendingLabel?: string;
  pending?: boolean;
  disabled?: boolean;
}

/** Cancelar + acción principal, alineados a la derecha como en los modales de Figma. */
export function DialogActions({ onCancel, submitLabel, pendingLabel = "Guardando…", pending, disabled }: DialogActionsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Button variant="secondary" size="xs" onClick={onCancel}>
        Cancelar
      </Button>
      <Button type="submit" size="xs" disabled={disabled || pending}>
        {pending ? pendingLabel : submitLabel}
      </Button>
    </div>
  );
}
