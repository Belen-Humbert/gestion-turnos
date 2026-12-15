import type { Metadata } from "next";
import Link from "next/link";
import { MailIcon, PhoneIcon, SearchIcon } from "@/components/icons";
import { isRecent } from "@/lib/priorities-rules";
import { AVATAR_STYLE, NoAppChip, StatusBadge } from "@/components/status-badge";
import { listPatients, type PatientFilter } from "@/lib/patients";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Pacientes" };

const FILTERS: { value: PatientFilter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "activos", label: "En tratamiento" },
  { value: "sinapp", label: "Sin la app" },
  { value: "alta", label: "Dados de alta" },
  { value: "bloqueados", label: "Bloqueados" },
];

function parseFilter(v: string | string[] | undefined): PatientFilter {
  const value = Array.isArray(v) ? v[0] : v;
  return FILTERS.some((f) => f.value === value) ? (value as PatientFilter) : "todos";
}

export default async function PatientsPage({ searchParams }: PageProps<"/admin/pacientes">) {
  await requireUser("admin");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const filter = parseFilter(sp.estado);
  const patients = await listPatients({ q, filter });

  const href = (estado: PatientFilter) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (estado !== "todos") params.set("estado", estado);
    const qs = params.toString();
    return qs ? `/admin/pacientes?${qs}` : "/admin/pacientes";
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Pacientes</h1>
          <p className="mt-1 text-[15px] font-semibold text-suave">
            {patients.length} {patients.length === 1 ? "paciente" : "pacientes"}
          </p>
        </div>
        <Link
          href="/admin/pacientes/nuevo"
          className="flex min-h-12 items-center rounded-2xl bg-verde px-5 text-[15px] font-extrabold text-white hover:bg-verde-oscuro"
        >
          Agregar paciente
        </Link>
      </header>

      <form action="/admin/pacientes" className="flex gap-2.5">
        {filter !== "todos" ? <input type="hidden" name="estado" value={filter} /> : null}
        <label htmlFor="q" className="sr-only">
          Buscar por nombre, celular o email
        </label>
        <div className="relative flex-1">
          <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-suave"><SearchIcon size={18} /></span>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Buscar por nombre, celular o email"
            className="h-12 w-full rounded-xl border-[1.5px] border-borde bg-white pl-10 pr-3.5 text-base font-semibold"
          />
        </div>
        <button className="min-h-12 rounded-xl border-[1.5px] border-lima bg-lima-claro px-5 text-sm font-extrabold text-verde-oscuro hover:brightness-95">
          Buscar
        </button>
      </form>

      <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={href(f.value)}
            aria-current={filter === f.value ? "true" : undefined}
            className={`flex min-h-11 items-center rounded-full px-4 text-sm font-bold ${
              filter === f.value
                ? "bg-verde text-white"
                : "border border-borde bg-white text-[#44524d] hover:border-lima hover:bg-lima-claro"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {patients.length === 0 ? (
        <div className="rounded-[18px] border border-borde bg-white p-8 text-center">
          <p className="text-base font-bold">
            {q || filter !== "todos" ? "No hay pacientes con ese filtro." : "Todavía no cargaste pacientes."}
          </p>
          {!q && filter === "todos" ? (
            <p className="mt-1 text-sm font-semibold text-suave">
              Agregá el primero. Si querés, también lo invitás a usar la app.
            </p>
          ) : null}
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {patients.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/pacientes/${p.id}`}
                className="flex min-h-[68px] items-center gap-3.5 rounded-[18px] border border-borde bg-white px-4 py-3 hover:border-lima"
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-extrabold ring-2 ${AVATAR_STYLE[p.status]}`}>
                  {p.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-base font-extrabold">{p.name}</span>
                    {isRecent(p.createdAt) && p.status !== "discharged" ? (
                      <span className="shrink-0 rounded-full bg-lima-claro px-2 py-0.5 text-[11px] font-extrabold text-verde-oscuro">Nuevo/a</span>
                    ) : null}
                    {!p.hasApp && p.status !== "blocked" ? <NoAppChip /> : null}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[13px] font-semibold text-suave">
                    {p.phone ? (
                      <span className="inline-flex items-center gap-1.5">
                        <PhoneIcon size={15} /> {p.phone}
                      </span>
                    ) : null}
                    {p.email ? (
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <MailIcon size={15} /> <span className="truncate">{p.email}</span>
                      </span>
                    ) : null}
                  </span>
                </span>
                <StatusBadge status={p.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
