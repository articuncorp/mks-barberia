import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface ModalProps {
  onClose: () => void;
  title: string;
  /** Texto chico en mayúsculas arriba del título. */
  eyebrow?: string;
  description?: string;
  children?: ReactNode;
  /** Para cambiar el ancho, p. ej. "max-w-[368px]". */
  className?: string;
}

/**
 * Se muestra mientras está montado: `{abierto && <Modal ... />}`.
 * Usa <dialog> nativo: bloquea el fondo, cierra con Escape y devuelve el foco al cerrar.
 */
export function Modal({ onClose, title, eyebrow, description, children, className }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressStartedOutside = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        // El que abre el modal decide cuándo quitarlo.
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        pressStartedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // Solo cierra si el toque empezó y terminó fuera, no al arrastrar desde un campo.
        if (pressStartedOutside.current && event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "mks-screen-transition m-auto w-[calc(100%-2rem)] max-w-[500px] rounded-xl border border-zinc-200 bg-white text-zinc-900 shadow-lg backdrop:bg-zinc-900/45 backdrop:backdrop-blur-[1px]",
        className,
      )}
    >
      <div className="flex flex-col gap-4 p-6">
        <header className="flex flex-col gap-2">
          {eyebrow && <p className="text-[11px] font-bold text-zinc-600 uppercase">{eyebrow}</p>}
          <h2 id={titleId} className="text-[23px] leading-tight font-bold">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="text-[13px] font-medium text-zinc-600">
              {description}
            </p>
          )}
        </header>
        {children}
      </div>
    </dialog>
  );
}
