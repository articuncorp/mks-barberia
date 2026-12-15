import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";
import { Button } from "@/shared/components/Button";
import { TextField } from "@/shared/components/TextField";
import { useOwnerLogin, useOwnerSession } from "../hooks/useOwnerSession";

export function OwnerLoginPage() {
  const navigate = useNavigate();
  const sesion = useOwnerSession();
  const login = useOwnerLogin();
  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");

  if (sesion.data) return <Navigate to="/admin" replace />;

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    login.mutate(
      { usuario, contrasena },
      {
        onSuccess: (resultado) => {
          if (resultado.ok) navigate("/admin", { replace: true });
          else setContrasena("");
        },
      },
    );
  };

  const resultado = login.data;
  const error = login.isError
    ? "No se pudo iniciar sesión. Revisa el internet."
    : resultado && !resultado.ok
      ? resultado.bloqueado
        ? "La cuenta quedó bloqueada por intentos fallidos. Pide al equipo de soporte que la restablezca."
        : `Usuario o contraseña incorrectos. Te quedan ${resultado.intentosRestantes} intentos.`
      : null;

  return (
    <main className="grid min-h-dvh place-items-center bg-zinc-100 p-4 md:p-6">
      <form
        onSubmit={enviar}
        className="mks-screen-transition flex w-full max-w-[448px] flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 md:p-8"
      >
        <p className="text-xs font-bold text-zinc-600">MKS BARBERSHOP</p>
        <h1 className="text-[28px] leading-tight font-bold">Inicio de sesión del dueño</h1>
        <p className="text-[13px] font-medium text-zinc-600">
          Accede al panel de administración de Sucursal Principal.
        </p>
        <div className="flex flex-col gap-3">
          <TextField
            label="Usuario"
            autoComplete="username"
            autoCapitalize="none"
            placeholder="Escribe tu usuario"
            required
            value={usuario}
            onChange={(event) => setUsuario(event.target.value)}
          />
          <TextField
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña"
            required
            value={contrasena}
            onChange={(event) => setContrasena(event.target.value)}
            aria-invalid={!!error}
          />
        </div>
        {error && (
          <p role="alert" className="text-xs font-semibold">
            {error}
          </p>
        )}
        <Button type="submit" size="xs" disabled={login.isPending} className="w-full">
          {login.isPending ? "Verificando…" : "Iniciar sesión"}
        </Button>
        <Button variant="ghost" size="xs" onClick={() => navigate("/")} className="self-start">
          Volver a Lista de Barberos
        </Button>
      </form>
    </main>
  );
}
