"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

export type DashboardTheme = "pistacho" | "wimbledon" | "megathlon";

export type DashboardThemeOption = {
  id: DashboardTheme;
  label: string;
  shortLabel: string;
  tagline: string;
  ratio60: { name: string; hex: string };
  ratio30: { name: string; hex: string };
  ratio10: { name: string; hex: string };
  mode: "light" | "dark";
};

export const DASHBOARD_THEMES: readonly DashboardThemeOption[] = [
  {
    id: "pistacho",
    label: "Pistacho 60-30-10",
    shortLabel: "Pistacho",
    tagline: "Crema lino, oliva botánico y pistacho con acento almendra",
    ratio60: { name: "Crema Lino", hex: "#F4F5EE" },
    ratio30: { name: "Oliva Profundo", hex: "#223529" },
    ratio10: { name: "Pistacho Vivo", hex: "#5D8F30" },
    mode: "light",
  },
  {
    id: "wimbledon",
    label: "Tenis Wimbledon",
    shortLabel: "Wimbledon",
    tagline: "Blanco cancha, verde césped All England y púrpura real",
    ratio60: { name: "Blanco Cancha", hex: "#F7F7F4" },
    ratio30: { name: "Verde Césped", hex: "#083D24" },
    ratio10: { name: "Púrpura Real", hex: "#5B188A" },
    mode: "light",
  },
  {
    id: "megathlon",
    label: "Full Sport Megathlon",
    shortLabel: "Megathlon",
    tagline: "Obsidiana carbón, grafito técnico y naranja eléctrico",
    ratio60: { name: "Obsidiana", hex: "#0B0F17" },
    ratio30: { name: "Acero Grafito", hex: "#131A27" },
    ratio10: { name: "Naranja Sport", hex: "#FF6219" },
    mode: "dark",
  },
] as const;

type DashboardThemeContextValue = {
  theme: DashboardTheme;
  setTheme: (theme: DashboardTheme) => void;
};

const DashboardThemeContext = createContext<DashboardThemeContextValue | null>(null);
const THEME_STORAGE_KEY = "sportmanager-dashboard-theme";
const THEME_CHANGE_EVENT = "sportmanager-dashboard-theme-change";

function isDashboardTheme(value: string | null): value is DashboardTheme {
  return value === "pistacho" || value === "wimbledon" || value === "megathlon";
}

function getStoredTheme(): DashboardTheme {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (isDashboardTheme(savedTheme)) return savedTheme;
  // Migración suave desde temas anteriores (formal / artistic)
  if (savedTheme === "artistic") return "megathlon";
  return "pistacho";
}

function getServerTheme(): DashboardTheme {
  return "pistacho";
}

function subscribeToThemeChanges(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

export function DashboardThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeToThemeChanges, getStoredTheme, getServerTheme);

  // Sincroniza el atributo en <html> para que los Portals de Radix (Dialog, Dropdown, Sheet) hereden el tema activo
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-dashboard-theme", theme);
    return () => {
      root.removeAttribute("data-dashboard-theme");
    };
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme: (nextTheme: DashboardTheme) => {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
      },
    }),
    [theme]
  );

  return (
    <DashboardThemeContext.Provider value={value}>
      <div className="dashboard-theme-root" data-dashboard-theme={theme}>
        {children}
      </div>
    </DashboardThemeContext.Provider>
  );
}

export function useDashboardTheme() {
  const context = useContext(DashboardThemeContext);
  if (!context) {
    throw new Error("useDashboardTheme debe usarse dentro de DashboardThemeProvider");
  }
  return context;
}
