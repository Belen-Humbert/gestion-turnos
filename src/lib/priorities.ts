import "server-only";
import { and, count, eq, gt, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { changeRequests, communityPosts, forumComments, libraryComments, users } from "@/db/schema";
import { RECENT_DAYS } from "./priorities-rules";

export type Priority = { id: string; label: string; count: number; href: string; detail?: string };

// Lo que Ana quiere revisar, en su orden: 1) pacientes nuevos, 2) reagendar, 3) foro, 4) biblioteca y comunidad.
export async function adminPriorities(): Promise<Priority[]> {
  const since = new Date(Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000);
  const recent = and(eq(users.role, "patient"), eq(users.active, true), isNull(users.dischargedAt), gt(users.createdAt, since));

  const [newPatients, reqs, forum, books, posts] = await Promise.all([
    db.select({ n: count() }).from(users).where(recent),
    db
      .select({ id: changeRequests.id, recent: gt(users.createdAt, since) })
      .from(changeRequests)
      .innerJoin(users, eq(users.id, changeRequests.patientId))
      .where(isNull(changeRequests.resolvedAt)),
    db
      .select({ recent: gt(users.createdAt, since) })
      .from(forumComments)
      .innerJoin(users, eq(users.id, forumComments.userId))
      .where(and(isNull(forumComments.hiddenAt), isNull(forumComments.adminSeenAt), eq(users.role, "patient"))),
    db
      .select({ n: count() })
      .from(libraryComments)
      .innerJoin(users, eq(users.id, libraryComments.userId))
      .where(and(isNull(libraryComments.hiddenAt), isNull(libraryComments.adminSeenAt), eq(users.role, "patient"))),
    db
      .select({
        pending: sql<number>`count(*) filter (where ${communityPosts.status} = 'pending')::int`,
        extensions: sql<number>`count(*) filter (where ${communityPosts.status} = 'approved' and ${communityPosts.extensionRequestedAt} is not null)::int`,
      })
      .from(communityPosts),
  ]);

  const reqNew = reqs.filter((r) => r.recent).length;
  const forumNew = forum.filter((r) => r.recent).length;
  const bookNew = books[0]?.n ?? 0;
  const pendingPosts = posts[0]?.pending ?? 0;
  const extensions = posts[0]?.extensions ?? 0;
  return [
    {
      id: "nuevos",
      label: "Pacientes nuevos: pedidos y mensajes",
      count: reqNew + forumNew,
      href: reqNew > 0 ? "/admin/pedidos" : "/admin/foro",
      detail: `${newPatients[0]?.n ?? 0} paciente(s) en sus primeros ${RECENT_DAYS} días`,
    },
    { id: "reagendar", label: "Cambios de turno por reagendar", count: reqs.length - reqNew, href: "/admin/pedidos" },
    { id: "foro", label: "Mensajes nuevos en el Foro", count: forum.length - forumNew, href: "/admin/foro" },
    {
      id: "biblioteca",
      label: "Biblioteca y Comunidad",
      count: bookNew + pendingPosts + extensions,
      href: pendingPosts > 0 ? "/admin/comunidad" : extensions > 0 ? "/admin/comunidad?tab=extensiones" : "/admin/biblioteca",
      detail: [
        bookNew > 0 ? `${bookNew} comentario(s) en libros` : null,
        pendingPosts > 0 ? `${pendingPosts} propuesta(s) por aprobar` : null,
        extensions > 0 ? `${extensions} pedido(s) de más tiempo` : null,
      ]
        .filter(Boolean)
        .join(" · "),
    },  ];
}
