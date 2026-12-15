/** Mensaje de error de un formulario del panel. Se anuncia al lector de pantalla. */
export function FormError({ children }: { children: string | null | false | undefined }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-xs font-semibold">
      {children}
    </p>
  );
}
