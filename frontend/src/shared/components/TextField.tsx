import { useId, type ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
}

/** Campo con su etiqueta, como los formularios del panel del dueño. */
export function TextField({ label, className, id, ...props }: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="flex w-full flex-col gap-1">
      <label htmlFor={inputId} className="text-[13px] font-semibold">
        {label}
      </label>
      <input
        id={inputId}
        className={cn(
          "h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-[13px] font-medium text-zinc-900 transition-colors placeholder:text-zinc-600 hover:border-zinc-400 aria-invalid:border-zinc-900",
          className,
        )}
        {...props}
      />
    </div>
  );
}
