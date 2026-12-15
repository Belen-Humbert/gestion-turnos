import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const eventKindEnum = pgEnum("event_kind", ["appointment", "other"]);

// Cómo se pagó cada turno. «pending» = todavía no se pagó.
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "cash", "transfer"]);
export const roleEnum = pgEnum("role", ["admin", "patient"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  role: roleEnum("role").notNull(),
  name: text("name").notNull(),
  // Opcional: hay pacientes que no usan email. Entonces ingresan con el celular.
  email: text("email").unique(),
  phone: text("phone"),
  // Celular normalizado (formato de WhatsApp, 549 + 10 dígitos): sirve para ingresar y para no repetir pacientes.
  phoneKey: text("phone_key").unique(),
  // Null hasta que el paciente acepta la invitación y crea su contraseña.
  passwordHash: text("password_hash"),
  // Un paciente con el acceso bloqueado conserva su historial pero no puede ingresar.
  active: boolean("active").notNull().default(true),
  // Datos del paciente para las estadísticas de Ana (opcionales): fecha de nacimiento (edad) e inicio del tratamiento.
  birthDate: date("birth_date"),
  treatmentStartedAt: date("treatment_started_at"),
  // Paciente dado de alta (terminó su tratamiento): conserva la cuenta para seguir en la comunidad, pero ya no tiene turnos.
  dischargedAt: timestamp("discharged_at", { withTimezone: true }),
  // Preferencias de recordatorio del paciente (el paso 4 las usa para decidir qué enviar).
  remindEmail: boolean("remind_email").notNull().default(true),
  remindPush: boolean("remind_push").notNull().default(true),
  remind24h: boolean("remind_24h").notNull().default(true),
  remind2h: boolean("remind_2h").notNull().default(true),
  // Si quiere que le avisen cuando se publica material nuevo en el foro (por los canales de arriba).
  notifyForum: boolean("notify_forum").notNull().default(true),
  // Nombre de usuario ficticio: es lo único que ven los otros pacientes de quien participa (Foro, Biblioteca, Comunidad).
  alias: text("alias"),
  // Versión normalizada (sin tildes ni mayúsculas) para que no se repita.
  aliasKey: text("alias_key").unique(),
  // Cada paciente elige si ve y participa en estas secciones. El resto de la app funciona igual.
  useForum: boolean("use_forum").notNull().default(true),
  useLibrary: boolean("use_library").notNull().default(true),
  useCommunity: boolean("use_community").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Se guarda solo el hash del token: el token real viaja únicamente en el link.
export const invitations = pgTable(
  "invitations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("invitations_user_idx").on(t.userId)],
);

// Recuperación de contraseña: igual que las invitaciones, solo se guarda el hash del token y vence rápido.
export const passwordResets = pgTable(
  "password_resets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("password_resets_user_idx").on(t.userId)],
);

// Contador de intentos para frenar fuerza bruta. Vive en la base para que valga con varias instancias y
// sobreviva a reinicios. La clave se guarda hasheada: no quedan emails ni IP en claro.
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

// Sesiones en base de datos: se pueden revocar (por ejemplo al desactivar a un paciente).
export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export type User = typeof users.$inferSelect;
export type Role = User["role"];

// Agenda de la administradora: citas con pacientes y otros eventos (clases, compromisos).
// Dos eventos activos nunca se superponen: lo garantiza una restricción de exclusión en la
// base (ver la migración events_no_overlap), además del chequeo con mensaje claro en la app.
export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: eventKindEnum("kind").notNull(),
    // Solo para citas.
    patientId: uuid("patient_id").references(() => users.id, { onDelete: "restrict" }),
    // Solo para otros eventos.
    title: text("title"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    location: text("location"),
    // Nota privada: solo la ve la administradora.
    privateNote: text("private_note"),
    // Cuando el paciente confirma asistencia (paso 3). Mientras es null, la cita está sin confirmar.
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    // Pago del turno (solo se usa en las citas).
    paymentStatus: paymentStatusEnum("payment_status").notNull().default("pending"),
    // Cancelar libera el horario pero conserva el registro.
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    // Las repeticiones semanales comparten la serie.
    seriesId: uuid("series_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("events_starts_idx").on(t.startsAt),
    index("events_patient_idx").on(t.patientId),
    index("events_series_idx").on(t.seriesId),
    check("events_range_ok", sql`${t.endsAt} > ${t.startsAt}`),
    check(
      "events_kind_fields",
      sql`(${t.kind} = 'appointment' and ${t.patientId} is not null) or (${t.kind} = 'other' and ${t.title} is not null)`,
    ),
  ],
);

export type CalendarEvent = typeof events.$inferSelect;

// Notas privadas sobre un paciente. Solo las ve la administradora: ninguna pantalla ni
// notificación del paciente debe leer esta tabla.
export const patientNotes = pgTable(
  "patient_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    patientId: uuid("patient_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    // Puede quedar vacío si el registro de la consulta tiene motivo o herramientas.
    body: text("body").notNull().default(""),
    // Motivo de consulta al que corresponde este registro (opcional).
    reasonId: uuid("reason_id").references((): AnyPgColumn => consultationReasons.id, { onDelete: "set null" }),
    // Turno al que corresponde el registro (seguimiento de esa consulta). Un turno tiene como máximo un registro.
    eventId: uuid("event_id").references((): AnyPgColumn => events.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("patient_notes_patient_idx").on(t.patientId, t.createdAt),
    uniqueIndex("patient_notes_event_uq").on(t.eventId).where(sql`${t.eventId} is not null`),
  ],
);

// Lista de motivos de consulta de Ana (ansiedad, duelo…). nameKey evita repetidos por tildes o mayúsculas.
export const consultationReasons = pgTable("consultation_reasons", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  nameKey: text("name_key").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Lista de herramientas terapéuticas de Ana.
export const therapeuticTools = pgTable("therapeutic_tools", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  nameKey: text("name_key").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Motivos por los que consulta cada paciente (puede tener varios).
export const patientReasons = pgTable(
  "patient_reasons",
  {
    patientId: uuid("patient_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reasonId: uuid("reason_id")
      .notNull()
      .references(() => consultationReasons.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("patient_reasons_uq").on(t.patientId, t.reasonId)],
);

// Herramientas usadas en cada registro de consulta.
export const patientNoteTools = pgTable(
  "patient_note_tools",
  {
    noteId: uuid("note_id")
      .notNull()
      .references(() => patientNotes.id, { onDelete: "cascade" }),
    toolId: uuid("tool_id")
      .notNull()
      .references(() => therapeuticTools.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("patient_note_tools_uq").on(t.noteId, t.toolId)],
);

// Historial de altas: cada alta anota por qué motivo(s) (nombres al momento del alta) y si después se reabrió.
export const patientDischarges = pgTable(
  "patient_discharges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    patientId: uuid("patient_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reasons: text("reasons").array().notNull().default(sql`'{}'::text[]`),
    dischargedAt: timestamp("discharged_at", { withTimezone: true }).notNull().defaultNow(),
    reopenedAt: timestamp("reopened_at", { withTimezone: true }),
  },
  (t) => [index("patient_discharges_patient_idx").on(t.patientId, t.dischargedAt)],
);

// Pedidos de cambio de turno: el paciente no reprograma, solo avisa con un mensaje y la
// administradora decide. Como máximo un pedido abierto por cita.
export const changeRequests = pgTable(
  "change_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "restrict" }),
    patientId: uuid("patient_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    message: text("message").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [
    index("change_requests_patient_idx").on(t.patientId),
    uniqueIndex("change_requests_one_open_idx").on(t.eventId).where(sql`${t.resolvedAt} is null`),
  ],
);

// Dispositivos del paciente que activaron las notificaciones (Web Push).
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull().unique(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("push_subscriptions_user_idx").on(t.userId)],
);

// Un recordatorio por cita, momento y canal: la restricción única evita enviarlo dos veces
// aunque el proceso corra varias veces o en paralelo.
export const reminderLog = pgTable(
  "reminder_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    channel: text("channel").notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("reminder_log_unique_idx").on(t.eventId, t.kind, t.channel),
    check("reminder_log_kind_ok", sql`${t.kind} in ('24h', '2h')`),
    check("reminder_log_channel_ok", sql`${t.channel} in ('email', 'push')`),
  ],
);

// --- Foro -------------------------------------------------------------------------------------
// Solo la administradora publica. Los pacientes leen y comentan.
export const forumPosts = pgTable(
  "forum_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    body: text("body").notNull().default(""),
    // Si es false, los pacientes no pueden agregar comentarios nuevos.
    commentsOpen: boolean("comments_open").notNull().default(true),
    // Última vez que se avisó a los pacientes de esta publicación (null = nunca).
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("forum_posts_created_idx").on(t.createdAt)],
);

// Un adjunto es un archivo subido al almacenamiento (audio, documento, imagen) o un enlace externo.
export const forumAttachments = pgTable(
  "forum_attachments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => forumPosts.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    // Texto que ve el paciente: el nombre del archivo o el título del enlace.
    label: text("label").notNull(),
    url: text("url"),
    storageKey: text("storage_key").unique(),
    fileName: text("file_name"),
    contentType: text("content_type"),
    sizeBytes: integer("size_bytes"),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("forum_attachments_post_idx").on(t.postId, t.position),
    check("forum_attachments_kind_ok", sql`${t.kind} in ('file', 'link')`),
    check(
      "forum_attachments_shape",
      sql`(${t.kind} = 'file' and ${t.storageKey} is not null and ${t.contentType} is not null) or (${t.kind} = 'link' and ${t.url} is not null)`,
    ),
  ],
);

// Comentarios de pacientes (y respuestas de la administradora). Ocultar es la moderación: el
// comentario deja de verse para los pacientes pero la administradora lo conserva y lo puede restaurar.
export const forumComments = pgTable(
  "forum_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => forumPosts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
    // Cuando la administradora lo vio; sirve para el aviso de comentarios nuevos.
    adminSeenAt: timestamp("admin_seen_at", { withTimezone: true }),
    // Respuesta a otro comentario (un solo nivel: responder a una respuesta cuelga del comentario original).
    parentId: uuid("parent_id").references((): AnyPgColumn => forumComments.id, { onDelete: "cascade" }),
    // "Me gusta" (corazón) de la administradora.
    adminHeartedAt: timestamp("admin_hearted_at", { withTimezone: true }),
    // Cuando la autora del comentario vio el corazón de Ana (o su respuesta, si esta fila es una respuesta de Ana).
    ownerSeenAt: timestamp("owner_seen_at", { withTimezone: true }),
  },
  (t) => [
    index("forum_comments_post_idx").on(t.postId, t.createdAt),
    index("forum_comments_user_idx").on(t.userId, t.createdAt),
  ],
);

// --- Biblioteca -------------------------------------------------------------------------------
// Libros físicos de Ana. Ella los carga (portada, título y autor) y marca cuáles están prestados.
// Ana y los pacientes pueden comentar cada libro y responderse entre sí.
export const libraryBooks = pgTable(
  "library_books",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    author: text("author").notNull(),
    // Foto de la portada, guardada en el almacenamiento (clave "library/<id>.<ext>").
    coverKey: text("cover_key").notNull().unique(),
    coverContentType: text("cover_content_type").notNull(),
    // null = disponible; con fecha = prestado.
    lentAt: timestamp("lent_at", { withTimezone: true }),
    // null = libro del consultorio; con id = libro de un paciente (que lo presta a otros).
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "cascade" }),
    // Ana puede ocultar un libro: deja de verse para los pacientes.
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("library_books_created_idx").on(t.createdAt), index("library_books_owner_idx").on(t.ownerId)],
);

