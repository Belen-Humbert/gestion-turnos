"use client";

import { useActionState } from "react";
import { Field, FormError, SubmitButton } from "@/components/form-bits";
import { InvitePanel } from "@/components/invite-panel";
import { newInvitation, setPatientActive, setPatientDischarged, updatePatient } from "../actions";

export function EditPatientForm({
  patient,
}: {
  patient: { id: string; name: string; email: string | null; phone: string | null; birthDate: string | null; treatmentStartedAt: string | null };
}) {
  const [state, action] = useActionState(updatePatient, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={patient.id} />
      <Field label="Nombre y apellido" name="name" autoComplete="off" defaultValue={state?.values?.name ?? patient.name} />
      <Field
        label="Celular"
        name="phone"
        type="tel"
        autoComplete="off"
        defaultValue={state?.values?.phone ?? patient.phone ?? ""}
        hint="Con código de área, por ejemplo 261 555 0123."
      />
      <Field
        label="Email (opcional)"
        name="email"
        type="email"
        autoComplete="off"
        required={false}
        defaultValue={state?.values?.email ?? patient.email ?? ""}
      />
      <Field
        label="Fecha de nacimiento (opcional)"
        name="birthDate"
        type="date"
        required={false}
        defaultValue={state?.values?.birthDate ?? patient.birthDate ?? ""}
        hint="Sirve para las estadísticas de edad."
      />
      <Field
        label="Inicio del tratamiento (opcional)"
        name="treatmentStartedAt"
        type="date"
        required={false}
        defaultValue={state?.values?.treatmentStartedAt ?? patient.treatmentStartedAt ?? ""}
      />
      <FormError message={state?.error} />
      {state?.ok ? (
        <p role="status" className="rounded-xl bg-verde-claro px-3.5 py-2.5 text-sm font-extrabold text-verde-oscuro">
          {state.ok}
        </p>
      ) : null}
      <SubmitButton>Guardar cambios</SubmitButton>
    </form>
  );
}

export function InvitationSection({ patientId, resetting }: { patientId: string; resetting: boolean }) {
  const [state, action] = useActionState(newInvitation, undefined);
  return (
    <div className="flex flex-col gap-4">
      <form action={action}>
        <input type="hidden" name="id" value={patientId} />
        <button
          type="submit"
          className="min-h-12 rounded-xl border-[1.5px] border-lima bg-lima-claro px-5 text-sm font-extrabold text-verde-oscuro hover:brightness-95"
        >
          {resetting ? "Generar link para nueva contraseña" : "Generar link de invitación"}
        </button>
      </form>
      <FormError message={state?.error} />
      {state?.invite ? <InvitePanel invite={state.invite} /> : null}
    </div>
  );
}

export function ActiveToggle({ patientId, active, name }: { patientId: string; active: boolean; name: string }) {
  const [state, action] = useActionState(setPatientActive, undefined);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (active && !window.confirm(`¿Bloquear el acceso de ${name}? Se cerrarán sus sesiones.`)) e.preventDefault();
      }}
      className="flex flex-col gap-3"
    >
      <input type="hidden" name="id" value={patientId} />
      <input type="hidden" name="active" value={active ? "false" : "true"} />
      <FormError message={state?.error} />
      {state?.ok ? (
        <p role="status" className="rounded-xl bg-verde-claro px-3.5 py-2.5 text-sm font-extrabold text-verde-oscuro">
          {state.ok}
        </p>
      ) : null}
      <button
        type="submit"
        className={`min-h-12 w-fit rounded-xl px-5 text-sm font-extrabold ${
          active ? "border-[1.5px] border-error bg-white text-error hover:bg-[#fbe9e9]" : "bg-verde text-white hover:bg-verde-oscuro"
        }`}
      >
        {active ? "Bloquear acceso" : "Desbloquear acceso"}
      </button>
    </form>
  );
}

export function DischargeToggle({
  patientId,
  discharged,
  name,
  futureTurnos,
  reasons,
}: {
  patientId: string;
  discharged: boolean;
  name: string;
  futureTurnos: number;
  reasons: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(setPatientDischarged, undefined);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (discharged) return;
        const extra = futureTurnos > 0 ? ` Tiene ${futureTurnos} ${futureTurnos === 1 ? "turno" : "turnos"} en la agenda: seguirán ahí hasta que los canceles.` : "";
        if (!window.confirm(`¿Dar de alta a ${name} por el motivo elegido? Conserva su cuenta y su historial, pero ya no se le agendan turnos.${extra}`)) e.preventDefault();
      }}
      className="flex flex-col gap-3"
    >
      <input type="hidden" name="id" value={patientId} />
      <input type="hidden" name="discharged" value={discharged ? "false" : "true"} />
      {!discharged && reasons.length > 0 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-extrabold">Alta por el motivo de consulta:</legend>
          {reasons.map((r) => (
            <label key={r.id} className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] font-bold">
              <input type="checkbox" name="reasonId" value={r.id} defaultChecked className="h-5 w-5 accent-[#2b6a62]" />
              {r.name}
            </label>
          ))}
        </fieldset>
      ) : null}
      {discharged ? (
        <label className="flex flex-col gap-1 text-sm font-extrabold">
          ¿Vuelve por otro motivo? (opcional)
          <input name="newReasons" maxLength={120} placeholder="Si es el mismo, dejalo vacío" className="h-12 rounded-xl border-[1.5px] border-borde bg-white px-3 text-[15px] font-semibold" />
        </label>
      ) : null}
      <FormError message={state?.error} />
      {state?.ok ? (
        <p role="status" className="rounded-xl bg-verde-claro px-3.5 py-2.5 text-sm font-extrabold text-verde-oscuro">
          {state.ok}
        </p>
      ) : null}
      <button
        type="submit"
        className={`min-h-12 w-fit rounded-xl px-5 text-sm font-extrabold ${
          discharged ? "border-[1.5px] border-lima bg-lima-claro text-verde-oscuro hover:brightness-95" : "bg-violeta text-violeta-texto hover:brightness-95"
        }`}
      >
        {discharged ? "Reabrir tratamiento" : "Dar de alta"}
      </button>
    </form>
  );
}
