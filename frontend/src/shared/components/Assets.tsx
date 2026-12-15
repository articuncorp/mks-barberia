import { cn } from "@/shared/lib/cn";

/** Tamaño en px con el que se dibujó cada ícono en Figma. */
const ICONOS = {
  agenda: 18,
  alerta: 22,
  candado: 18,
  catalogo: 18,
  comisiones: 18,
  "cuenta-regresiva": 17,
  flecha: 18,
  inactividad: 18,
  informacion: 20,
  palomita: 43,
  "perfil-claro": 33,
  "perfil-invertido": 34,
  reportes: 18,
  sesion: 18,
} as const;

export type NombreIcono = keyof typeof ICONOS;

/** Ícono decorativo: el texto que lo acompaña es el que lee el lector de pantalla. */
export function Icono({
  nombre,
  size = ICONOS[nombre],
  className,
}: {
  nombre: NombreIcono;
  /** Para usarlo a otro tamaño que el de Figma, p. ej. el candado de 12 px del menú. */
  size?: number;
  className?: string;
}) {
  return (
    <img
      alt=""
      src={`/assets/icono-${nombre}.svg`}
      width={size}
      height={size}
      className={cn("block max-w-none shrink-0", className)}
    />
  );
}

/** Mide 78×77 como en Figma; con className se escala (en el panel del dueño es 56×54). */
export function MarcaMks({ className }: { className?: string }) {
  return (
    <div className={cn("relative h-[77px] w-[78px] shrink-0 overflow-clip", className)}>
      <img
        alt="MKS Barbershop"
        src="/assets/marca-mks.svg"
        className="absolute top-[33.98%] left-[3.87%] block h-[46.39%] w-[93.71%] max-w-none"
      />
    </div>
  );
}
