import Link from "next/link";
import { ArrowLeft, CalendarDays, Volleyball } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-[#0d1713] px-5 py-16 text-white"
    >
      <div className="marketing-grid pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
      <div
        className="marketing-court pointer-events-none absolute left-1/2 top-1/2 hidden h-[480px] w-[860px] -translate-x-1/2 -translate-y-1/2 -rotate-6 opacity-[0.12] md:block"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-white/12 bg-[#13221c]/90 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-10">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-[#c9f36a]/30 bg-[#c9f36a]/10 px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#c9f36a]">
          <Volleyball className="size-3.5" aria-hidden="true" />
          Fuera de línea · 404
        </div>

        <p
          aria-hidden="true"
          className="font-[var(--font-heading)] text-7xl font-bold leading-none tracking-tight text-white tabular-nums sm:text-8xl"
        >
          4<span className="text-[#c9f36a]">0</span>4
        </p>

        <h1 className="mt-4 font-[var(--font-heading)] text-3xl font-semibold uppercase leading-tight tracking-tight sm:text-4xl">
          Esta cancha no existe en el tablero.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/65">
          La ruta que buscaste cambió o nunca estuvo habilitada. Volvé al inicio o reservá un turno
          disponible ahora mismo.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/reservar"
            className="marketing-btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm"
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            Reservar cancha
          </Link>
          <Link
            href="/"
            className="marketing-btn-secondary inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
