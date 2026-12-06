"use client";

/**
 * © 2025 Exequiel Echevarría — SportManager PlayHub
 * Sistema Cinético de Agua & Gotas (GSAP) para todos los Dashboards:
 *  - Efecto Gota (Stretchy Droplet Pill): borde líder 0.32s power3.out + cola viscosa (+50ms, 0.56s power3.inOut)
 *  - Onda de Gota al Contacto (Water Drop Ripple): anillo líquido concéntrico desde el cursor
 *  - LiquidCountUp React-safe: nunca queda trabado en 0 ante cargas asíncronas
 *  - LiquidDetailStage: transición fluida blur(5px) + cascada ordenada al cambiar de ficha/detalle
 *  - Cascada ordenada en 4 Olas de Agua con detección de contenido asíncrono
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
 * Onda concéntrica tipo gota de agua en el punto exacto del clic.
 */
export function spawnWaterDropRipple(
  host: HTMLElement,
  clientX: number,
  clientY: number,
) {
  if (isReducedMotion()) return;
  const rect = host.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  if (window.getComputedStyle(host).position === "static") {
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
 * Contador numérico React-safe con Count-Up GSAP (0.9s power2.out).
 * Reacciona limpiamente a cargas asíncronas (0 -> valor real) y garantiza texto exacto al completar o cancelar.
 */
export function LiquidCountUp({
  value,
  className = "",
  duration = 0.9,
}: {
  value: string;
  className?: string;
  duration?: number;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const prevRef = React.useRef<{ prefix: string; suffix: string; num: number } | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const parsed = parseKpiText(value);
    if (!parsed || isReducedMotion()) {
      el.textContent = value;
      prevRef.current = parsed
        ? { prefix: parsed.prefix, suffix: parsed.suffix, num: parsed.target }
        : null;
      return;
    }

    const prev = prevRef.current;
    const sameUnit =
      prev !== null && prev.prefix === parsed.prefix && prev.suffix === parsed.suffix;
    const fromVal = sameUnit ? prev.num : 0;
    prevRef.current = { prefix: parsed.prefix, suffix: parsed.suffix, num: parsed.target };

    if (parsed.target === 0 && fromVal === 0) {
      el.textContent = value;
      return;
    }
    if (sameUnit && fromVal === parsed.target) {
      el.textContent = value;
      return;
    }

    const state = { v: fromVal };
    const tween = gsap.to(state, {
      v: parsed.target,
      duration,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = formatKpiInterpolated(parsed, state.v);
      },
      onComplete: () => {
        el.textContent = value;
      },
    });

    return () => {
      tween.kill();
      el.textContent = value;
    };
  }, [value, duration]);

  return (
    <span ref={ref} data-liquid-counter="react" className={`tabular-nums ${className}`}>
      {value}
    </span>
  );
}

/**
 * Indicador de gota elástica alineado al píxel con top/left/width/height + ResizeObserver.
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
      const w = Math.max(0, container.scrollWidth - box.left - box.right);
      const h = Math.max(0, container.scrollHeight - box.top - box.bottom);
      droplet.style.opacity = "1";
      droplet.style.margin = "0px";
      droplet.style.top = `${box.top.toFixed(2)}px`;
      droplet.style.left = `${box.left.toFixed(2)}px`;
      droplet.style.width = `${w.toFixed(2)}px`;
      droplet.style.height = `${h.toFixed(2)}px`;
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
        duration: 0.32,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
      gsap.to(st, {
        [trail]: to[trail],
        delay: 0.05,
        duration: 0.56,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
    }

    const resync = () => {
      const next = measure();
      stateRef.current = { ...next };
      paint(next);
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resync) : null;
    ro?.observe(container);
    ro?.observe(target);

    return () => {
      ro?.disconnect();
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
  radiusPx = 6,
  pillBgClass = "bg-primary",
  pillTextClass = "text-primary-foreground",
}: {
  items: readonly { id: T; label: React.ReactNode }[];
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel?: string;
  className?: string;
  radiusPx?: number;
  pillBgClass?: string;
  pillTextClass?: string;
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
      const right = Math.max(0, host.clientWidth - (left + targetBtn.offsetWidth));
      const bottom = Math.max(0, host.clientHeight - (top + targetBtn.offsetHeight));
      return { top, right, bottom, left };
    };

    const paint = (b: LiquidBox) => {
      overlay.style.clipPath = `inset(${Math.max(0, b.top).toFixed(2)}px ${Math.max(0, b.right).toFixed(2)}px ${Math.max(0, b.bottom).toFixed(2)}px ${Math.max(0, b.left).toFixed(2)}px round ${radiusPx}px)`;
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
        duration: 0.32,
        ease: "power3.out",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
      gsap.to(st, {
        [trail]: to[trail],
        delay: 0.05,
        duration: 0.56,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => paint(st),
      });
    }

    const resync = () => {
      const next = measure();
      stateRef.current = { ...next };
      paint(next);
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resync) : null;
    ro?.observe(host);

    return () => {
      ro?.disconnect();
      if (stateRef.current) gsap.killTweensOf(stateRef.current);
    };
  }, [activeId, items.length, radiusPx, ready]);

  return (
    <div
      ref={hostRef}
      role="group"
      aria-label={ariaLabel}
      className={`relative inline-flex shrink-0 flex-wrap items-center gap-0.5 select-none ${className}`}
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
              spawnWaterDropRipple(e.currentTarget, e.clientX, e.clientY);
              onSelect(item.id);
            }}
            className={`relative z-10 inline-flex shrink-0 cursor-pointer items-center gap-1 overflow-hidden rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors sm:px-2.5 ${
              !ready && active
                ? `${pillBgClass} ${pillTextClass} shadow-xs`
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
        className={`pointer-events-none absolute inset-0 z-20 flex flex-wrap items-center gap-0.5 ${pillBgClass} ${pillTextClass} shadow-xs transition-opacity ${
          ready ? "opacity-100" : "opacity-0"
        }`}
        style={{ clipPath: `inset(0px 100% 0px 0px round ${radiusPx}px)` }}
      >
        {items.map((item) => (
          <span
            key={item.id}
            className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap sm:px-2.5 ${pillTextClass}`}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Contenedor para paneles detalle (ej. Ficha 360° en Clientes):
 * al cambiar de selección, limpia con blur suave y despliega todos los bloques internos en orden.
 */
