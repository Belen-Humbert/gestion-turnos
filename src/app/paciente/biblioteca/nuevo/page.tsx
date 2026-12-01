import type { Metadata } from "next";
import Link from "next/link";
import { BookForm } from "@/components/library/book-form";
import { participationError } from "@/lib/participation";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Agregar mi libro" };

export default async function Page() {
  const user = await requireUser("patient");
  const blocked = await participationError(user, "library");
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <Link href="/paciente/biblioteca" className="text-sm font-extrabold text-verde underline">← Volver a la biblioteca</Link>
      <header>
        <h1 className="text-3xl font-extrabold">Agregar mi libro</h1>
        <p className="mt-1 text-[15px] font-semibold text-suave">
          Subí la foto de la portada, el título y el autor. Los demás lo ven con tu nombre de usuario y te piden el préstamo con un comentario.
        </p>
      </header>
      {blocked ? (
        <div className="flex flex-col gap-3 rounded-[22px] border border-borde bg-amarillo-claro p-6">
          <p className="text-[15px] font-bold">{blocked}</p>
          <Link href="/paciente/perfil?seccion=privacidad" className="inline-flex min-h-11 w-fit items-center rounded-xl bg-verde px-5 text-sm font-extrabold text-white">Ir a Privacidad</Link>
        </div>
      ) : (
        <section className="rounded-[22px] border border-borde bg-white p-6">
          <BookForm />
        </section>
      )}
    </div>
  );
}
