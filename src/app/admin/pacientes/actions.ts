"use server";

import { revalidatePath } from "next/cache";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { patientDischarges, patientReasons, sessions, users } from "@/db/schema";
import { ensureReasons, listPatientReasons } from "@/lib/consultation";
import { isYmd, todayYmd } from "@/lib/dates";
import { parseNames } from "@/lib/consultation-rules";
import { createInvitation, invitationUrl } from "@/lib/invitations";
import { phoneKey } from "@/lib/phone";
import { deletePendingInvitations } from "@/lib/patients";
import { requireUser } from "@/lib/session";
import { invitationMessage, whatsappLink } from "@/lib/whatsapp";

export type Invite = { url: string; whatsappUrl: string | null; name: string };
type Values = { name: string; email: string; phone: string; birthDate: string; treatmentStartedAt: string };
export type PatientFormState =
  | { error?: string; ok?: string; invite?: Invite; patientId?: string; values?: Values }
  | undefined;

// Devuelve lo que se escribió para que el formulario no quede vacío después de un error.
function typed(formData: FormData): Values {
  const get = (k: string) => String(formData.get(k) ?? "");
  return { name: get("name"), email: get("email"), phone: get("phone"), birthDate: get("birthDate"), treatmentStartedAt: get("treatmentStartedAt") };
}

// El celular es obligatorio (es como Ana se comunica con el paciente y, si no tiene email, con lo que ingresa).
// El email es opcional.
// Fecha opcional (YYYY-MM-DD): no puede ser futura ni anterior a un mínimo razonable.
function optionalDate(message: string, min: string) {
  return z
    .string()
    .trim()
    .refine((v) => v === "" || (isYmd(v) && v >= min && v <= todayYmd()), message)
    .transform((v) => v || null);
}

const patientSchema = z.object({
  name: z.string().trim().min(2, "Escribí el nombre del paciente.").max(120),
  phone: z
    .string()
    .trim()
    .min(1, "Escribí el celular del paciente.")
    .max(30)
    .regex(/^[0-9+()\-\s]*$/, "El celular solo puede tener números, espacios, + y guiones.")
    .refine((v) => phoneKey(v) !== null, "El celular tiene que llevar el código de área, por ejemplo 261 555 0123."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200)
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "El email no es válido.")
    .transform((v) => v || null),
  birthDate: optionalDate("La fecha de nacimiento no es válida.", "1900-01-01"),
  treatmentStartedAt: optionalDate("La fecha de inicio del tratamiento no es válida.", "2000-01-01"),
});

const idSchema = z.string().uuid();

function uniqueViolation(e: unknown): string | null {
  const err = e as { code?: string; constraint?: string; cause?: { code?: string; constraint?: string } };
  const code = err?.code ?? err?.cause?.code;
  if (code !== "23505") return null;
  const constraint = err?.constraint ?? err?.cause?.constraint ?? "";
  return constraint.includes("phone") ? "Ya existe un paciente con ese celular." : "Ya existe una persona con ese email.";
}

function buildInvite(name: string, phone: string | null, token: string): Invite {
  const url = invitationUrl(token);
  return { url, name, whatsappUrl: whatsappLink(phone, invitationMessage(name, url)) };
}

export async function createPatient(_prev: PatientFormState, formData: FormData): Promise<PatientFormState> {
  await requireUser("admin");
  const parsed = patientSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    birthDate: formData.get("birthDate") ?? "",
    treatmentStartedAt: formData.get("treatmentStartedAt") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos.", values: typed(formData) };
  const { name, email, phone, birthDate, treatmentStartedAt } = parsed.data;

  try {
    const [patient] = await db
      .insert(users)
      .values({ role: "patient", name, email, phone, phoneKey: phoneKey(phone), birthDate, treatmentStartedAt })
      .returning();
    revalidatePath("/admin/pacientes");
    // Invitar a la app es opcional: sin invitación el paciente igual queda cargado y en tratamiento.
    if (formData.get("invite") !== "1") return { patientId: patient.id, ok: "Paciente creado." };
    const token = await createInvitation(patient.id);
    return { patientId: patient.id, invite: buildInvite(name, phone, token) };
  } catch (e) {
    const dup = uniqueViolation(e);
    if (dup) return { error: dup, values: typed(formData) };
    throw e;
  }
}

