import { useLocation } from "react-router";
import { PageHeader } from "../components/PageHeader";
import { ProtectedSection } from "../components/ProtectedSection";
import { ADMIN_SECTIONS } from "../navigation";

/** Lugar de las secciones que todavía no se construyen, para que el menú ya funcione. */
export function PendingPage() {
  const { pathname } = useLocation();
  const section = ADMIN_SECTIONS.find(({ path }) => pathname.startsWith(`/admin/${path}`));
  if (!section) return null;

  const contenido = (
    <>
      <PageHeader area={section.area} title={section.label} />
      <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm font-medium text-zinc-600">
        Esta sección se construye en la siguiente entrega.
      </p>
    </>
  );
  return section.protegido ? <ProtectedSection>{contenido}</ProtectedSection> : contenido;
}
