"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { patientReasons, users } from "@/db/schema";
import { ensureReasons } from "@/lib/consultation";
import { parseNames } from "@/lib/consultation-rules";
import { requireUser } from "@/lib/session";

export type ReasonFormState = { error?: string; ok?: string } | undefined;
const idSchema = z.string().uuid();

async function patientExists(id: string) {
  const [p] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, id), eq(users.role, "patient"))).limit(1);
  return Boolean(p);
}

// Suma motivos de consulta al paciente: los elegidos de la lista de Ana y/o los nuevos escritos a mano.
export async function addPatientReasons(_prev: ReasonFormState, formData: FormData): Promise<ReasonFormState> {
  await requireUser("admin");
  const patientId = idSchema.safeParse(formData.get("patientId"));
  if (!patientId.success || !(await patientExists(patientId.data))) return { error: "Paciente no encontrado." };
  const picked = formData.getAll("reasonId").map(String).filter((v) => idSchema.safeParse(v).success);
  const created = await ensureReasons(parseNames(String(formData.get("newReasons") ?? "")));
  const ids = [...new Set([...picked, ...created])];
  if (ids.length === 0) return { error: "Elegí un motivo o escribí uno nuevo." };
  await db.insert(patientReasons).values(ids.map((reasonId) => ({ patientId: patientId.data, reasonId }))).onConflictDoNothing();
  revalidatePath(`/admin/pacientes/${patientId.data}`);
  return { ok: "Motivo guardado." };
}

export async function removePatientReason(_prev: ReasonFormState, formData: FormData): Promise<ReasonFormState> {
  await requireUser("admin");
  const patientId = idSchema.safeParse(formData.get("patientId"));
  const reasonId = idSchema.safeParse(formData.get("reasonId"));
  if (!patientId.success || !reasonId.success) return { error: "Motivo no encontrado." };
  await db.delete(patientReasons).where(and(eq(patientReasons.patientId, patientId.data), eq(patientReasons.reasonId, reasonId.data)));
  revalidatePath(`/admin/pacientes/${patientId.data}`);
  return { ok: "Motivo quitado." };
}
