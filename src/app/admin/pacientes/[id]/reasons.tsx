"use client";

import { useActionState } from "react";
import { FormError } from "@/components/form-bits";
import { addPatientReasons, removePatientReason } from "../reasons-actions";

type Option = { id: string; name: string };

const chip = "inline-flex items-center gap-1.5 rounded-full border border-lima bg-lima-claro py-1 pl-3 pr-1.5 text-sm font-extrabold text-verde-oscuro";

function ReasonChip({ patientId, reason }: { patientId: string; reason: Option }) {
  const [state, action] = useActionState(removePatientReason, undefined);
  return (
    <form action={action} className={chip}>
      <input type="hidden" name="patientId" value={patientId} />
      <input type="hidden" name="reasonId" value={reason.id} />
      {reason.name}
      <button type="submit" aria-label={`Quitar ${reason.name}`} className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/70">
        ×
      </button>
      {state?.error ? <span role="alert" className="sr-only">{state.error}</span> : null}
    </form>
  );
}

// Motivos por los que consulta el paciente: se eligen de la lista de Ana o se escribe uno nuevo.
export function ReasonsSection({ patientId, current, available }: { patientId: string; current: Option[]; available: Option[] }) {
  const [state, action] = useActionState(addPatientReasons, undefined);
  const addable = available.filter((a) => !current.some((c) => c.id === a.id));
  return (
    <section aria-label="Motivo de consulta" className="rounded-[22px] border border-borde bg-white p-6">
      <h2 className="text-lg font-extrabold">Motivo de consulta</h2>
      <p className="mb-3 mt-1 text-sm font-semibold text-suave">Por qué consulta. Puede tener más de uno.</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {current.length === 0 ? (
          <p className="text-sm font-semibold text-suave">Todavía no cargaste el motivo de consulta.</p>
        ) : (
          current.map((r) => <ReasonChip key={r.id} patientId={patientId} reason={r} />)
        )}
      </div>
      <form action={action} className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <input type="hidden" name="patientId" value={patientId} />
        {addable.length > 0 ? (
          <label className="flex flex-1 flex-col gap-1 text-sm font-extrabold">
            De tu lista
            <select name="reasonId" defaultValue="" className="h-12 rounded-xl border-[1.5px] border-borde bg-white px-3 text-[15px] font-semibold">
              <option value="">Elegí un motivo…</option>
              {addable.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="flex flex-1 flex-col gap-1 text-sm font-extrabold">
          {addable.length > 0 ? "O uno nuevo" : "Motivo nuevo"}
          <input name="newReasons" maxLength={120} placeholder="Ej.: ansiedad, duelo" className="h-12 rounded-xl border-[1.5px] border-borde bg-white px-3 text-[15px] font-semibold" />
        </label>
        <button type="submit" className="min-h-12 rounded-xl border-[1.5px] border-lima bg-lima-claro px-5 text-sm font-extrabold text-verde-oscuro hover:brightness-95">
          Agregar
        </button>
      </form>
      <FormError message={state?.error} />
      {state?.ok ? <p role="status" className="mt-2 text-sm font-extrabold text-verde-oscuro">{state.ok}</p> : null}
    </section>
  );
}