export function LiquidDetailStage({
  activeKey,
  children,
  className = "",
}: {
  activeKey: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || isReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      const cards = gsap.utils.toArray<HTMLElement>('[data-slot="card"]', el);
      const stats = gsap.utils.toArray<HTMLElement>('[data-water-stat="true"]', el);
      const meters = gsap.utils.toArray<HTMLElement>('[data-water-meter="true"]', el);
      const rows = gsap.utils
        .toArray<HTMLElement>('tbody [data-slot="table-row"]', el)
        .slice(0, 12);

      tl.fromTo(
        el,
        { opacity: 0.35, filter: "blur(5px)" },
        {
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.2,
          ease: "power2.out",
          clearProps: "filter",
        },
        0,
      );

      if (cards.length > 0) {
        tl.fromTo(
          cards,
          { opacity: 0, y: 14, filter: "blur(4px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.44,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity,filter",
          },
          0.03,
        );
      }

      if (meters.length > 0) {
        tl.fromTo(
          meters,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            duration: 0.72,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.12,
        );
      }

      if (stats.length > 0) {
        tl.fromTo(
          stats,
          { opacity: 0, y: 10, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0.14,
        );
      }

      if (rows.length > 0) {
        tl.fromTo(
          rows,
          { opacity: 0, y: 7, x: -4 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            duration: 0.34,
            stagger: 0.03,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0.26,
        );
      }
    }, el);

    return () => ctx.revert();
  }, [activeKey]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Ejecuta la cascada ordenada en 4 olas de agua sobre un contenedor de dashboard.
 * Jamás sobreescribe contadores React (`data-liquid-counter="react"`) ni valores en 0 durante carga.
 */
function runFourWaveWaterCascade(root: HTMLElement): gsap.Context | null {
  if (isReducedMotion()) return null;

  const counterTweens: gsap.core.Tween[] = [];

  const ctx = gsap.context(() => {
    const tl = gsap.timeline();

    tl.fromTo(
      root,
      { opacity: 0.28, filter: "blur(6px)" },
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

    // OLA 1 (0.00s): Mask Reveal del título h1
    const headings = gsap.utils.toArray<HTMLElement>("h1", root);
    if (headings.length > 0) {
      tl.fromTo(
        headings,
        {
          y: 20,
          opacity: 0,
          clipPath: "inset(0% 0% 100% 0%)",
        },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0% 0% -20% 0%)",
          duration: 0.5,
          ease: "power3.out",
          clearProps: "clipPath,transform,opacity",
        },
        0.02,
      );
    }

    // Clasificar tarjetas en orden visual exacto de lectura: Ola 2 (KPIs compactos) vs Ola 3 (Paneles profundos)
    const allCards = gsap.utils.toArray<HTMLElement>('[data-slot="card"]', root);
    const wave2KpiCards: HTMLElement[] = [];
    const wave3DeepCards: HTMLElement[] = [];

    for (const card of allCards) {
      const explicitWave = card.dataset.waterWave;
      if (explicitWave === "2") {
        wave2KpiCards.push(card);
        continue;
      }
      if (explicitWave === "3") {
        wave3DeepCards.push(card);
        continue;
      }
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

    // OLA 2 (+0.09s, stagger 0.055s): Gotas KPI Superiores
    if (wave2KpiCards.length > 0) {
      tl.fromTo(
        wave2KpiCards,
        {
          opacity: 0,
          y: 15,
          scale: 0.976,
          filter: "blur(4px)",
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.46,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform,opacity,filter",
        },
        0.09,
      );
    }

    // Count-Up seguro solo para KPIs estáticos SSR (> 0) que no usan <LiquidCountUp />
    const kpiNumbers = gsap.utils
      .toArray<HTMLElement>('[data-slot="card"] .tabular-nums', root)
      .filter((el) => {
        if (el.dataset.liquidCounter === "react") return false;
        if (el.querySelector('[data-liquid-counter="react"]')) return false;
        if (el.closest("table, tbody, thead")) return false;
        if (el.children.length > 0) return false;
        const fs = Number.parseFloat(window.getComputedStyle(el).fontSize || "0");
        return fs >= 17;
      })
      .slice(0, 16);

    kpiNumbers.forEach((el, idx) => {
      const original = el.textContent ?? "";
      const parsed = parseKpiText(original);
      // Nunca animar desde/hacia 0 para evitar pisar datos asíncronos pendientes
      if (!parsed || parsed.target <= 0) return;

      const state = { v: 0 };
      const tw = gsap.to(state, {
        v: parsed.target,
        delay: 0.11 + idx * 0.035,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = formatKpiInterpolated(parsed, state.v);
        },
        onComplete: () => {
          el.textContent = original;
        },
      });
      counterTweens.push(tw);
    });

    // Barras de ocupación / confiabilidad llenándose como nivel de agua
    const meters = gsap.utils.toArray<HTMLElement>(
      '[role="progressbar"] > div, [data-water-meter="true"]',
      root,
    );
    if (meters.length > 0) {
      tl.fromTo(
        meters,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 0.82,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        },
        0.16,
      );
    }

    // OLA 3 (+0.22s, stagger 0.08s): Gráficos, Directorio y Paneles Profundos
    if (wave3DeepCards.length > 0) {
      tl.fromTo(
        wave3DeepCards,
        {
          opacity: 0,
          y: 20,
          filter: "blur(5px)",
        },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.54,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity,filter",
        },
        0.22,
      );
    }

    // OLA 4 (+0.34s, stagger 0.03s): Ítems de lista y filas de tabla en orden vertical
    const rows = gsap.utils
      .toArray<HTMLElement>(
        '[data-water-row="true"], tbody [data-slot="table-row"]',
        root,
      )
      .slice(0, 16);
    if (rows.length > 0) {
      tl.fromTo(
        rows,
        { opacity: 0, y: 8, x: -4 },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration: 0.36,
          stagger: 0.03,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
        0.34,
      );
    }
  }, root);

  const origRevert = ctx.revert.bind(ctx);
  ctx.revert = () => {
    counterTweens.forEach((t) => {
      t.progress(1);
      t.kill();
    });
    return origRevert();
  };

  return ctx;
}

