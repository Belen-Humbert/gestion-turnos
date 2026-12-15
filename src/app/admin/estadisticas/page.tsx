import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { type Bar, getStats } from "@/lib/stats";
import { PERIODS, parsePeriod, percent } from "@/lib/stats-rules";

export const metadata: Metadata = { title: "Estadísticas" };

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="rounded-[22px] border border-borde bg-white p-6">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {note ? <p className="mb-4 mt-1 text-sm font-semibold text-suave">{note}</p> : <div className="mb-4" />}
      {children}
    </section>
  );
}

function Big({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-2xl bg-lima-claro px-4 py-3">
      <p className="text-3xl font-extrabold text-verde-oscuro">{value}</p>
      <p className="text-sm font-bold text-verde-oscuro">{label}</p>
    </div>
  );
}

// Barras horizontales: el ancho es proporcional al valor más alto de la lista.
function Bars({ rows, empty, suffix = "" }: { rows: Bar[]; empty: string; suffix?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (rows.every((r) => r.count === 0)) return <p className="text-sm font-semibold text-suave">{empty}</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm font-bold">
          <span className="truncate" title={r.label}>{r.label}</span>
          <span className="h-3.5 overflow-hidden rounded-full bg-fondo" aria-hidden="true">
            <span className="block h-full rounded-full bg-lima" style={{ width: `${(r.count / max) * 100}%` }} />
          </span>
          <span className="tabular-nums">{r.count}{suffix}</span>
        </li>
      ))}
    </ul>
  );
}

// Reparto en dos (o tres) partes con su porcentaje.
function Split({ parts }: { parts: { label: string; count: number; color: string }[] }) {
  const total = parts.reduce((s, p) => s + p.count, 0);
  if (total === 0) return <p className="text-sm font-semibold text-suave">Todavía no hay datos.</p>;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-4 overflow-hidden rounded-full bg-fondo" aria-hidden="true">
        {parts.map((p) => (
          <span key={p.label} className={p.color} style={{ width: `${(p.count / total) * 100}%` }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-3 w-3 rounded-full ${p.color}`} />
            {p.label}: {p.count} ({percent(p.count, total)}%)
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function StatsPage({ searchParams }: PageProps<"/admin/estadisticas">) {
  await requireUser("admin");
  const sp = await searchParams;
  const period = parsePeriod(sp.periodo);
  const s = await getStats(period);
  const sessionsPerPatient = s.sessions.patients > 0 ? (s.sessions.total / s.sessions.patients).toFixed(1).replace(".", ",") : "–";
  const paid = s.payments.cash + s.payments.transfer;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <header>
        <h1 className="text-3xl font-extrabold">Estadísticas</h1>
        <p className="mt-1 text-[15px] font-semibold text-suave">Solo las ves vos. Los datos de pacientes son de hoy; el resto cambia con el período.</p>
      </header>

      <nav aria-label="Período" className="flex flex-wrap gap-2">
        {PERIODS.map((p) => (
          <Link
            key={p.value}
            href={`/admin/estadisticas?periodo=${p.value}`}
            aria-current={period === p.value ? "true" : undefined}
            className={`flex min-h-11 items-center rounded-full border-[1.5px] px-4 text-sm font-extrabold ${
              period === p.value ? "border-verde bg-verde text-white" : "border-borde bg-white hover:border-lima hover:bg-lima-claro"
            }`}
          >
            {p.label}
          </Link>
        ))}
      </nav>

      <Card title="Sesiones" note="Turnos ya realizados, sin contar los cancelados.">
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <Big value={s.sessions.total} label="sesiones en el período" />
          <Big value={s.sessions.patients} label="pacientes atendidos" />
          <Big value={sessionsPerPatient} label="sesiones por paciente" />
        </div>
        <h3 className="mb-2 text-sm font-extrabold">Por mes (últimos 12 meses)</h3>
        <Bars rows={s.sessions.byMonth} empty="Todavía no hay sesiones realizadas." />
      </Card>

      <Card title="Motivo de consulta">
        <h3 className="mb-2 text-sm font-extrabold">Pacientes por motivo</h3>
        <Bars rows={s.reasons.patients} empty="Todavía no se cargaron motivos de consulta." />
        <h3 className="mb-2 mt-5 text-sm font-extrabold">Sesiones registradas por motivo (en el período)</h3>
        <Bars rows={s.reasons.sessions} empty="Todavía no hay sesiones registradas con motivo." />
      </Card>

      <Card title="Herramientas terapéuticas utilizadas" note="Cantidad de veces que se usó cada una en el período.">
        <Bars rows={s.tools} empty="Todavía no se registraron herramientas." />
      </Card>

      <Card
        title="Edad de los pacientes"
        note={s.ages.average !== null ? `Promedio: ${s.ages.average} años.` : "Se calcula con la fecha de nacimiento de cada paciente."}
      >
        <Bars rows={s.ages.buckets} empty="Todavía no hay fechas de nacimiento cargadas." />
        {s.ages.withoutDate > 0 ? (
          <p className="mt-3 text-sm font-semibold text-suave">
            {s.ages.withoutDate} {s.ages.withoutDate === 1 ? "paciente sin fecha de nacimiento" : "pacientes sin fecha de nacimiento"}.
          </p>
        ) : null}
      </Card>

      <Card title="Pagos" note="Turnos realizados en el período, según cómo se pagaron.">
        <Split
          parts={[
            { label: "Efectivo", count: s.payments.cash, color: "bg-lima" },
            { label: "Transferencia", count: s.payments.transfer, color: "bg-verde" },
          ]}
        />
        {s.payments.pending > 0 ? (
          <p className="mt-3 text-sm font-semibold text-suave">
            {s.payments.pending} {s.payments.pending === 1 ? "turno todavía sin pagar" : "turnos todavía sin pagar"}
            {paid > 0 ? ` (no entran en el reparto).` : "."}
          </p>
        ) : null}
      </Card>

      <Card title="Uso de la app" note="Pacientes que ya la usan y los que todavía no (sin contar bloqueados).">
        <Split
          parts={[
            { label: "Usan la app", count: s.app.withApp, color: "bg-lima" },
            { label: "Todavía no la usan", count: s.app.withoutApp, color: "bg-[#c9d1cd]" },
          ]}
        />
      </Card>
    </div>
  );
}
