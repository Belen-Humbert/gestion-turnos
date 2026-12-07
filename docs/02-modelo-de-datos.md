# Modelo de datos

Base de datos PostgreSQL, definida en `src/db/schema.ts` (migraciones en `drizzle/`).

## Diagrama de clases

```mermaid
classDiagram
  direction LR

  class User {
    +uuid id
    +Role role
    +string name
    +string email
    +string phone
    +string phoneKey
    +bool active
    +datetime dischargedAt
    +string alias
    +string aliasKey
    +bool useForum
    +bool useLibrary
    +bool useCommunity
    +bool remindEmail
    +bool remindPush
    +bool remind24h
    +bool remind2h
    +bool notifyForum
  }

  class Event {
    +uuid id
    +Kind kind
    +string title
    +datetime startsAt
    +datetime endsAt
    +string location
    +string privateNote
    +datetime confirmedAt
    +PaymentStatus paymentStatus
    +datetime cancelledAt
    +uuid seriesId
  }

  class ChangeRequest {
    +uuid id
    +string message
    +datetime resolvedAt
  }

  class PatientNote {
    +uuid id
    +string body
  }

  class ReminderLog {
    +string kind
    +string channel
    +datetime sentAt
  }

  class ForumPost {
    +uuid id
    +string title
    +string body
    +bool commentsOpen
    +datetime notifiedAt
  }

  class ForumAttachment {
    +string kind
    +string label
    +string url
    +string storageKey
    +int sizeBytes
  }

  class ForumComment {
    +uuid id
    +string body
    +datetime hiddenAt
    +datetime adminHeartedAt
    +datetime adminSeenAt
  }

  class LibraryBook {
    +uuid id
    +string title
    +string author
    +string coverKey
    +datetime lentAt
    +datetime hiddenAt
  }

  class LibraryComment {
    +uuid id
    +string body
    +datetime hiddenAt
  }

  class CommunityPost {
    +uuid id
    +string title
    +string description
    +string link
    +CommunityStatus status
    +string moderatorNote
    +datetime approvedAt
    +datetime expiresAt
  }

  class Session
  class Invitation
  class PasswordReset
  class PushSubscription

  User "1" --> "*" Session
  User "1" --> "*" Invitation
  User "1" --> "*" PasswordReset
  User "1" --> "*" PushSubscription
  User "1" --> "*" Event : paciente
  User "1" --> "*" PatientNote : paciente
  Event "1" --> "*" ChangeRequest
  User "1" --> "*" ChangeRequest
  Event "1" --> "*" ReminderLog
  ForumPost "1" --> "*" ForumAttachment
  ForumPost "1" --> "*" ForumComment
  ForumComment "1" --> "*" ForumComment : respuestas
  User "1" --> "*" ForumComment
  LibraryBook "1" --> "*" LibraryComment
  LibraryComment "1" --> "*" LibraryComment : respuestas
  User "1" --> "*" LibraryComment
  User "0..1" --> "*" LibraryBook : dueño (paciente)
  User "1" --> "*" CommunityPost : autor
```

## Estados

### Publicación de la Comunidad

```mermaid
stateDiagram-v2
  [*] --> En_revision: el paciente envía
  [*] --> Publicada: Ana publica
  En_revision --> Publicada: Ana aprueba
  En_revision --> Con_cambios: Ana pide modificaciones
  Con_cambios --> En_revision: el paciente corrige y reenvía
  Publicada --> Vencida: pasa un mes
  Vencida --> Publicada: Ana renueva
  Publicada --> [*]: Ana elimina
  En_revision --> [*]: el paciente retira
```

### Paciente

```mermaid
stateDiagram-v2
  [*] --> Invitado: Ana lo da de alta
  Invitado --> Activo: crea su contraseña
  Activo --> Bloqueado: Ana bloquea el acceso
  Bloqueado --> Activo: Ana desbloquea
  Activo --> DadoDeAlta: fin del tratamiento
  DadoDeAlta --> Activo: Ana reabre el tratamiento
```

Un paciente **dado de alta** conserva la cuenta (puede seguir en la comunidad), pero ya no se le agendan turnos. Uno **bloqueado** conserva su historial pero no puede ingresar.

### Turno

- **Sin confirmar** → el paciente confirma → **Confirmado**. Si Ana cambia el horario, vuelve a *sin confirmar*.
- **Pago:** Pendiente → Pagó en efectivo / Pagó por transferencia.
- **Cancelado:** libera el horario; conserva el registro.

## Reglas que protege la base de datos

- Dos eventos activos **no pueden superponerse** (restricción de exclusión `events_no_overlap`).
- Un solo **pedido de cambio abierto** por cita.
- Un recordatorio por cita, momento y canal (no se duplica).
- El email, el celular normalizado y el nombre de usuario normalizado son **únicos**.
- De los tokens (invitaciones, recuperar contraseña, sesiones) solo se guarda el **hash**.
