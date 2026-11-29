"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw, Volleyball } from "lucide-react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[SportManager/PlayHub] Unhandled route error:", error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#0d1713] px-5 py-16 text-white"
    >
      <div className="marketing-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(201,243,106,0.12),transparent_55%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-white/12 bg-[#13221c]/90 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#c9f36a] text-[#0d1713]">
              <Volleyball className="size-4" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              SportManager<span className="text-[#c9f36a]">/PlayHub</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ead89b]">
            <AlertTriangle className="size-3" aria-hidden="true" />
            Tiempo fuera
          </span>
        </div>

        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#c9f36a]">
          Error en la jugada
        </p>
        <h1 className="mt-2 font-[var(--font-heading)] text-4xl font-semibold uppercase leading-[0.95] tracking-tight sm:text-5xl">
          Algo se salió de la cancha.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-white/65">
          Ocurrió un inconveniente inesperado al cargar esta pantalla. Tus reservas y datos del
          complejo siguen intactos. Podés reintentar ahora mismo o volver al inicio.
        </p>

        {error.digest ? (
          <p className="mt-4 rounded-xl border border-white/10 bg-black/25 px-3 py-2 font-mono text-xs text-white/50">
            Código de incidente: <span className="text-white/80">{error.digest}</span>
          </p>
        ) : null}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="marketing-btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reintentar
          </button>
          <Link
            href="/"
            className="marketing-btn-secondary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
