"use client";

import Link from "next/link";
import { useActionState } from "react";
import { FormError, SubmitButton } from "@/components/form-bits";
import { SelectList } from "@/components/select-list";
import { addNote, deleteNote } from "../notes-actions";

export type NoteView = {
  key: string;
  source: "note" | "event";
  noteId?: string;
  eventId?: string;
  body: string;
  dateLabel: string;
  sessionLabel?: string | null;
  reason?: string | null;
  tools?: string[];
};

type Option = { id: string; name: string };

function Lock() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function NotesSection({ patientId, notes, reasons, tools, turnos }: { patientId: string; notes: NoteView[]; reasons: Option[]; tools: Option[]; turnos: { id: string; label: string; done: boolean }[] }) {
  const pending = turnos.filter((t) => !t.done);
  const [state, action] = useActionState(addNote, undefined);
  return (
    <section aria-label="Notas privadas" className="rounded-[22px] border border-borde bg-white p-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold">Notas privadas</h2>
        <span className="flex items-center gap-1.5 rounded-full bg-violeta px-2.5 py-0.5 text-xs font-extrabold text-[#3e2f7a]">
          <Lock /> Solo vos
        </span>
      </div>

      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="patientId" value={patientId} />
        <label htmlFor="body" className="sr-only">Nueva nota</label>
        <textarea
          id="body"
          name="body"
          rows={3}
          maxLength={4000}
          placeholder="Escribí una nota sobre este paciente"
          className="rounded-xl border-[1.5px] border-borde bg-fondo px-3.5 py-2.5 text-[15px] font-semibold"
        />
        {turnos.length > 0 ? (
          <div className="flex flex-col gap-1 text-sm font-extrabold">
            Consulta (turno)
            <SelectList
              name="eventId"
              label="Turno de la consulta"
              placeholder="Sin turno (nota suelta)"
              defaultValue={pending[0]?.id ?? ""}
              options={turnos.map((t) => ({ value: t.id, label: t.label, disabled: t.done, hint: t.done ? "con registro" : undefined }))}
            />
            {pending.length > 0 ? (
              <span className="text-xs font-semibold text-suave">
                {pending.length === 1 ? "Hay 1 consulta sin registrar." : `Hay ${pending.length} consultas sin registrar.`}
              </span>
            ) : null}
          </div>
        ) : null}
        {reasons.length > 0 ? (
          <div className="flex flex-col gap-1 text-sm font-extrabold">
            Motivo de esta consulta (opcional)
            <SelectList name="reasonId" label="Motivo de esta consulta" placeholder="Sin motivo" options={reasons.map((r) => ({ value: r.id, label: r.name }))} />
          </div>
        ) : null}
        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-extrabold">Herramientas terapéuticas usadas (opcional)</legend>
          {tools.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {tools.map((t) => (
                <label key={t.id} className="cursor-pointer">
                  <input type="checkbox" name="toolId" value={t.id} className="peer sr-only" />
                  <span className="flex min-h-10 items-center rounded-full border-[1.5px] border-borde bg-white px-3.5 text-sm font-bold hover:border-lima hover:bg-lima-claro peer-checked:border-lima peer-checked:bg-lima peer-checked:text-verde-oscuro peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                    {t.name}
                  </span>
                </label>
              ))}
            </div>
          ) : null}
          <input name="newTools" aria-label="Herramientas nuevas" maxLength={200} placeholder="Agregar otras, separadas por coma" className="h-12 rounded-xl border-[1.5px] border-borde bg-white px-3 text-[15px] font-semibold" />
        </fieldset>
        <FormError message={state?.error} />
        {state?.ok ? (
          <p role="status" className="rounded-xl bg-verde-claro px-3.5 py-2.5 text-sm font-extrabold text-verde-oscuro">
            {state.ok}
          </p>
        ) : null}
        <div className="sm:self-end">
          <SubmitButton>Guardar nota</SubmitButton>
        </div>
      </form>

      <div className="mt-5 flex flex-col gap-2.5 border-t border-borde pt-4">
        {notes.length === 0 ? (
          <p className="text-sm font-semibold text-suave">Todavía no hay notas.</p>
        ) : (
          notes.map((n) => <NoteCard key={n.key} note={n} />)
        )}
      </div>
    </section>
  );
}

function NoteCard({ note }: { note: NoteView }) {
  const [state, action] = useActionState(deleteNote, undefined);
  return (
    <article className="rounded-xl bg-fondo px-3.5 py-3">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-suave">
          {note.sessionLabel ? `Consulta del ${note.sessionLabel} · registrado el ${note.dateLabel}` : note.dateLabel}
          {note.source === "event" ? (
            <>
              {" · "}
              <Link href={`/admin/agenda/${note.eventId}`} className="text-azul-texto underline">
                del calendario
              </Link>
            </>
          ) : null}
        </p>
        {note.source === "note" ? (
          <form
            action={action}
            onSubmit={(e) => {
              if (!window.confirm("¿Borrar esta nota?")) e.preventDefault();
            }}
          >
            <input type="hidden" name="noteId" value={note.noteId} />
            <button type="submit" className="min-h-9 rounded-lg px-2 text-xs font-extrabold text-error hover:bg-[#fbe9e9]">
              Borrar
            </button>
          </form>
        ) : null}
      </div>
      {note.reason || (note.tools && note.tools.length > 0) ? (
        <div className="mb-1.5 flex flex-wrap gap-1.5">
          {note.reason ? <span className="rounded-full bg-lima-claro px-2.5 py-0.5 text-xs font-extrabold text-verde-oscuro">Motivo: {note.reason}</span> : null}
          {note.tools?.map((t) => (
            <span key={t} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#44524d] ring-1 ring-borde">{t}</span>
          ))}
        </div>
      ) : null}
      {note.body ? <p className="whitespace-pre-wrap text-[15px] font-semibold leading-snug">{note.body}</p> : null}
      {state?.error ? <p role="alert" className="mt-1 text-xs font-bold text-error">{state.error}</p> : null}
    </article>
  );
}
