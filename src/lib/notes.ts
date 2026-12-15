import "server-only";
import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { db } from "@/db";
import { events, patientNotes } from "@/db/schema";

export type NoteItem = {
  key: string;
  // "note" = escrita en el perfil; "event" = nota privada de una cita del calendario.
  source: "note" | "event";
  noteId?: string;
  eventId?: string;
  body: string;
  // Para un registro ligado a un turno: cuándo fue la consulta (date pasa a ser esa fecha).
  sessionAt?: Date;
  date: Date;
  // Cuándo se cargó el registro.
  createdAt?: Date;
};

// Todas las notas de un paciente, de la más nueva a la más vieja. Solo para la administradora.
export async function listPatientNotes(patientId: string): Promise<NoteItem[]> {
  const [own, fromEvents] = await Promise.all([
    db
      .select({ id: patientNotes.id, body: patientNotes.body, createdAt: patientNotes.createdAt, sessionAt: events.startsAt })
      .from(patientNotes)
      .leftJoin(events, eq(events.id, patientNotes.eventId))
      .where(eq(patientNotes.patientId, patientId)),
    db
      .select({ id: events.id, body: events.privateNote, startsAt: events.startsAt })
      .from(events)
      .where(
        and(
          eq(events.patientId, patientId),
          isNull(events.cancelledAt),
          isNotNull(events.privateNote),
        ),
      )
      .orderBy(desc(events.startsAt)),
  ]);
  const items: NoteItem[] = [
    ...own.map((n) => ({ key: `n-${n.id}`, source: "note" as const, noteId: n.id, body: n.body, sessionAt: n.sessionAt ?? undefined, date: n.sessionAt ?? n.createdAt, createdAt: n.createdAt })),
    ...fromEvents.map((e) => ({ key: `e-${e.id}`, source: "event" as const, eventId: e.id, body: e.body ?? "", date: e.startsAt })),
  ];
  return items.sort((a, b) => b.date.getTime() - a.date.getTime());
}
