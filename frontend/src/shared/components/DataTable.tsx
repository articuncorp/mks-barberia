import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

export interface Column<Fila> {
  header: string;
  cell: (fila: Fila) => ReactNode;
  /** La primera columna va en negritas, como el nombre en Figma. */
  strong?: boolean;
  className?: string;
}

interface DataTableProps<Fila> {
  columns: Column<Fila>[];
  rows: Fila[];
  rowKey: (fila: Fila) => string;
  /** Nombre de la tabla para el lector de pantalla. */
  label: string;
  className?: string;
}

/** Tabla del panel del dueño: encabezado gris redondeado y filas separadas por línea. */
export function DataTable<Fila>({ columns, rows, rowKey, label, className }: DataTableProps<Fila>) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table aria-label={label} className="w-full min-w-max border-separate border-spacing-0 text-left text-xs">
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.header}
                scope="col"
                className={cn(
                  "bg-zinc-100 p-2 font-bold text-zinc-700",
                  index === 0 && "rounded-l-lg",
                  index === columns.length - 1 && "rounded-r-lg",
                  column.className,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((fila) => (
            <tr key={rowKey(fila)}>
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={cn(
                    "border-b border-zinc-200 px-2 py-1.5 font-medium",
                    column.strong && "font-semibold",
                    column.className,
                  )}
                >
                  {column.cell(fila)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
