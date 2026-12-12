import { cn } from "@/shared/lib/cn";

/** Tamaño en px con el que se dibujó cada ícono en Figma. */
const ICONOS = {
  alerta: 22,
  candado: 18,
  "cuenta-regresiva": 17,
  flecha: 18,
  inactividad: 18,
  informacion: 20,
  palomita: 43,
  "perfil-claro": 33,
  "perfil-invertido": 34,
  sesion: 18,
} as const;

export type NombreIcono = keyof typeof ICONOS;

/** Ícono decorativo: el texto que lo acompaña es el que lee el lector de pantalla. */
export function Icono({ nombre, className }: { nombre: NombreIcono; className?: string }) {
  const size = ICONOS[nombre];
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

export function MarcaMks({ className }: { className?: string }) {
  return (
    <div className={cn("relative h-[77px] w-[78px] shrink-0 overflow-clip", className)}>
      <img
        alt="MKS Barbershop"
        src="/assets/marca-mks.svg"
        className="absolute top-[33.98%] left-[3.87%] block max-w-none"
      />
    </div>
  );
}
