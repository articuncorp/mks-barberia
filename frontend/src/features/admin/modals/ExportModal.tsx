import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";

export type FormatoExportacion = "excel" | "pdf";

interface ExportModalProps {
  formato: FormatoExportacion;
  periodo: string;
  onClose: () => void;
}

/** TODO(backend): descargar de /api/reportes/exportar (exceljs y pdfkit en el servidor). */
export function ExportModal({ formato, periodo, onClose }: ExportModalProps) {
  return (
    <Modal onClose={onClose} title={formato === "excel" ? "Exportar Excel" : "Exportar PDF"} className="max-w-[460px]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-[13px] font-medium text-zinc-600">Periodo seleccionado</p>
          <p className="text-sm font-semibold">{periodo}</p>
        </div>
        <p className="text-xs font-medium text-zinc-600">
          La descarga estará disponible cuando se conecte el servidor.
        </p>
        <Button size="xs" onClick={onClose} className="self-start">
          Cerrar
        </Button>
      </div>
    </Modal>
  );
}