export async function updatePatient(_prev: PatientFormState, formData: FormData): Promise<PatientFormState> {
  await requireUser("admin");
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: "Paciente no encontrado." };
  const parsed = patientSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    birthDate: formData.get("birthDate") ?? "",
    treatmentStartedAt: formData.get("treatmentStartedAt") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Datos inválidos.", values: typed(formData) };

  try {
    const updated = await db
      .update(users)
      .set({ ...parsed.data, phoneKey: phoneKey(parsed.data.phone) })
      .where(and(eq(users.id, id.data), eq(users.role, "patient")))
      .returning({ id: users.id });
    if (updated.length === 0) return { error: "Paciente no encontrado." };
  } catch (e) {
    const dup = uniqueViolation(e);
    if (dup) return { error: dup, values: typed(formData) };
    throw e;
  }
  revalidatePath("/admin/pacientes");
  revalidatePath(`/admin/pacientes/${id.data}`);
  return { ok: "Datos guardados." };
}

// Genera un link nuevo (el anterior deja de servir). Sirve para reenviar la invitación
// o para que un paciente que olvidó su contraseña cree una nueva.
export async function newInvitation(_prev: PatientFormState, formData: FormData): Promise<PatientFormState> {
  await requireUser("admin");
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: "Paciente no encontrado." };
  const [patient] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id.data), eq(users.role, "patient")))
    .limit(1);
  if (!patient) return { error: "Paciente no encontrado." };
  if (!patient.active) return { error: "El paciente tiene el acceso bloqueado. Desbloquealo antes de invitarlo." };
  const token = await createInvitation(patient.id);
  return { invite: buildInvite(patient.name, patient.phone, token) };
}

export async function setPatientActive(_prev: PatientFormState, formData: FormData): Promise<PatientFormState> {
  await requireUser("admin");
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: "Paciente no encontrado." };
  const active = formData.get("active") === "true";

  const updated = await db
    .update(users)
    .set({ active })
    .where(and(eq(users.id, id.data), eq(users.role, "patient")))
    .returning({ id: users.id });
  if (updated.length === 0) return { error: "Paciente no encontrado." };

  if (!active) {
    // Al desactivar: se cierran sus sesiones y se anulan las invitaciones pendientes.
    await db.delete(sessions).where(eq(sessions.userId, id.data));
    await deletePendingInvitations(id.data);
  }
  revalidatePath("/admin/pacientes");
  revalidatePath(`/admin/pacientes/${id.data}`);
  return { ok: active ? "Acceso desbloqueado." : "Acceso bloqueado. Su historial se conserva." };
}

// Dar de alta: terminó el tratamiento por el/los motivo(s) de consulta que se eligen. Conserva la cuenta
// (sigue en Biblioteca, Foro y Comunidad) y todo su historial, pero ya no se le agendan turnos. Reabrir
// vuelve a dejarlo en tratamiento (por el mismo motivo u otro nuevo) y anota la reapertura en el historial de altas.
export async function setPatientDischarged(_prev: PatientFormState, formData: FormData): Promise<PatientFormState> {
  await requireUser("admin");
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: "Paciente no encontrado." };
  const discharged = formData.get("discharged") === "true";

  const [patient] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, id.data), eq(users.role, "patient"))).limit(1);
  if (!patient) return { error: "Paciente no encontrado." };

  if (discharged) {
    const own = await listPatientReasons(patient.id);
    const picked = formData.getAll("reasonId").map(String);
    const reasons = own.filter((r) => picked.includes(r.id)).map((r) => r.name);
    if (own.length === 0) return { error: "Cargá primero el motivo de consulta del paciente para poder darlo de alta." };
    if (reasons.length === 0) return { error: "Elegí el motivo de consulta por el que se da el alta." };
    await db.transaction(async (tx) => {
      await tx.update(users).set({ dischargedAt: new Date() }).where(eq(users.id, patient.id));
      await tx.insert(patientDischarges).values({ patientId: patient.id, reasons });
    });
  } else {
    // Vuelve por el mismo motivo o por otro: si trae uno nuevo, se suma a sus motivos.
    const ids = await ensureReasons(parseNames(String(formData.get("newReasons") ?? "")));
    await db.transaction(async (tx) => {
      await tx.update(users).set({ dischargedAt: null }).where(eq(users.id, patient.id));
      await tx
        .update(patientDischarges)
        .set({ reopenedAt: new Date() })
        .where(and(eq(patientDischarges.patientId, patient.id), isNull(patientDischarges.reopenedAt)));
      if (ids.length > 0) await tx.insert(patientReasons).values(ids.map((reasonId) => ({ patientId: patient.id, reasonId }))).onConflictDoNothing();
    });
  }
  revalidatePath("/admin/pacientes");
  revalidatePath(`/admin/pacientes/${id.data}`);
  revalidatePath("/admin", "layout");
  return { ok: discharged ? "Paciente dado de alta. Conserva su cuenta y su historial." : "Tratamiento reabierto." };
}
