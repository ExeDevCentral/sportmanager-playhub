import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Calendar, FileSpreadsheet, Volleyball } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { ReservationsChart } from "@/components/dashboard/charts/reservations-chart";
import { RevenueChart } from "@/components/dashboard/charts/revenue-chart";
import { OccupancyChart } from "@/components/dashboard/charts/occupancy-chart";
import { PeakHoursChart } from "@/components/dashboard/charts/peak-hours-chart";
import { formatCurrency, formatNumber, greeting } from "@/lib/format";
import { getDashboardData } from "@/services/dashboard";
import { getActiveRole } from "@/lib/auth/role";
import { getDemoAccountByRole } from "@/lib/auth/demo-account";

export const metadata: Metadata = {
  title: "Dashboard",
};

const STATUS_LABEL: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  confirmed: { label: "Confirmada", variant: "default" },
  pending: { label: "Pendiente", variant: "secondary" },
  cancelled: { label: "Cancelada", variant: "destructive" },
  completed: { label: "Completada", variant: "outline" },
};

export default async function DashboardPage() {
  const [data, role] = await Promise.all([getDashboardData(), getActiveRole()]);
  const activeAccount = getDemoAccountByRole(role);
  const totalRevenue = data.last30Days.reduce((sum, day) => sum + day.revenue, 0);
  const totalReservations = data.last30Days.reduce((sum, day) => sum + day.reservations, 0);
  const averageOccupancy = data.courts.length
    ? Math.round(data.courts.reduce((sum, court) => sum + court.occupancy, 0) / data.courts.length)
    : 0;
  const bestCourt = data.courts.length
    ? data.courts.reduce((best, court) => (court.revenue > best.revenue ? court : best), data.courts[0]!)
    : undefined;
  const firstHalfRevenue = data.last30Days.slice(0, 15).reduce((sum, day) => sum + day.revenue, 0);
  const secondHalfRevenue = data.last30Days.slice(15).reduce((sum, day) => sum + day.revenue, 0);
  const periodVariation = firstHalfRevenue ? Math.round(((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue) * 100) : 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hola, {activeAccount.name}</h1>
          <p className="text-sm text-muted-foreground">
            {greeting()} · {data.today.reservationsToday} reservas programadas para hoy
          </p>
        </div>
      </div>

      {/* Tablero de control del club y accesos directos deportivos */}
      <div className="sport-club-bar flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--dashboard-positive)] opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-[var(--dashboard-positive)]" />
          </span>
          <span className="font-[var(--font-heading)] text-xs font-semibold uppercase tracking-wider text-foreground">
            Club en Juego
          </span>
          <span>·</span>
          <span>4 canchas activas</span>
          <span>·</span>
          <span className="hidden md:inline">Turnos habilitados</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/calendario"
            className="sport-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
          >
            <Calendar className="size-3.5" />
            <span>Grilla de Canchas</span>
          </Link>
          <Link
            href="/dashboard/importar"
            className="sport-btn-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <FileSpreadsheet className="size-3.5 text-[color:var(--dashboard-positive)]" />
            <span>Cargar Planilla</span>
          </Link>
          <Link
            href="/reservar"
            target="_blank"
            className="sport-btn-outline inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
          >
            <Volleyball className="size-3.5 text-[color:var(--dashboard-positive)]" />
            <span>Vista Jugadores</span>
            <ArrowUpRight className="size-3 opacity-60" />
          </Link>
        </div>
      </div>

      <KpiCards today={data.today} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Ingreso acumulado", formatCurrency(totalRevenue), "últimos 30 días"],
          ["Ticket promedio", formatCurrency(totalReservations ? totalRevenue / totalReservations : 0), `${formatNumber(totalReservations)} reservas`],
          ["Cancha más rentable", bestCourt?.court ?? "—", bestCourt ? formatCurrency(bestCourt.revenue) : "Sin datos"],
          ["Ocupación general", `${averageOccupancy}%`, "promedio de canchas"],
        ].map(([label, value, caption]) => (
          <Card key={label} className="dashboard-summary-card py-0">
            <CardContent className="p-4">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{value}</p>
              <p className="text-xs text-muted-foreground">{caption}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reservas · últimos 30 días</CardTitle>
          </CardHeader>
          <CardContent>
            <ReservationsChart data={data.last30Days} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className={`mb-1 text-xs font-semibold ${periodVariation >= 0 ? "text-[color:var(--dashboard-positive)]" : "text-muted-foreground"}`}>
                  {periodVariation >= 0 ? "↑" : "↓"} {Math.abs(periodVariation)}% vs. primeros 15 días
                </p>
                <CardTitle className="text-base">Ingresos · últimos 30 días</CardTitle>
              </div>
              <p className="text-xl font-semibold tracking-tight tabular-nums">{formatCurrency(totalRevenue)}</p>
            </div>
          </CardHeader>
          <CardContent>
            <RevenueChart data={data.last30Days} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">Ocupación por cancha · este mes</CardTitle>
              <span className="text-xs text-muted-foreground">Promedio: {averageOccupancy}%</span>
            </div>
          </CardHeader>
          <CardContent>
            <OccupancyChart data={data.courts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Horarios más demandados</CardTitle>
          </CardHeader>
          <CardContent>
            <PeakHoursChart data={data.peakHours} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Agenda de hoy</CardTitle>
          <Badge variant="secondary" className="tabular-nums">{data.todaySchedule.length} turnos</Badge>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Hora</TableHead>
                <TableHead>Cancha</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Pago</TableHead>
                <TableHead className="text-right">Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.todaySchedule.map((row) => {
                const status = STATUS_LABEL[row.status] ?? STATUS_LABEL.pending!;
                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium tabular-nums">{row.time}</TableCell>
                    <TableCell>{row.court}</TableCell>
                    <TableCell>{row.customer}</TableCell>
                    <TableCell>
                      {row.paid ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[color:var(--dashboard-positive)]">
                          <span className="size-1.5 rounded-full bg-[var(--dashboard-positive)]" />
                          Pagado
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Adeuda seña</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ingresos por cancha · este mes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.courts.map((c) => {
              const occ = Math.max(0, Math.min(100, Math.round(c.occupancy)));
              return (
                <div
                  key={c.court}
                  className="rounded-xl border border-border bg-secondary/35 p-4 transition-colors hover:border-primary/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{c.court}</p>
                    <span className="text-xs font-semibold tabular-nums text-[color:var(--dashboard-positive)]">
                      {occ}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-lg font-semibold tabular-nums">{formatCurrency(c.revenue)}</p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${occ}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {c.reservations} reservas · ocupación mensual
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
