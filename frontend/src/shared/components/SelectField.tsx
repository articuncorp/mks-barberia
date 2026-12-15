import { useId, type ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

interface SelectFieldProps extends ComponentProps<"select"> {
  label: string;
}

/** Lista desplegable con su etiqueta, igual que TextField. */
export function SelectField({ label, className, id, children, ...props }: SelectFieldProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className="flex w-full flex-col gap-1">
      <label htmlFor={selectId} className="text-[13px] font-semibold">
        {label}
      </label>
      <select
        id={selectId}
        className={cn(
          "h-11 w-full cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 text-[13px] font-medium text-zinc-900 transition-colors hover:border-zinc-400 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-500",
          className,
        )}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}
