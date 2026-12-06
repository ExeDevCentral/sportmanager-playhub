"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_GROUPS } from "./nav-config";
import {
  spawnWaterDropRipple,
  useLiquidDropletIndicator,
} from "./water-motion";
import type { DemoRole } from "@/lib/auth/demo-account";

export function SidebarContent({
  role,
  onNavigate,
}: {
  role?: DemoRole;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  const groups =
    role === "platform"
      ? NAV_GROUPS.filter((g) => g.items.some((item) => item.roles?.includes("platform"))).map((group) => ({
          ...group,
          items: group.items.filter((item) => item.roles?.includes("platform")),
        }))
      : role
        ? NAV_GROUPS.map((group) => ({
            ...group,
            items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
          })).filter((g) => g.items.length > 0)
        : NAV_GROUPS;

  const allItems = groups.flatMap((g) => g.items);
  const activeHref =
    allItems.find((item) =>
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href),
    )?.href ?? "";

  const { containerRef, dropletRef, registerItem } = useLiquidDropletIndicator(
    activeHref,
    "y",
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">
          S
        </span>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">SportManager</span>
          <span className="text-[11px] text-muted-foreground">Gestión deportiva</span>
        </div>
      </div>

      <nav ref={containerRef} className="relative flex-1 overflow-y-auto px-3 py-4">
        {/* Gota líquida elástica vertical alineada al píxel (top/left/width/height + ResizeObserver) */}
        <span
          ref={dropletRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 m-0 rounded-lg bg-primary/18 ring-1 ring-primary/35 shadow-[0_0_18px_var(--dashboard-glow,transparent)] opacity-0 will-change-[top,height]"
        />

        {groups.map((group) => (
          <div key={group.label} className="relative z-10 mb-5">
            <p className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {group.label}
            </p>
            <ul className="grid gap-0.5">
              {group.items.map((item) => {
                const active = item.href === activeHref;
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      ref={registerItem(item.href)}
                      href={item.href}
                      onClick={(e) => {
                        spawnWaterDropRipple(
                          e.currentTarget,
                          e.clientX,
                          e.clientY,
                        );
                        onNavigate?.();
                      }}
                      className={cn(
                        "relative overflow-hidden flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                        active
                          ? "font-semibold text-emerald-900 dark:text-primary"
                          : "text-muted-foreground hover:bg-accent/55 hover:text-foreground",
                      )}
                    >
                      <Icon className="relative z-10 size-4 shrink-0" />
                      <span className="relative z-10 flex-1 truncate">{item.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer de navegación rápida para evaluación de portafolio */}
      <div className="border-t bg-muted/20 p-3">
        <div className="grid gap-1">
          <Link
            href="/reservar"
            target="_blank"
            onClick={onNavigate}
            className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-500/10 dark:text-emerald-300"
          >
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Portal de Jugadores
            </span>
            <span className="text-[10px] opacity-60">↗</span>
          </Link>
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <span>Sitio Web / Landing</span>
            <span className="text-[10px] opacity-60">←</span>
          </Link>
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-border/40 px-2 pt-2 text-[10px] text-muted-foreground">
          <span>SportManager v1.2</span>
          <span className="font-semibold text-emerald-700 dark:text-primary">Demo Activa</span>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ role, className }: { role?: DemoRole; className?: string }) {
  return (
    <aside className={cn("w-60 shrink-0 border-r bg-card", className)}>
      <SidebarContent role={role} />
    </aside>
  );
}