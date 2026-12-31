import {
  CalendarCheck,
  CalendarDays,
  CircleDollarSign,
  DoorOpen,
  Gauge,
  UserPlus,
  UserX,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import type { TodayKpis } from "@/lib/demo-data";

type KpiCard = {
  label: string;
  value: string;
  caption?: string;
  icon: LucideIcon;
  accent?: "positive" | "negative" | "neutral";
  meterPercent?: number;
};

export function KpiCards({ today }: { today: TodayKpis }) {
  const courtAvailabilityPct = today.totalCourts
    ? Math.round((today.availableCourtsNow / today.totalCourts) * 100)
    : 0;

  const cards: KpiCard[] = [
    {
      label: "Reservas hoy",
      value: formatNumber(today.reservationsToday),
      caption: `${formatNumber(today.confirmedToday)} confirmadas`,
      icon: CalendarDays,
    },
    {
      label: "Confirmadas",
      value: formatNumber(today.confirmedToday),
      icon: CalendarCheck,
      accent: "positive",
    },
    {
      label: "Ingresos del día",
      value: formatCurrency(today.revenueToday),
      icon: CircleDollarSign,
      accent: "positive",
    },
    {
      label: "Ocupación",
      value: formatPercent(today.occupancyToday),
      icon: Gauge,
      accent: today.occupancyToday >= 70 ? "positive" : "neutral",
      meterPercent: Math.max(0, Math.min(100, Math.round(today.occupancyToday))),
    },
    {
      label: "Canchas disponibles",
      value: `${today.availableCourtsNow}/${today.totalCourts}`,
      caption: "en este momento",
      icon: DoorOpen,
      meterPercent: Math.max(0, Math.min(100, courtAvailabilityPct)),
    },
    {
      label: "Cancelaciones",
      value: formatNumber(today.cancellationsToday),
      icon: XCircle,
      accent: today.cancellationsToday > 3 ? "negative" : "neutral",
    },
    {
      label: "No shows",
      value: formatNumber(today.noShowsToday),
      icon: UserX,
      accent: today.noShowsToday > 1 ? "negative" : "neutral",
    },
    {
      label: "Clientes nuevos",
      value: formatNumber(today.newCustomersToday),
      caption: "hoy",
      icon: UserPlus,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const railClass =
          card.accent === "negative"
            ? "bg-destructive/80"
            : card.accent === "positive"
              ? "bg-[var(--dashboard-positive,var(--primary))]"
              : "bg-border/70";
        return (
          <Card
            key={card.label}
            className="relative overflow-hidden py-0 transition-colors hover:border-primary/40"
          >
            <span aria-hidden="true" className={`block h-[3px] w-full ${railClass}`} />
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-[var(--font-heading)] text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                  {card.label}
                </p>
                <Icon
                  aria-hidden="true"
                  className={
                    card.accent === "negative"
                      ? "size-4 shrink-0 text-destructive"
                      : card.accent === "positive"
                        ? "size-4 shrink-0 text-[color:var(--dashboard-positive)]"
                        : "size-4 shrink-0 text-muted-foreground"
                  }
                />
              </div>
              <p className="mt-2 font-[var(--font-heading)] text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums">
                {card.value}
              </p>
              {typeof card.meterPercent === "number" ? (
                <div
                  role="progressbar"
                  aria-label={card.label}
                  aria-valuenow={card.meterPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${card.meterPercent}%` }}
                  />
                </div>
              ) : null}
              {card.caption && (
                <p className="mt-1.5 text-xs text-muted-foreground">{card.caption}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
