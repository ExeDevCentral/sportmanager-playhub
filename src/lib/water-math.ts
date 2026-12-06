/**
 * © 2025 Exequiel Echevarría — SportManager PlayHub
 * Primitivas puras de física líquida ("efecto gota / agua"):
 * cálculo de bordes desfasados con tensión superficial e interpolación de métricas KPI.
 */

export interface LiquidBox {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function resolveDropletEdges(
  from: LiquidBox,
  to: LiquidBox,
  axis: "x" | "y",
): { lead: keyof LiquidBox; trail: keyof LiquidBox } {
  if (axis === "x") {
    return to.left >= from.left
      ? { lead: "right", trail: "left" }
      : { lead: "left", trail: "right" };
  }
  return to.top >= from.top
    ? { lead: "bottom", trail: "top" }
    : { lead: "top", trail: "bottom" };
}

export interface ParsedKpiValue {
  prefix: string;
  target: number;
  thousandSep: "." | "," | "";
  suffix: string;
}

/**
 * Parsea valores KPI de SportManager ("$ 184.500", "78%", "28", "3/4")
 * preservando prefijo, separador de miles y sufijo (ej. "%", "/4").
 */
export function parseKpiText(raw: string): ParsedKpiValue | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes(":")) return null; // ignora horas tipo 18:00

  const match = /^([^0-9]*?)([0-9][0-9.,]*)(.*)$/.exec(trimmed);
  if (!match) return null;

  const prefix = match[1] ?? "";
  const numPart = match[2] ?? "";
  const suffix = match[3] ?? "";

  const hasDots = numPart.includes(".");
  const hasCommas = numPart.includes(",");
  let thousandSep: "." | "," | "" = "";
  let digits = numPart;

  if (hasDots && !hasCommas && /^\d{1,3}(\.\d{3})+$/.test(numPart)) {
    thousandSep = ".";
    digits = numPart.replace(/\./g, "");
  } else if (hasCommas && !hasDots && /^\d{1,3}(,\d{3})+$/.test(numPart)) {
    thousandSep = ",";
    digits = numPart.replace(/,/g, "");
  } else if (!hasDots && !hasCommas && /^\d+$/.test(numPart)) {
    thousandSep = "";
  } else {
    return null;
  }

  const target = Number(digits);
  if (!Number.isFinite(target)) return null;

  return { prefix, target, thousandSep, suffix };
}

export function formatKpiInterpolated(parsed: ParsedKpiValue, current: number): string {
  const rounded = Math.max(0, Math.round(current));
  const rawDigits = String(rounded);
  const grouped = parsed.thousandSep
    ? rawDigits.replace(/\B(?=(\d{3})+(?!\d))/g, parsed.thousandSep)
    : rawDigits;
  return `${parsed.prefix}${grouped}${parsed.suffix}`;
}
