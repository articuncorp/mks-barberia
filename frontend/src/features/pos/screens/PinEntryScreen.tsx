import { LARGO_PIN, MAX_INTENTOS_PIN, type Barbero } from "@mks/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useState } from "react";
import { entrarConPin } from "@/services/auth.service";
import { Icono } from "@/shared/components/Assets";
import { Button } from "@/shared/components/Button";
import { NumericKeypad } from "@/shared/components/NumericKeypad";
import { TopBar } from "@/shared/components/TopBar";
import { PinDots } from "../components/PinDots";
import { BARBEROS_KEY } from "../hooks/useBarberos";
import { nombreVisible } from "../nombreVisible";

interface PinEntryScreenProps {
  barbero: Barbero;
  onSuccess: () => void;
  onCancel: () => void;
}

export function PinEntryScreen({ barbero, onSuccess, onCancel }: PinEntryScreenProps) {
  const queryClient = useQueryClient();
  const [pin, setPin] = useState("");
  const [failures, setFailures] = useState(0);

  const login = useMutation({
    mutationFn: () => entrarConPin(barbero.id, pin),
    onSuccess: (resultado) => {
      if (resultado.ok) {
        onSuccess();
        return;
      }
      setPin("");
      setFailures((count) => count + 1);
      // Para que la lista muestre "PIN bloqueado" al regresar.
      if (resultado.bloqueado) void queryClient.invalidateQueries({ queryKey: BARBEROS_KEY });
    },
  });

  const rejected = login.data?.ok === false ? login.data : null;
  const isLocked = barbero.pinBloqueado || rejected?.bloqueado === true;
  const isKeypadDisabled = isLocked || login.isPending;
  const canSubmit = pin.length === LARGO_PIN && !isKeypadDisabled;

  let errorMessage: string | null = null;
  if (login.isError) errorMessage = "No se pudo revisar el PIN. Intenta de nuevo.";
  else if (rejected)
    errorMessage = `PIN incorrecto. Intento ${rejected.intentos} de ${MAX_INTENTOS_PIN}.`;

  const addDigit = (digit: string) => {
    if (isKeypadDisabled) return;
    login.reset(); // quita el error anterior
    setPin((current) => (current.length < LARGO_PIN ? current + digit : current));
  };

  const deleteDigit = () => {
    if (!isKeypadDisabled) setPin((current) => current.slice(0, -1));
  };

  // Teclado físico, para usarlo también en laptop.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^[0-9]$/.test(event.key)) addDigit(event.key);
    else if (event.key === "Backspace") deleteDigit();
    else if (event.key === "Enter" && canSubmit) {
      event.preventDefault();
      login.mutate();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <TopBar actionLabel="Cambiar de barbero" onAction={onCancel} />

      <main className="mks-screen-transition mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 pt-5 pb-16 md:px-9 md:pt-8">
        <div className="flex w-full max-w-[898px] flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white md:min-h-[560px] md:flex-row lg:min-h-[588px]">
          <section className="flex w-full flex-col justify-center gap-3.5 bg-zinc-900 p-6 text-zinc-200 md:w-[330px] md:gap-[18px] md:p-8 lg:w-[370px] lg:p-9">
            <div className="flex items-center gap-3.5 md:flex-col md:items-start md:gap-[18px]">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-zinc-600 md:size-[68px]">
                <Icono nombre="perfil-invertido" />
              </div>
              <div className="flex flex-col gap-1 md:gap-3">
                <p className="text-[11px] font-bold tracking-[1.2px] md:text-xs">
                  BARBERO SELECCIONADO
                </p>
                <h1 className="text-[26px] leading-tight font-bold text-white md:text-[34px]">
                  {nombreVisible(barbero)}
                </h1>
              </div>
            </div>

            <p className="text-[15px] leading-snug font-medium md:text-lg">
              {isLocked
                ? "El acceso de este perfil está bloqueado."
                : `Ingresa tu PIN de ${LARGO_PIN} dígitos para abrir tu sesión.`}
            </p>

            {/* La key reinicia la animación en cada fallo. */}
            <div key={failures} className={failures > 0 ? "mks-shake" : undefined}>
              <PinDots filled={pin.length} disabled={isLocked} />
            </div>

            <div role="alert" className="min-h-16 w-full md:min-h-[82px]">
              {isLocked ? (
                <div className="mks-item-enter flex flex-col gap-1 rounded-[10px] border border-zinc-500 bg-zinc-800 p-3">
                  <p className="text-[10px] font-bold tracking-[0.9px] text-zinc-300">
                    ACCESO BLOQUEADO
                  </p>
                  <p className="text-[13px] leading-snug font-semibold text-white">
                    PIN bloqueado tras {MAX_INTENTOS_PIN} intentos fallidos. Pide al dueño
                    desbloquearlo.
                  </p>
                </div>
              ) : (
                errorMessage && (
                  <p className="mks-item-enter rounded-[10px] border border-zinc-600 bg-zinc-800 px-3 py-2.5 text-[13px] font-semibold text-zinc-100">
                    {errorMessage}
                  </p>
                )
              )}
            </div>
          </section>

          <section className="flex flex-1 flex-col items-center justify-center p-5 sm:p-6">
            <div className="flex w-full max-w-[416px] flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <h2 className="text-[22px] font-bold md:text-[25px]">
                  {isLocked ? "Acceso bloqueado" : "Ingresa tu PIN"}
                </h2>
                <p className="text-[13px] font-medium text-zinc-600">
                  {isLocked
                    ? "El dueño lo desbloquea desde su panel."
                    : "Si lo olvidaste, pide al dueño que lo restablezca."}
                </p>
              </div>

              <NumericKeypad
                onDigit={addDigit}
                onDelete={deleteDigit}
                disabled={isKeypadDisabled}
              />

              <Button
                size="lg"
                disabled={!canSubmit}
                onClick={() => login.mutate()}
                className="h-[50px] w-full"
              >
                {isLocked ? "PIN bloqueado" : login.isPending ? "Entrando…" : "Ingresar"}
              </Button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
