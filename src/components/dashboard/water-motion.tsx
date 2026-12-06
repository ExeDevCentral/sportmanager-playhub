"use client";

/**
 * © 2025 Exequiel Echevarría — SportManager PlayHub
 * Sistema Cinético de Agua & Gotas (GSAP) para todos los Dashboards:
 *  - Efecto Gota (Stretchy Droplet Pill): borde líder 0.34s power3.out + cola viscosa (+45ms, 0.58s power3.inOut)
 *  - Onda de Gota al Contacto (Water Drop Ripple): anillo líquido concéntrico desde el cursor
 *  - Transición por Partes en 4 Olas de Agua con demoras calibradas:
 *      Ola 1 (0.00s): Mask Reveal del título + cabecera
 *      Ola 2 (0.10s): Gotas de tarjetas KPI + Count-Up numérico (0.95s) + llenado de barras
 *      Ola 3 (0.24s): Gráficos, grilla de calendario y paneles principales
 *      Ola 4 (0.36s): Cascada secuencial en filas de tabla
 */

import * as React from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  formatKpiInterpolated,
  parseKpiText,
  resolveDropletEdges,
  type LiquidBox,
} from "@/lib/water-math";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function isReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Dispara una onda concéntrica tipo gota de agua en las coordenadas exactas del clic.
 */
export function spawnWaterDropRipple(
  host: HTMLElement,
  clientX: number,
  clientY: number,
) {
  if (isReducedMotion()) return;
  const rect = host.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const computedPos = window.getComputedStyle(host).position;
  if (computedPos === "static") {
    host.style.position = "relative";
  }

  const x = clientX - rect.left;
  const y = clientY - rect.top;
  const size = Math.min(220, Math.max(rect.width, rect.height) * 1.15);

  const drop = document.createElement("span");
  drop.setAttribute("aria-hidden", "true");
  drop.style.position = "absolute";
  drop.style.left = `${x - size / 2}px`;
  drop.style.top = `${y - size / 2}px`;
  drop.style.width = `${size}px`;
  drop.style.height = `${size}px`;
  drop.style.borderRadius = "9999px";
  drop.style.pointerEvents = "none";
  drop.style.zIndex = "5";
  drop.style.background =
    "radial-gradient(circle, color-mix(in oklch, var(--primary) 34%, transparent) 0%, color-mix(in oklch, var(--primary) 14%, transparent) 48%, transparent 72%)";
  drop.style.border =
    "1px solid color-mix(in oklch, var(--primary) 42%, transparent)";

  host.appendChild(drop);

  gsap.fromTo(
    drop,
    { scale: 0.14, opacity: 0.72 },
    {
      scale: 1.85,
      opacity: 0,
      duration: 0.68,
      ease: "power2.out",
      onComplete: () => {
        drop.remove();
      },
    },
  );
}

/**
 * Indicador de gota elástica para listas verticales u horizontales (ej. Sidebar o TabsList).
 * Borde delantero: 0.34s power3.out | Borde trasero: demora 45ms + 0.58s power3.inOut (tensión superficial).
 */
