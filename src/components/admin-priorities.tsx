import Link from "next/link";
import type { Priority } from "@/lib/priorities";

// Resumen discreto de lo pendiente, en el orden de prioridad de Ana. Se puede plegar.
export function AdminPriorities({ items }: { items: Priority[] }) {
  const pending = items.filter((i) => i.count > 0);
  return (
    <details open={pending.length > 0} className="group rounded-[22px] border border-l-[5px] border-borde border-l-lima bg-white">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 text-[15px] font-extrabold">
        <span>Para revisar hoy</span>
        <span className="text-[13px] font-bold text-suave">{pending.length === 0 ? "Todo al día" : `${pending.length} ${pending.length === 1 ? "tema" : "temas"}`}</span>
      </summary>
      {pending.length > 0 ? (
        <ol className="flex flex-col gap-1.5 px-3 pb-3">
          {items.map((it, i) =>
            it.count > 0 ? (
              <li key={it.id}>
                <Link href={it.href} className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-lima-claro">
                  <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-lima-claro text-[13px] font-extrabold text-verde-oscuro">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold">{it.label}</span>
                    {it.detail ? <span className="block text-[13px] font-semibold text-suave">{it.detail}</span> : null}
                  </span>
                  <span className="rounded-full bg-verde px-2.5 py-0.5 text-sm font-extrabold text-white">{it.count}</span>
                </Link>
              </li>
            ) : null,
          )}
        </ol>
      ) : null}
    </details>
  );
}
