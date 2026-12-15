import { NavLink } from "react-router";
import { Icono } from "@/shared/components/Assets";
import { cn } from "@/shared/lib/cn";
import { ADMIN_SECTIONS } from "../navigation";

/** Menú lateral en escritorio y tablet horizontal. */
export function Sidebar() {
  return (
    <nav
      aria-label="Panel del dueño"
      className="sticky top-[68px] hidden h-[calc(100dvh-68px)] w-[222px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-zinc-200 bg-white px-3 pt-6 pb-3 lg:flex"
    >
      <p className="p-3 text-[11px] font-bold text-zinc-600">PANEL DE DUEÑO</p>
      {ADMIN_SECTIONS.map((section) => (
        <NavLink
          key={section.path}
          to={section.path}
          className={({ isActive }) =>
            cn(
              "flex min-h-[46px] items-center gap-2 rounded-lg px-3 py-1 text-[13px] font-semibold transition-colors duration-150",
              isActive ? "bg-zinc-200" : "hover:bg-zinc-100",
            )
          }
        >
          <Icono nombre={section.icon} size={18} />
          <span className="min-w-0">{section.label}</span>
          {section.protegido && <Candado />}
        </NavLink>
      ))}
    </nav>
  );
}

/** El mismo menú en pantallas angostas: una fila que se desliza de lado. */
export function MobileNav() {
  return (
    <nav aria-label="Panel del dueño" className="-mx-4 overflow-x-auto px-4 pb-1 lg:hidden">
      <ul className="flex w-max gap-2">
        {ADMIN_SECTIONS.map((section) => (
          <li key={section.path}>
            <NavLink
              to={section.path}
              className={({ isActive }) =>
                cn(
                  "flex h-[42px] items-center gap-2 rounded-lg border px-3 text-[13px] font-semibold whitespace-nowrap",
                  isActive
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icono nombre={section.icon} size={16} className={cn(isActive && "invert")} />
                  {section.label}
                  {section.protegido && <Candado className={cn(isActive && "invert")} />}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Candado({ className }: { className?: string }) {
  return (
    <>
      <Icono nombre="candado" size={12} className={className} />
      <span className="sr-only">(pide contraseña)</span>
    </>
  );
}
