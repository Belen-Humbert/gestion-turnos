import { addDays, addMonths, isYmd } from "@/lib/dates";

export type Period = "todo" | "anio" | "12m" | "mes";

export const PERIODS: { value: Period; label: string }[] = [
  { value: "todo", label: "Todo el tiempo" },
  { value: "anio", label: "Este año" },
  { value: "12m", label: "Últimos 12 meses" },
  { value: "mes", label: "Este mes" },
];

export function parsePeriod(v: string | string[] | undefined): Period {
  const value = Array.isArray(v) ? v[0] : v;
  return PERIODS.some((p) => p.value === value) ? (value as Period) : "todo";
}

// Primer día (YYYY-MM-DD) del período, o null si es todo el tiempo.
export function periodStart(period: Period, today: string): string | null {
  if (period === "todo") return null;
  if (period === "anio") return `${today.slice(0, 4)}-01-01`;
  if (period === "mes") return `${today.slice(0, 7)}-01`;
  return addDays(addMonths(`${today.slice(0, 7)}-01`, -11), 0);
}

export const AGE_BUCKETS: { label: string; min: number; max: number }[] = [
  { label: "Menos de 18", min: 0, max: 17 },
  { label: "18 a 25", min: 18, max: 25 },
  { label: "26 a 35", min: 26, max: 35 },
  { label: "36 a 45", min: 36, max: 45 },
  { label: "46 a 55", min: 46, max: 55 },
  { label: "56 a 65", min: 56, max: 65 },
  { label: "Más de 65", min: 66, max: 200 },
];

export function ageOf(birthYmd: string, todayYmd: string): number | null {
  if (!isYmd(birthYmd) || !isYmd(todayYmd) || birthYmd > todayYmd) return null;
  const [by, bm, bd] = birthYmd.split("-").map(Number);
  const [ty, tm, td] = todayYmd.split("-").map(Number);
  return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

export function ageBuckets(ages: number[]): { label: string; count: number }[] {
  return AGE_BUCKETS.map((b) => ({ label: b.label, count: ages.filter((a) => a >= b.min && a <= b.max).length }));
}

export function percent(n: number, total: number): number {
  return total === 0 ? 0 : Math.round((n / total) * 100);
}