export function useLiquidDropletIndicator(
  activeKey: string,
  axis: "x" | "y" = "y",
) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const dropletRef = React.useRef<HTMLSpanElement>(null);
  const itemRefs = React.useRef<Record<string, HTMLElement | null>>({});
  const stateRef = React.useRef<LiquidBox | null>(null);

  useIsoLayoutEffect(() => {
    const container = containerRef.current;
    const droplet = dropletRef.current;
    const target = itemRefs.current[activeKey];
    if (!container || !droplet) return;

    if (!target) {
      droplet.style.opacity = "0";
      return;
    }

    const measure = (): LiquidBox => {
      const cRect = container.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const left = tRect.left - cRect.left + container.scrollLeft;
      const top = tRect.top - cRect.top + container.scrollTop;
      const right = Math.max(0, container.scrollWidth - (left + tRect.width));
      const bottom = Math.max(0, container.scrollHeight - (top + tRect.height));
      return { top, right, bottom, left };
    };

    const paint = (box: LiquidBox) => {
      droplet.style.opacity = "1";
      droplet.style.top = `${box.top.toFixed(2)}px`;
      droplet.style.bottom = `${box.bottom.toFixed(2)}px`;
      droplet.style.left = `${box.left.toFixed(2)}px`;
      droplet.style.right = `${box.right.toFixed(2)}px`;
    };

    const to = measure();
    const st = stateRef.current;

    if (!st || isReducedMotion()) {
      stateRef.current = { ...to };
      paint(to);
    } else {
      const { lead, trail } = resolveDropletEdges(st, to, axis);
      gsap.killTweensOf(st);
      gsap.to(st, {
        [lead]: to[lead],
        ...(axis === "y"
          ? { left: to.left, right: to.right }
          : { top: to.top, bottom: to.bottom }),
        duration: 0.34,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
      gsap.to(st, {
        [trail]: to[trail],
        delay: 0.045,
        duration: 0.58,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
    }

    return () => {
      if (stateRef.current) gsap.killTweensOf(stateRef.current);
    };
  }, [activeKey, axis]);

  const registerItem = (key: string) => (el: HTMLElement | null) => {
    itemRefs.current[key] = el;
  };

  return { containerRef, dropletRef, registerItem };
}

/**
 * Selector segmentado de doble capa con `clip-path: inset(...) round ...` y física de gota líquida.
 */
export function LiquidPillSwitch<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel,
  className = "",
}: {
  items: readonly { id: T; label: React.ReactNode }[];
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const hostRef = React.useRef<HTMLDivElement>(null);
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const btnRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const stateRef = React.useRef<LiquidBox | null>(null);
  const [ready, setReady] = React.useState(false);

  useIsoLayoutEffect(() => {
    const host = hostRef.current;
    const overlay = overlayRef.current;
    const targetBtn = btnRefs.current[activeId];
    if (!host || !overlay || !targetBtn) return;

    const measure = (): LiquidBox => {
      const left = targetBtn.offsetLeft;
      const top = targetBtn.offsetTop;
      const right = Math.max(
        0,
        host.clientWidth - (left + targetBtn.offsetWidth),
      );
      const bottom = Math.max(
        0,
        host.clientHeight - (top + targetBtn.offsetHeight),
      );
      return { top, right, bottom, left };
    };

    const paint = (b: LiquidBox) => {
      overlay.style.clipPath = `inset(${Math.max(0, b.top).toFixed(2)}px ${Math.max(0, b.right).toFixed(2)}px ${Math.max(0, b.bottom).toFixed(2)}px ${Math.max(0, b.left).toFixed(2)}px round 6px)`;
    };

    const to = measure();
    const st = stateRef.current;

    if (!st || isReducedMotion()) {
      stateRef.current = { ...to };
      paint(to);
      if (!ready) setReady(true);
    } else {
      const { lead, trail } = resolveDropletEdges(st, to, "x");
      gsap.killTweensOf(st);
      gsap.to(st, {
        [lead]: to[lead],
        top: to.top,
        bottom: to.bottom,
        duration: 0.34,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
      gsap.to(st, {
        [trail]: to[trail],
        delay: 0.045,
        duration: 0.58,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
    }

    return () => {
      if (stateRef.current) gsap.killTweensOf(stateRef.current);
    };
  }, [activeId, items.length, ready]);

  return (
    <div
      ref={hostRef}
      role="group"
      aria-label={ariaLabel}
      className={`relative inline-flex shrink-0 items-center gap-0.5 select-none ${className}`}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            aria-pressed={active}
            onClick={(e) => {
              if (e.currentTarget.parentElement) {
                spawnWaterDropRipple(
                  e.currentTarget,
                  e.clientX,
                  e.clientY,
                );
              }
              onSelect(item.id);
            }}
            className={`relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1 overflow-hidden rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors sm:px-2.5 ${
              !ready && active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        );
      })}

      <div
        ref={overlayRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-20 flex items-center gap-0.5 bg-primary text-primary-foreground shadow-xs transition-opacity ${
          ready ? "opacity-100" : "opacity-0"
        }`}
        style={{ clipPath: "inset(0px 100% 0px 0px round 6px)" }}
      >
        {items.map((item) => (
          <span
            key={item.id}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap text-primary-foreground sm:px-2.5"
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Ejecuta la cascada por partes ("efecto agua") en 4 olas con demoras calibradas
 * sobre el contenedor activo de cualquiera de los 15 dashboards.
 */
function runFourWaveWaterCascade(root: HTMLElement): gsap.Context | null {
  if (isReducedMotion()) return null;

  return gsap.context(() => {
    const tl = gsap.timeline();

    // Limpia cualquier blur residual de salida
    tl.fromTo(
      root,
      { opacity: 0.25, filter: "blur(6px)" },
      {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
        duration: 0.22,
        ease: "power2.out",
        clearProps: "filter,transform",
      },
      0,
    );

    // OLA 1 (0.00s): Cresta de Agua — Mask Reveal en título h1 + subtítulo / barra estado
    const headings = gsap.utils.toArray<HTMLElement>("h1", root);
    if (headings.length > 0) {
      tl.fromTo(
        headings,
        {
          y: 22,
          opacity: 0,
          clipPath: "inset(0% 0% 100% 0%)",
        },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0% 0% -20% 0%)",
          duration: 0.52,
          ease: "power3.out",
          clearProps: "clipPath,transform,opacity",
        },
        0.02,
      );
    }

    // Clasificar todas las tarjetas [data-slot="card"] en Ola 2 (KPIs compactos) vs Ola 3 (Paneles profundos)
    const allCards = gsap.utils.toArray<HTMLElement>(
      '[data-slot="card"]',
      root,
    );
    const wave2KpiCards: HTMLElement[] = [];
    const wave3DeepCards: HTMLElement[] = [];

    for (const card of allCards) {
      const hasHeavyChild = Boolean(
        card.querySelector(
          'table, [data-slot="table"], .recharts-responsive-container, form, textarea',
        ),
      );
      if (!hasHeavyChild && card.offsetHeight < 210) {
        wave2KpiCards.push(card);
      } else {
        wave3DeepCards.push(card);
      }
    }

    // OLA 2 (+0.10s, stagger 0.055s): Gotas KPI Superiores + Count-Up + Barras de Nivel
    if (wave2KpiCards.length > 0) {
      tl.fromTo(
        wave2KpiCards,
        {
          opacity: 0,
          y: 16,
          scale: 0.972,
          filter: "blur(4px)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.48,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform,opacity,filter",
        },
        0.1,
      );
    }

    // Count-Up sincronizado en números grandes de KPIs (.tabular-nums dentro de cards)
    const kpiNumbers = gsap.utils
      .toArray<HTMLElement>('[data-slot="card"] .tabular-nums', root)
      .filter((el) => {
        if (el.closest("table, tbody, thead")) return false;
        if (el.children.length > 0) return false;
        const fs = Number.parseFloat(window.getComputedStyle(el).fontSize || "0");
        return fs >= 17;
      })
      .slice(0, 16);

    kpiNumbers.forEach((el, idx) => {
      const finalRaw = el.dataset.waterFinal ?? el.textContent ?? "";
      el.dataset.waterFinal = finalRaw;
      const parsed = parseKpiText(finalRaw);
      if (!parsed) return;

      const state = { v: 0 };
      gsap.to(state, {
        v: parsed.target,
        delay: 0.12 + idx * 0.035,
        duration: 0.92,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = formatKpiInterpolated(parsed, state.v);
        },
        onComplete: () => {
          el.textContent = finalRaw;
        },
      });
    });

    // Barras de ocupación / progreso llenándose como nivel de agua
    const meters = gsap.utils.toArray<HTMLElement>(
      '[role="progressbar"] > div',
      root,
    );
    if (meters.length > 0) {
      tl.fromTo(
        meters,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 0.85,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        },
        0.18,
      );
    }

    // OLA 3 (+0.24s, stagger 0.085s): Gráficos, Tablas y Paneles Principales
    if (wave3DeepCards.length > 0) {
      tl.fromTo(
        wave3DeepCards,
        {
          opacity: 0,
          y: 22,
          filter: "blur(5px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.56,
          stagger: 0.085,
          ease: "power3.out",
          clearProps: "transform,opacity,filter",
        },
        0.24,
      );
    }

    // OLA 4 (+0.36s, stagger 0.032s): Ondulación Secuencial en Filas de Tabla
    const rows = gsap.utils
      .toArray<HTMLElement>('tbody [data-slot="table-row"]', root)
      .slice(0, 14);
    if (rows.length > 0) {
      tl.fromTo(
        rows,
        { opacity: 0, y: 8, x: -5 },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: 0.38,
          stagger: 0.032,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
        0.36,
      );
    }
  }, root);
}

/**
 * Envuelve `<main>` del Dashboard de SportManager para orquestar:
 *  - Disolución líquida blur(7px) al navegar entre rutas `/dashboard/*`
 *  - Cascada de 4 olas con demoras ("efecto agua") en los 15 dashboards y sub-tabs
 *  - Efecto gota al hacer clic en tarjetas y controles interactivos
 */
export function DashboardWaterStage({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const stageRef = React.useRef<HTMLDivElement>(null);

  // Disolución de salida rápida (0.15s blur) al pulsar links hacia otra ruta del dashboard
  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (isReducedMotion()) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="/dashboard"]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank") return;

      const hrefPath = anchor.getAttribute("href")?.split("?")[0]?.split("#")[0];
      if (!hrefPath || hrefPath === pathname) return;

      const stage = stageRef.current;
      if (!stage) return;

      gsap.killTweensOf(stage);
      gsap.to(stage, {
        opacity: 0.14,
        filter: "blur(7px)",
        y: 5,
        duration: 0.15,
        ease: "power2.in",
      });
    };

    document.addEventListener("click", onDocClick, true);
    return () => document.removeEventListener("click", onDocClick, true);
  }, [pathname]);

  // Ejecuta las 4 olas al entrar a cada ruta de dashboard y al cambiar de TabsContent
  useIsoLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let ctx = runFourWaveWaterCascade(stage);

    // Si dentro de un dashboard se cambia una pestaña Radix TabsContent, anima el nuevo panel en olas
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (
          m.type === "attributes" &&
          m.attributeName === "data-state" &&
          m.target instanceof HTMLElement &&
          m.target.dataset.slot === "tabs-content" &&
          m.target.dataset.state === "active"
        ) {
          ctx?.revert();
          ctx = runFourWaveWaterCascade(m.target);
          break;
        }
      }
    });

    observer.observe(stage, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-state"],
    });

    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, [pathname]);

  // Onda de gota táctil al hacer clic en tarjetas KPI o botones de pestaña
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const interactiveCard = target.closest(
      '[data-slot="card"], [data-water-drop]',
    ) as HTMLElement | null;
    if (!interactiveCard) return;
    // Evitar ondas molestas cuando el usuario escribe en un input o select dentro de un formulario
    if (target.closest("input, textarea, select, [role='combobox']")) return;
    spawnWaterDropRipple(interactiveCard, e.clientX, e.clientY);
  };

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      className="will-change-[opacity,filter]"
    >
      {children}
    </div>
  );
}
