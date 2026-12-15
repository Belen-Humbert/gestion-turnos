import "server-only";
import { and, count, eq, gte, isNull, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  consultationReasons,
  events,
  patientNoteTools,
  patientNotes,
  patientReasons,
  therapeuticTools,
  users,
} from "@/db/schema";
import { localToDate, todayYmd } from "@/lib/dates";
import { type Period, ageBuckets, ageOf, periodStart } from "@/lib/stats-rules";

export type Bar = { label: string; count: number };

export type Stats = {
  period: Period;
  sessions: { total: number; patients: number; byMonth: Bar[] };
  reasons: { patients: Bar[]; sessions: Bar[] };
  tools: Bar[];
  ages: { buckets: Bar[]; average: number | null; withDate: number; withoutDate: number };
  payments: { cash: number; transfer: number; pending: number };
  app: { withApp: number; withoutApp: number };
};

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export async function getStats(period: Period): Promise<Stats> {
  const today = todayYmd();
  const startYmd = periodStart(period, today);
  const from = startYmd ? localToDate(startYmd, "00:00") : null;
  const now = new Date();

  // Sesiones = turnos ya realizados (pasados y no cancelados) dentro del período.
  const sessionWhere = and(
    eq(events.kind, "appointment"),
    isNull(events.cancelledAt),
    lt(events.startsAt, now),
    from ? gte(events.startsAt, from) : undefined,
  );

  const [[sessionTotals], paymentRows] = await Promise.all([
    db
      .select({ total: count(), patients: sql<number>`count(distinct ${events.patientId})::int` })
      .from(events)
      .where(sessionWhere),
    db.select({ status: events.paymentStatus, n: count() }).from(events).where(sessionWhere).groupBy(events.paymentStatus),
  ]);

  // Sesiones por mes: siempre los últimos 12 meses (con el mes en curso).
  const monthStart = localToDate(`${today.slice(0, 7)}-01`, "00:00");
  monthStart.setMonth(monthStart.getMonth() - 11);
  const monthRows = await db
    .select({
      ym: sql<string>`to_char(${events.startsAt} at time zone 'America/Argentina/Mendoza', 'YYYY-MM')`,
      n: count(),
    })
    .from(events)
    .where(and(eq(events.kind, "appointment"), isNull(events.cancelledAt), lt(events.startsAt, now), gte(events.startsAt, monthStart)))
    .groupBy(sql`1`);
  const byMonth: Bar[] = [];
  const cursor = new Date(monthStart);
  for (let i = 0; i < 12; i++) {
    const ym = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
    byMonth.push({ label: `${MONTHS[cursor.getMonth()]} ${String(cursor.getFullYear()).slice(2)}`, count: monthRows.find((r) => r.ym === ym)?.n ?? 0 });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  // Motivos: pacientes que consultan por cada motivo (hoy) y sesiones registradas con ese motivo (en el período).
  const noteDate = sql`coalesce(${events.startsAt}, ${patientNotes.createdAt})`;
  const [reasonPatients, reasonSessions, tools] = await Promise.all([
    db
      .select({ label: consultationReasons.name, count: count() })
      .from(patientReasons)
      .innerJoin(consultationReasons, eq(consultationReasons.id, patientReasons.reasonId))
      .groupBy(consultationReasons.name)
      .orderBy(sql`count(*) desc`, consultationReasons.name),
    db
      .select({ label: consultationReasons.name, count: count() })
      .from(patientNotes)
      .innerJoin(consultationReasons, eq(consultationReasons.id, patientNotes.reasonId))
      .leftJoin(events, eq(events.id, patientNotes.eventId))
      .where(from ? gte(noteDate, from) : undefined)
      .groupBy(consultationReasons.name)
      .orderBy(sql`count(*) desc`, consultationReasons.name),
    db
      .select({ label: therapeuticTools.name, count: count() })
      .from(patientNoteTools)
      .innerJoin(patientNotes, eq(patientNotes.id, patientNoteTools.noteId))
      .innerJoin(therapeuticTools, eq(therapeuticTools.id, patientNoteTools.toolId))
      .leftJoin(events, eq(events.id, patientNotes.eventId))
      .where(from ? gte(noteDate, from) : undefined)
      .groupBy(therapeuticTools.name)
      .orderBy(sql`count(*) desc`, therapeuticTools.name),
  ]);

  // Pacientes (hoy): edad y uso de la app. Los bloqueados no cuentan.
  const patients = await db
    .select({ birthDate: users.birthDate, hasApp: sql<boolean>`${users.passwordHash} is not null` })
    .from(users)
    .where(and(eq(users.role, "patient"), eq(users.active, true)));
  const ages = patients.flatMap((p) => (p.birthDate ? [ageOf(p.birthDate, today)] : [])).filter((a): a is number => a !== null);
  const withApp = patients.filter((p) => p.hasApp).length;

  const pay = (s: string) => paymentRows.find((r) => r.status === s)?.n ?? 0;
  return {
    period,
    sessions: { total: sessionTotals?.total ?? 0, patients: sessionTotals?.patients ?? 0, byMonth },
    reasons: { patients: reasonPatients, sessions: reasonSessions },
    tools,
    ages: {
      buckets: ageBuckets(ages),
      average: ages.length ? Math.round(ages.reduce((s, a) => s + a, 0) / ages.length) : null,
      withDate: ages.length,
      withoutDate: patients.length - ages.length,
    },
    payments: { cash: pay("cash"), transfer: pay("transfer"), pending: pay("pending") },
    app: { withApp, withoutApp: patients.length - withApp },
  };
}
