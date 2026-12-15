"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormError } from "@/components/form-bits";
import { InvitePanel } from "@/components/invite-panel";
import { createPatient } from "../actions";

export function NewPatientForm() {
  const [state, action] = useActionState(createPatient, undefined);

  if (state?.patientId) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-xl bg-verde-claro px-4 py-3 text-sm font-extrabold text-verde-oscuro">
          Paciente creado.
        </p>
        {state.invite ? (
          <InvitePanel invite={state.invite} />
        ) : (
          <p className="text-sm font-semibold text-suave">
            Quedó cargado sin la app. Si más adelante quiere usarla, generás su invitación desde su perfil.
          </p>
        )}
        <div className="flex flex-wrap gap-2.5">
          <Link
            href={`/admin/pacientes/${state.patientId}`}
            className="flex min-h-12 items-center rounded-xl bg-verde px-5 text-sm font-extrabold text-white hover:bg-verde-oscuro"
          >
            Ver perfil
          </Link>
          <Link
            href="/admin/pacientes/nuevo"
            className="flex min-h-12 items-center rounded-xl border-[1.5px] border-borde bg-white px-5 text-sm font-extrabold"
          >
            Agregar otro
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4 rounded-[22px] border border-borde bg-white p-6">
      <Field label="Nombre y apellido" name="name" autoComplete="off" defaultValue={state?.values?.name} />
      <Field
        label="Celular"
        name="phone"
        type="tel"
        autoComplete="off"
        defaultValue={state?.values?.phone}
        hint="Con código de área, por ejemplo 261 555 0123. Por acá se comunica Ana con el paciente, y con este número ingresa a la app si no tiene email."
      />
      <Field
        label="Email (opcional)"
        name="email"
        type="email"
        autoComplete="off"
        required={false}
        defaultValue={state?.values?.email}
        hint="Si no tiene, no pasa nada: ingresa con su celular."
      />
      <Field
        label="Fecha de nacimiento (opcional)"
        name="birthDate"
        type="date"
        required={false}
        defaultValue={state?.values?.birthDate}
        hint="Sirve para las estadísticas de edad."
      />
      <Field
        label="Inicio del tratamiento (opcional)"
        name="treatmentStartedAt"
        type="date"
        required={false}
        defaultValue={state?.values?.treatmentStartedAt}
      />
      <FormError message={state?.error} />
      <p className="text-sm font-semibold text-suave">
        Usar la app es opcional. Sin invitación igual podés llevar sus turnos, pagos y notas.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" className="min-h-12 rounded-xl bg-verde px-5 text-sm font-extrabold text-white hover:bg-verde-oscuro">
          Guardar
        </button>
        <button
          type="submit"
          name="invite"
          value="1"
          className="min-h-12 rounded-xl border-[1.5px] border-lima bg-lima-claro px-5 text-sm font-extrabold text-verde-oscuro hover:brightness-95"
        >
          Guardar y generar invitación
        </button>
      </div>
    </form>
  );
}
