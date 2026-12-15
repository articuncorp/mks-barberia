import { LARGO_PIN } from "@mks/shared";
import type { ComponentProps } from "react";
import { TextField } from "@/shared/components/TextField";

interface PinFieldProps extends Omit<ComponentProps<typeof TextField>, "onChange" | "value"> {
  value: string;
  onChange: (pin: string) => void;
}

/** Campo de PIN: solo números, máximo 4, y teclado numérico en la tablet. */
export function PinField({ value, onChange, ...props }: PinFieldProps) {
  return (
    <TextField
      type="password"
      inputMode="numeric"
      autoComplete="off"
      maxLength={LARGO_PIN}
      required
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, LARGO_PIN))}
      {...props}
    />
  );
}
