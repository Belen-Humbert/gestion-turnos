import "server-only";
import { and, asc, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { consultationReasons, patientDischarges, patientNoteTools, patientNotes, patientReasons, therapeuticTools } from "@/db/schema";
import { type CleanName } from "@/lib/consultation-rules";

export type Option = { id: string; name: string };

export async function listReasons(): Promise<Option[]> {
  return db.select({ id: consultationReasons.id, name: consultationReasons.name }).from(consultationReasons).orderBy(asc(consultationReasons.name));
}

export async function listTools(): Promise<Option[]> {
  return db.select({ id: therapeuticTools.id, name: therapeuticTools.name }).from(therapeuticTools).orderBy(asc(therapeuticTools.name));
}

// Busca por nombre normalizado y crea los que no existen. Devuelve los ids.
export async function ensureReasons(names: CleanName[]): Promise<string[]> {
  if (names.length === 0) return [];
  await db.insert(consultationReasons).values(names.map((n) => ({ name: n.name, nameKey: n.key }))).onConflictDoNothing();
  const rows = await db.select({ id: consultationReasons.id }).from(consultationReasons).where(inArray(consultationReasons.nameKey, names.map((n) => n.key)));
  return rows.map((r) => r.id);
}

export async function ensureTools(names: CleanName[]): Promise<string[]> {
  if (names.length === 0) return [];
  await db.insert(therapeuticTools).values(names.map((n) => ({ name: n.name, nameKey: n.key }))).onConflictDoNothing();
  const rows = await db.select({ id: therapeuticTools.id }).from(therapeuticTools).where(inArray(therapeuticTools.nameKey, names.map((n) => n.key)));
  return rows.map((r) => r.id);
}

export async function listPatientReasons(patientId: string): Promise<Option[]> {
  return db
    .select({ id: consultationReasons.id, name: consultationReasons.name })
    .from(patientReasons)
    .innerJoin(consultationReasons, eq(consultationReasons.id, patientReasons.reasonId))
    .where(eq(patientReasons.patientId, patientId))
    .orderBy(asc(patientReasons.createdAt));
}

// Herramientas usadas con este paciente y cuántas veces, de la más usada a la menos.
export async function toolUsage(patientId: string): Promise<{ id: string; name: string; count: number }[]> {
  const rows = await db
    .select({ id: therapeuticTools.id, name: therapeuticTools.name, count: sql<number>`count(*)::int` })
    .from(patientNoteTools)
    .innerJoin(patientNotes, eq(patientNotes.id, patientNoteTools.noteId))
    .innerJoin(therapeuticTools, eq(therapeuticTools.id, patientNoteTools.toolId))
    .where(eq(patientNotes.patientId, patientId))
    .groupBy(therapeuticTools.id, therapeuticTools.name);
  return rows.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// Motivo y herramientas de cada registro (para mostrarlos en la lista de notas).
export async function noteExtras(noteIds: string[]): Promise<Map<string, { reason: string | null; tools: string[] }>> {
  const map = new Map<string, { reason: string | null; tools: string[] }>();
  if (noteIds.length === 0) return map;
  const notes = await db
    .select({ id: patientNotes.id, reason: consultationReasons.name })
    .from(patientNotes)
    .leftJoin(consultationReasons, eq(consultationReasons.id, patientNotes.reasonId))
    .where(inArray(patientNotes.id, noteIds));
  for (const n of notes) map.set(n.id, { reason: n.reason, tools: [] });
  const tools = await db
    .select({ noteId: patientNoteTools.noteId, name: therapeuticTools.name })
    .from(patientNoteTools)
    .innerJoin(therapeuticTools, eq(therapeuticTools.id, patientNoteTools.toolId))
    .where(inArray(patientNoteTools.noteId, noteIds));
  for (const t of tools) map.get(t.noteId)?.tools.push(t.name);
  for (const v of map.values()) v.tools.sort((a, b) => a.localeCompare(b));
  return map;
}

export async function listDischarges(patientId: string) {
  return db.select().from(patientDischarges).where(eq(patientDischarges.patientId, patientId)).orderBy(desc(patientDischarges.dischargedAt));
}

// Turnos de este paciente que ya tienen su registro de consulta.
export async function registeredEventIds(patientId: string): Promise<Set<string>> {
  const rows = await db
    .select({ id: patientNotes.eventId })
    .from(patientNotes)
    .where(and(eq(patientNotes.patientId, patientId), isNotNull(patientNotes.eventId)));
  return new Set(rows.flatMap((r) => (r.id ? [r.id] : [])));
}