/**
 * Envuelve `<main>` del Dashboard de SportManager para orquestar:
 *  - Disolución líquida blur(7px) al navegar entre rutas `/dashboard/*`
 *  - Cascada ordenada de 4 olas en los 15 dashboards, sub-tabs y bloques asíncronos post-loading
 *  - Efecto gota táctil al pulsar tarjetas y pestañas
 */
export function DashboardWaterStage({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const stageRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (isReducedMotion()) return;
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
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

  useIsoLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let ctx = runFourWaveWaterCascade(stage);
    const animatedAsyncNodes = new WeakSet<Element>();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        // Caso A: Cambio de pestaña Radix TabsContent
        if (
          m.type === "attributes" &&
          m.attributeName === "data-state" &&
          m.target instanceof HTMLElement &&
          m.target.dataset.slot === "tabs-content" &&
          m.target.dataset.state === "active"
        ) {
          ctx?.revert();
          ctx = runFourWaveWaterCascade(m.target);
          return;
        }
        // Caso B: Contenido asíncrono que aparece tras finalizar un spinner (ej. Clientes)
        if (m.type === "childList" && m.addedNodes.length > 0) {
          for (const node of Array.from(m.addedNodes)) {
            if (!(node instanceof HTMLElement)) continue;
            const asyncRoot = node.matches('[data-water-async-content="true"]')
              ? node
              : node.querySelector<HTMLElement>('[data-water-async-content="true"]');
            if (asyncRoot && !animatedAsyncNodes.has(asyncRoot)) {
              animatedAsyncNodes.add(asyncRoot);
              runFourWaveWaterCascade(asyncRoot);
              return;
            }
          }
        }
      }
    });

    observer.observe(stage, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-state"],
    });

    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, [pathname]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const interactiveCard = target.closest(
      '[data-slot="card"], [data-water-drop]',
    ) as HTMLElement | null;
    if (!interactiveCard) return;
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
