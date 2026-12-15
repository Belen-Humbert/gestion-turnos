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
    +string passwordHash
    +date birthDate
    +date treatmentStartedAt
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
    +datetime createdAt
  }

  class ConsultationReason {
    +uuid id
    +string name
    +string nameKey
  }

  class TherapeuticTool {
    +uuid id
    +string name
    +string nameKey
  }

  class PatientDischarge {
    +uuid id
    +string[] reasons
    +datetime dischargedAt
    +datetime reopenedAt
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
    +datetime extensionRequestedAt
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
  User "*" --> "*" ConsultationReason : motivos de consulta
  User "1" --> "*" PatientDischarge : historial de altas
  PatientNote "*" --> "0..1" ConsultationReason : motivo
  PatientNote "*" --> "0..1" Event : turno (uno por turno)
  PatientNote "*" --> "*" TherapeuticTool : herramientas usadas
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
  Publicada --> Publicada: el paciente pide más tiempo y Ana extiende
  Vencida --> Publicada: Ana renueva
  Publicada --> [*]: Ana elimina
  En_revision --> [*]: el paciente retira
```

### Paciente

El **estado** del paciente depende solo del tratamiento. Usar o no la app es un dato aparte: si no tiene contraseña (`passwordHash` vacío) figura *Sin la app*, pero sigue *En tratamiento* y Ana le lleva todo igual.

```mermaid
stateDiagram-v2
  [*] --> EnTratamiento: Ana lo agrega
  EnTratamiento --> DadoDeAlta: alta por motivo de consulta
  DadoDeAlta --> EnTratamiento: Ana reabre (mismo motivo u otro)
  EnTratamiento --> Bloqueado: Ana bloquea el acceso
  DadoDeAlta --> Bloqueado: Ana bloquea el acceso
  Bloqueado --> EnTratamiento: Ana desbloquea
```

```mermaid
stateDiagram-v2
  [*] --> SinLaApp: Ana lo agrega
  SinLaApp --> ConLaApp: acepta la invitación y crea su contraseña
  ConLaApp --> ConLaApp: Ana genera un link si olvidó la contraseña
```

Un paciente **dado de alta** conserva la cuenta (puede seguir en la comunidad), las notas y el historial, pero ya no se le agendan turnos. Uno **bloqueado** conserva su historial pero no puede ingresar.

### Turno

- **Sin confirmar** → el paciente confirma → **Confirmado**. Si Ana cambia el horario, vuelve a *sin confirmar*.
- **Pago:** Pendiente → Pagó en efectivo / Pagó por transferencia.
- **Cancelado:** libera el horario; conserva el registro.

## Reglas que protege la base de datos

- Dos eventos activos **no pueden superponerse** (restricción de exclusión `events_no_overlap`).
- Un solo **pedido de cambio abierto** por cita.
- Un turno tiene como máximo **un registro de consulta**.
- Los nombres de motivos y de herramientas son **únicos** sin importar tildes o mayúsculas.
- Un recordatorio por cita, momento y canal (no se duplica).
- El email, el celular normalizado y el nombre de usuario normalizado son **únicos**.
- De los tokens (invitaciones, recuperar contraseña, sesiones) solo se guarda el **hash**.
