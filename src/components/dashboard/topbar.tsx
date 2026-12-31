"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Crown,
  ExternalLink,
  Globe2,
  Home,
  LogOut,
  Menu,
  UserCog,
  Volleyball,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { signOut, setDemoRole } from "@/lib/auth/actions";
import { DEMO_ROLE_LABEL, DEMO_ROLE_SHORT, type DemoRole } from "@/lib/auth/demo-account";
import { SidebarContent } from "./sidebar";
import { DASHBOARD_THEMES, useDashboardTheme } from "./dashboard-theme";

export type TopbarUser = {
  name: string;
  email?: string;
  avatarUrl?: string;
};

export function Topbar({
  user,
  demo,
  role,
}: {
  user: TopbarUser | null;
  demo: boolean;
  role?: DemoRole;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { theme, setTheme } = useDashboardTheme();
  const initials = (user?.name ?? "DE")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const rawDate = new Date().toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const today = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

  return (
    <>
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2.5 border-b bg-background/95 px-4 backdrop-blur lg:px-6">
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="shrink-0 lg:hidden" aria-label="Abrir menú">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-60 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
          <SheetTitle className="sr-only">Navegación</SheetTitle>
          <SidebarContent role={role} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {(demo || role) && (
        <div className="flex shrink-0 items-center gap-2 text-xs">
          {demo && (
            <span
              title="Modo demo · datos simulados"
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 text-muted-foreground"
            >
              <span className="size-1.5 rounded-full bg-[var(--dashboard-attention)]" />
              <span>Demo</span>
            </span>
          )}
          {demo && role && <span className="text-border select-none">/</span>}
          {role && (
            <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 font-medium text-foreground">
              {role === "owner" ? (
                <Crown className="size-3 text-primary" />
              ) : role === "platform" ? (
                <Globe2 className="size-3 text-primary" />
              ) : (
                <UserCog className="size-3 text-muted-foreground" />
              )}
              <span>{DEMO_ROLE_SHORT[role]}</span>
              <span className="hidden font-normal text-muted-foreground xl:inline">
                ·{" "}
                {role === "owner"
                  ? "Acceso total"
                  : role === "platform"
                    ? "Red global"
                    : "Turnos y caja"}
              </span>
            </span>
          )}
        </div>
      )}

      <span className="hidden whitespace-nowrap text-xs font-medium text-muted-foreground 2xl:inline-block">
        {today}
      </span>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <Link
          href="/reservar"
          target="_blank"
          className="sport-btn-outline hidden xl:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 py-1.5 text-xs"
          title="Abrir portal de reservas para jugadores"
        >
          <Volleyball className="size-3.5 text-[color:var(--dashboard-positive)]" />
          <span>Canchas Online</span>
          <ExternalLink className="size-3 opacity-55" />
        </Link>

        <Link
          href="/"
          className="sport-btn-outline hidden 2xl:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground"
          title="Volver a la página principal del club"
        >
          <Home className="size-3.5" />
          <span>Club Web</span>
        </Link>

        <div
          role="group"
          aria-label="Seleccionar estilo deportivo 60-30-10 del dashboard"
          className="sport-theme-rail shrink-0"
        >
          {DASHBOARD_THEMES.map((option) => {
            const active = theme === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                data-active={active}
                title={`${option.label} — ${option.tagline}`}
                onClick={() => setTheme(option.id)}
                className="sport-theme-chip whitespace-nowrap"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-3 w-4.5 shrink-0 overflow-hidden rounded-[3px] border border-black/20"
                >
                  <span className="h-full basis-[50%]" style={{ backgroundColor: option.ratio60.hex }} />
                  <span className="h-full basis-[30%]" style={{ backgroundColor: option.ratio30.hex }} />
                  <span className="h-full basis-[20%]" style={{ backgroundColor: option.ratio10.hex }} />
                </span>
                <span>{option.shortLabel}</span>
              </button>
            );
          })}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex shrink-0 items-center gap-2 rounded-full px-1.5 py-1 outline-none transition-colors hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring">
              <Avatar className="size-7">
                {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
                <AvatarFallback className="text-xs font-semibold">{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden whitespace-nowrap text-xs font-medium sm:block">
                {user?.name ?? "Invitado"}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium">{user?.name ?? "Invitado"}</p>
              {user?.email && <p className="text-xs text-muted-foreground">{user.email}</p>}
              {role && (
                <p className="mt-0.5 text-xs text-primary font-semibold">
                  {DEMO_ROLE_SHORT[role]} · {DEMO_ROLE_LABEL[role]}
                </p>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/reservar" target="_blank" className="flex items-center gap-2 text-xs">
                <Volleyball className="size-4 text-emerald-600" />
                <span>Ver Portal de Jugadores</span>
                <ExternalLink className="ml-auto size-3 opacity-60" />
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/" className="flex items-center gap-2 text-xs">
                <Home className="size-4" />
                <span>Volver al Inicio / Web</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {demo && (
              <>
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Cambiar Rol Demo
                </p>
                {role !== "owner" && (
                  <DropdownMenuItem onClick={() => setDemoRole("owner")}>
                    <Crown className="size-4 text-primary" />
                    Cambiar a Admin Dueño
                  </DropdownMenuItem>
                )}
                {role !== "operator" && (
                  <DropdownMenuItem onClick={() => setDemoRole("operator")}>
                    <UserCog className="size-4" />
                    Cambiar a Admin Operador
                  </DropdownMenuItem>
                )}
                {role !== "platform" && (
                  <DropdownMenuItem onClick={() => setDemoRole("platform")}>
                    <Globe2 className="size-4" />
                    Cambiar a Admin Plataforma
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem onClick={() => setProfileOpen(true)}>
              <UserCog className="size-4" />
              <span>Mi perfil</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <form action={signOut}>
              <DropdownMenuItem asChild>
                <button type="submit" className="w-full text-destructive focus:text-destructive">
                  <LogOut className="size-4" />
                  {demo ? "Cerrar sesión demo" : "Cerrar sesión"}
                </button>
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Diálogo interactivo: Mi Perfil */}
      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Mi perfil</DialogTitle>
            <DialogDescription>
              Datos del usuario y permisos de la sesión actual en SportManager.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-4 py-2">
            <Avatar className="size-16 border-2 border-primary/20">
              {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
              <AvatarFallback className="text-lg font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold text-foreground">{user?.name ?? "Invitado"}</h3>
              <p className="text-sm text-muted-foreground">{user?.email ?? "sin-email@sportmanager.app"}</p>
              {role && (
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
                    {DEMO_ROLE_SHORT[role]} · {DEMO_ROLE_LABEL[role]}
                  </Badge>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border bg-muted/30 p-3 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Complejo activo</span>
              <span className="font-medium text-foreground">Padel Pro Club</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estado de la cuenta</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">Activo (Verificado)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Modo</span>
              <span className="font-medium text-foreground">{demo ? "Evaluación Demo" : "Producción"}</span>
            </div>
          </div>

          <DialogFooter className="flex-row items-center justify-between sm:justify-between">
            <Button
              variant="outline"
              size="sm"
              asChild
              onClick={() => setProfileOpen(false)}
            >
              <Link href="/dashboard/configuracion">
                Ir a Configuración
              </Link>
            </Button>
            <Button size="sm" onClick={() => setProfileOpen(false)}>
              Listo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>

    {/* Mobile Only Ergonomic Bottom Dock in Dashboard (< lg) */}
    <nav
      aria-label="Navegación rápida móvil del Dashboard"
      className="lg:hidden fixed bottom-3 inset-x-3 z-40 select-none pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-background/95 backdrop-blur-2xl shadow-[0_14px_36px_rgba(0,0,0,0.3)] p-1.5 grid grid-cols-4 items-center gap-1.5">
        <Link
          href="/dashboard"
          className="flex flex-col items-center justify-center py-2 px-1 rounded-xl text-foreground hover:bg-accent active:scale-95 transition-all"
        >
          <Home className="size-4 text-primary" />
          <span className="text-[10px] font-semibold mt-1 leading-none">Resumen</span>
        </Link>

        <Link
          href="/reservar"
          className="flex flex-col items-center justify-center py-2 px-1 rounded-xl bg-primary text-primary-foreground font-bold shadow-xs active:scale-95 transition-all"
        >
          <Volleyball className="size-4" />
          <span className="text-[10px] font-bold mt-1 leading-none">Jugadores</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center py-2 px-1 rounded-xl text-foreground hover:bg-accent active:scale-95 transition-all cursor-pointer"
        >
          <Menu className="size-4 text-primary" />
          <span className="text-[10px] font-semibold mt-1 leading-none">Módulos</span>
        </button>

        <Link
          href="/"
          className="flex flex-col items-center justify-center py-2 px-1 rounded-xl text-muted-foreground hover:text-foreground active:scale-95 transition-all"
        >
          <ExternalLink className="size-4" />
          <span className="text-[10px] font-semibold mt-1 leading-none">Landing</span>
        </Link>
      </div>
    </nav>
    </>
  );
}