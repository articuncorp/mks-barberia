import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

const TONES = {
  soft: "border-zinc-100 bg-zinc-100 text-zinc-700",
  muted: "border-zinc-300 bg-zinc-300 text-zinc-900",
  /** Para lo que requiere atención, como un PIN bloqueado. */
  strong: "border-zinc-800 bg-zinc-800 text-white",
  outline: "border-zinc-300 bg-white text-zinc-700",
};

export function StatusBadge({ tone = "soft", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex rounded border px-2 py-1 text-[11px] leading-none font-bold whitespace-nowrap",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}
