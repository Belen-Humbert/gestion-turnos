import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CommentsSection } from "@/components/forum/comments";
import { ConfirmForm } from "@/components/forum/confirm-form";
import { BookForm } from "@/components/library/book-form";
import { Cover, OwnerTag, StatusLabel, StatusMark } from "@/components/library/book-grid";
import { getBook, listBookComments } from "@/lib/library/queries";
import { getParticipation } from "@/lib/participation";
import { requireUser } from "@/lib/session";
import { deleteBook, setLent } from "@/app/admin/biblioteca/actions";
import { addBookComment, deleteOwnBookComment } from "../actions";

export const metadata: Metadata = { title: "Libro" };

export default async function Page({ params }: PageProps<"/paciente/biblioteca/[id]">) {
  const user = await requireUser("patient");
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const book = await getBook(id, user);
  if (!book) notFound();
  const [comments, participation] = await Promise.all([listBookComments(id, user), getParticipation(user.id)]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <Link href="/paciente/biblioteca" className="text-sm font-extrabold text-verde underline">← Volver a la biblioteca</Link>
      <header className="flex flex-wrap gap-5 rounded-[22px] border border-borde bg-white p-6">
        <span className="relative block aspect-[2/3] w-36 shrink-0 overflow-hidden rounded-xl bg-fondo">
          <Cover id={book.id} title={book.title} />
          <span className="absolute right-2 top-2">
            <StatusMark lent={book.lent} />
          </span>
        </span>
        <div className="flex min-w-[200px] flex-1 flex-col gap-2">
          <h1 className="break-words text-2xl font-extrabold leading-tight">{book.title}</h1>
          <p className="text-[15px] font-bold text-suave">{book.author}</p>
          <div className="flex flex-wrap items-center gap-2">
            <StatusLabel lent={book.lent} />
            {book.owner ? <OwnerTag owner={book.mine ? "vos" : book.owner} /> : null}
          </div>
          <p className="text-sm font-semibold text-suave">
            {book.owner
              ? book.mine
                ? "Es tu libro. Cuando alguien te lo pida en los comentarios, marcalo como prestado."
                : book.lent
                  ? "Ahora está prestado. Podés comentarlo igual."
                  : "Para pedirlo prestado, escribí un comentario: esa persona te va a responder acá."
              : book.lent
                ? "Ahora está prestado. Podés comentarlo igual."
                : "Está disponible en el consultorio."}
          </p>
          {book.mine ? (
            <form action={setLent} className="mt-auto pt-2">
              <input type="hidden" name="id" value={book.id} />
              <input type="hidden" name="lent" value={book.lent ? "0" : "1"} />
              <button type="submit" className={`min-h-12 rounded-xl px-5 text-sm font-extrabold transition ${book.lent ? "bg-verde text-white hover:bg-verde-oscuro" : "bg-[#e07a1f] text-white hover:brightness-95"}`}>
                {book.lent ? "Marcar como disponible" : "Marcar como prestado"}
              </button>
            </form>
          ) : null}
        </div>
      </header>
      <CommentsSection
        postId={id}
        comments={comments}
        viewer="patient"
        commentsOpen
        commentAction={addBookComment}
        deleteOwn={deleteOwnBookComment}
        openReplies
        label="este libro"
        needsAlias={!participation.alias}
      />

      {book.mine ? (
        <>
          <details className="rounded-[22px] border border-borde bg-white p-6">
            <summary className="cursor-pointer text-lg font-extrabold">Editar mi libro</summary>
            <div className="mt-4">
              <BookForm book={{ id: book.id, title: book.title, author: book.author }} />
            </div>
          </details>
          <section aria-label="Eliminar" className="rounded-[22px] border border-borde bg-white p-6">
            <h2 className="mb-1 text-lg font-extrabold">Quitar mi libro</h2>
            <p className="mb-4 text-sm font-semibold text-suave">Se borra el libro, su portada y sus comentarios.</p>
            <ConfirmForm action={deleteBook} message="¿Quitar este libro y sus comentarios? No se puede deshacer.">
              <input type="hidden" name="id" value={book.id} />
              <button type="submit" className="min-h-12 rounded-xl border-[1.5px] border-error bg-white px-5 text-sm font-extrabold text-error hover:bg-[#fbe9e9]">Quitar libro</button>
            </ConfirmForm>
          </section>
        </>
      ) : null}
    </div>
  );
}
