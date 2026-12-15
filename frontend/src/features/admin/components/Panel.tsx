import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface PanelProps {
  title: string;
  note?: string;
  children: ReactNode;
  className?: string;
}

/** Tarjeta blanca con título, la que envuelve cada tabla del panel. */
export function Panel({ title, note, children, className }: PanelProps) {
  return (
    <section
      className={cn("flex min-w-0 flex-col gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3", className)}
    >
      <h2 className="text-base font-bold">{title}</h2>
      {note && <p className="text-[11px] font-medium text-zinc-600">{note}</p>}
      {children}
    </section>
  );
}
