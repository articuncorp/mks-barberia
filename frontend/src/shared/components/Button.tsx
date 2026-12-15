import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

const VARIANTS = {
  primary: "border-zinc-900 bg-zinc-900 text-white enabled:hover:bg-zinc-800",
  secondary:
    "border-zinc-200 bg-white text-zinc-900 enabled:hover:border-zinc-400 enabled:hover:bg-zinc-50",
  /** Solo texto, para acciones de menos peso como "Cerrar sesión". */
  ghost: "border-transparent bg-transparent text-zinc-600 enabled:hover:bg-zinc-100 enabled:hover:text-zinc-900",
};

const SIZES = {
  /** Controles del panel del dueño. */
  xs: "h-[42px] rounded-lg px-3 text-[13px]",
  sm: "h-12 px-4 text-[13px]",
  md: "h-[52px] px-5 text-sm",
  lg: "h-14 px-5 text-[15px]",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
}

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border font-semibold whitespace-nowrap transition duration-200 ease-out enabled:active:scale-[0.98]",
        VARIANTS[variant],
        SIZES[size],
        "disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-200 disabled:text-zinc-500",
        className,
      )}
      {...props}
    />
  );
}
