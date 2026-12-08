"use server";

import { revalidatePath } from "next/cache";
import { and, eq, isNull, lt } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { consultationReasons, events, patientNoteTools, patientNotes, users } from "@/db/schema";
import { ensureTools } from "@/lib/consultation";
import { parseNames } from "@/lib/consultation-rules";
import { requireUser } from "@/lib/session";

export type NoteFormState = { error?: string; ok?: string } | undefined;

const idSchema = z.string().uuid();
const bodySchema = z.string().trim().max(4000, "La nota es demasiado larga.");

export async function addNote(_prev: NoteFormState, formData: FormData): Promise<NoteFormState> {
  await requireUser("admin");
  const patientId = idSchema.safeParse(formData.get("patientId"));
  if (!patientId.success) return { error: "Paciente no encontrado." };
  const body = bodySchema.safeParse(formData.get("body") ?? "");
  if (!body.success) return { error: body.error.issues[0]?.message ?? "Nota inválida." };

  const [patient] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.id, patientId.data), eq(users.role, "patient")))
    .limit(1);
  if (!patient) return { error: "Paciente no encontrado." };

  // Motivo (opcional) y herramientas usadas: las ya cargadas por Ana y las nuevas escritas a mano.
  const reasonRaw = String(formData.get("reasonId") ?? "");
  let reasonId: string | null = null;
  if (reasonRaw) {
    const parsed = idSchema.safeParse(reasonRaw);
    if (!parsed.success) return { error: "Motivo no encontrado." };
    const [r] = await db.select({ id: consultationReasons.id }).from(consultationReasons).where(eq(consultationReasons.id, parsed.data)).limit(1);
    if (!r) return { error: "Motivo no encontrado." };
    reasonId = r.id;
  }
  const picked = formData.getAll("toolId").map(String).filter((v) => idSchema.safeParse(v).success);
  const newTools = await ensureTools(parseNames(String(formData.get("newTools") ?? "")));
  const toolIds = [...new Set([...picked, ...newTools])];

  // Turno de la consulta (opcional): tiene que ser una cita ya realizada de este paciente y sin registro todavía.
  let eventId: string | null = null;
  const eventRaw = String(formData.get("eventId") ?? "");
  if (eventRaw) {
    const parsed = idSchema.safeParse(eventRaw);
    if (!parsed.success) return { error: "Turno no encontrado." };
    const [ev] = await db
      .select({ id: events.id })
      .from(events)
      .where(and(eq(events.id, parsed.data), eq(events.patientId, patient.id), eq(events.kind, "appointment"), isNull(events.cancelledAt), lt(events.endsAt, new Date())))
      .limit(1);
    if (!ev) return { error: "Elegí un turno ya realizado de este paciente." };
    const [taken] = await db.select({ id: patientNotes.id }).from(patientNotes).where(eq(patientNotes.eventId, ev.id)).limit(1);
    if (taken) return { error: "Ese turno ya tiene su registro." };
    eventId = ev.id;
  }

  if (!body.data && !reasonId && toolIds.length === 0) return { error: "Escribí la nota o elegí el motivo o las herramientas." };

  const [note] = await db.insert(patientNotes).values({ patientId: patient.id, body: body.data, reasonId, eventId }).returning({ id: patientNotes.id });
  if (toolIds.length > 0) {
    await db.insert(patientNoteTools).values(toolIds.map((toolId) => ({ noteId: note.id, toolId }))).onConflictDoNothing();
  }
  revalidatePath(`/admin/pacientes/${patient.id}`);
  return { ok: "Nota guardada." };
}

export async function deleteNote(_prev: NoteFormState, formData: FormData): Promise<NoteFormState> {
  await requireUser("admin");
  const id = idSchema.safeParse(formData.get("noteId"));
  if (!id.success) return { error: "Nota no encontrada." };
  const deleted = await db.delete(patientNotes).where(eq(patientNotes.id, id.data)).returning({ patientId: patientNotes.patientId });
  if (deleted.length === 0) return { error: "La nota ya no existe." };
  revalidatePath(`/admin/pacientes/${deleted[0].patientId}`);
  return { ok: "Nota borrada." };
}