export const libraryComments = pgTable(
  "library_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookId: uuid("book_id")
      .notNull()
      .references(() => libraryBooks.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    // Respuesta a otro comentario (un solo nivel: responder a una respuesta cuelga del comentario original).
    parentId: uuid("parent_id").references((): AnyPgColumn => libraryComments.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    // Ocultar es la moderación: deja de verse para los pacientes pero Ana lo conserva.
    hiddenAt: timestamp("hidden_at", { withTimezone: true }),
    // Cuando Ana lo vio; sirve para marcar «Nuevo».
    adminSeenAt: timestamp("admin_seen_at", { withTimezone: true }),
  },
  (t) => [
    index("library_comments_book_idx").on(t.bookId, t.createdAt),
    index("library_comments_user_idx").on(t.userId, t.createdAt),
  ],
);

// --- Comunidad --------------------------------------------------------------------------------
// Publicaciones entre pacientes (emprendimientos, eventos, películas, etc.), moderadas por Ana.
// pending = esperando revisión · changes = Ana pidió modificaciones · approved = visible hasta expiresAt.
export const communityStatusEnum = pgEnum("community_status", ["pending", "changes", "approved"]);

export const communityPosts = pgTable(
  "community_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    link: text("link"),
    status: communityStatusEnum("status").notNull().default("pending"),
    // Lo que Ana le pidió cambiar al paciente (solo con status = changes).
    moderatorNote: text("moderator_note"),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    // Una publicación aprobada dura un mes.
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    // El autor vio la decisión de Ana (sirve para avisar en el menú).
    authorSeenAt: timestamp("author_seen_at", { withTimezone: true }),
    // El paciente pidió que Ana extienda el plazo; se borra cuando ella extiende o descarta el pedido.
    extensionRequestedAt: timestamp("extension_requested_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("community_posts_status_idx").on(t.status, t.expiresAt),
    index("community_posts_author_idx").on(t.authorId, t.createdAt),
  ],
);
