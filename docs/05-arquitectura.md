# Arquitectura y funcionamiento

## Piezas

```mermaid
flowchart TB
  subgraph Cliente
    Nav["Navegador / PWA instalada<br/>(celular o computadora)"]
    SW["Service worker<br/>(notificaciones push, sin caché de datos)"]
  end

  subgraph Servidor["Servidor Next.js 16"]
    UI["Páginas (React 19, App Router)"]
    SA["Acciones del servidor<br/>(formularios y validaciones con zod)"]
    API["Rutas /api<br/>archivos protegidos y cron"]
    LIB["Reglas de negocio<br/>agenda, pagos, alias, comunidad"]
  end

  DB[("PostgreSQL<br/>Drizzle ORM")]
  ST[("Almacenamiento de archivos<br/>local hoy, R2/S3 en producción")]
  MAIL["Servidor de email (SMTP)"]
  PUSH["Servicios push<br/>de Chrome, Firefox, Safari"]
  CRON["Programador externo<br/>cada ~10 minutos"]

  Nav --> UI
  Nav --> SA
  Nav -- "subida directa con URL firmada" --> ST
  UI --> LIB
  SA --> LIB
  LIB --> DB
  API --> ST
  CRON -- "POST /api/cron/reminders" --> API
  API --> LIB
  LIB --> MAIL
  LIB --> PUSH
  PUSH --> SW
```

**Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL 16 · Drizzle ORM · zod · bcryptjs · Playwright y vitest para las pruebas.

## Estructura del código

| Carpeta | Contenido |
| --- | --- |
| `src/app/admin` | Pantallas de Ana: agenda, pedidos, pacientes, foro, biblioteca, comunidad, estadísticas |
| `src/app/paciente` | Pantallas del paciente: inicio, turnos, foro, biblioteca, comunidad, perfil |
| `src/app/api` | Archivos protegidos del foro y portadas, y el cron de recordatorios |
| `src/lib` | Reglas de negocio (fechas, teléfonos, pagos, alias, participación, foro, biblioteca, comunidad, motivos y herramientas, estadísticas) |
| `src/db` | Esquema de la base de datos |
| `src/components` | Componentes compartidos |
| `drizzle/` | Migraciones SQL |
| `scripts/` | Migración, usuarios, datos de demo, recordatorios |
| `e2e/` | Pruebas de punta a punta con un navegador real |

## Flujos clave

### Ingreso por invitación
```mermaid
sequenceDiagram
  actor Ana
  actor P as Paciente
  participant App
  participant BD as Base de datos
  Ana->>App: Agrega al paciente (nombre y celular)
  App->>BD: Crea usuario sin contraseña + hash del token
  App-->>Ana: Link de invitación (7 días, un solo uso)
  Ana->>P: Envía el link por WhatsApp
  P->>App: Abre el link y elige contraseña
  App->>BD: Guarda hash bcrypt, marca el token como usado
  App-->>P: Sesión iniciada
```

### Recordatorios de turnos
```mermaid
sequenceDiagram
  participant C as Programador (cada ~10 min)
  participant App as /api/cron/reminders
  participant BD as Base de datos
  participant M as Email / Push
  C->>App: POST con CRON_SECRET
  App->>BD: Turnos próximos (24 h y 2 h) con preferencias del paciente
  App->>BD: ¿Ya se envió? (reminder_log, único por turno-momento-canal)
  App->>M: Envía solo lo que falta
  App->>BD: Registra el envío
```

### Propuesta en la Comunidad
```mermaid
sequenceDiagram
  actor P as Paciente
  actor Ana
  participant App
  P->>App: Envía título, descripción y enlace
  App-->>P: En revisión (valida enlace, límites diarios)
  Ana->>App: Abre Pendientes
  alt Aprueba
    App-->>P: Publicada por un mes (aviso en el menú)
  else Pide cambios
    App-->>P: Nota de Ana (aviso en el menú)
    P->>App: Corrige y reenvía
  end
```

## Seguridad

- **Acceso solo por invitación.** Contraseñas con bcrypt; de los tokens solo se guarda el hash.
- **Sesiones en base de datos** (cookie `httpOnly`, 30 días): se pueden revocar. Bloquear a un paciente corta su acceso al instante.
- **Cada página y cada acción vuelven a verificar** sesión y rol en el servidor.
- **Límite de intentos** de ingreso, cambio de contraseña y recuperación, guardado en la base de datos y con claves hasheadas.
- **Archivos privados:** nunca tienen dirección pública; cada vista pasa por una ruta que exige sesión y redirige a una URL temporal firmada.
- **Identidad protegida:** los pacientes ven solo el nombre de usuario de los demás; el nombre real nunca llega al navegador de otro paciente (se recorta en el servidor).
- **Enlaces externos:** solo `http`/`https`, se abren con `noopener` y `nofollow`.
- **El service worker no guarda datos** en el dispositivo.
- **Pruebas automáticas:** más de 110 pruebas unitarias y 16 flujos de punta a punta.

## Variables de entorno

| Variable | Para qué |
| --- | --- |
| `DATABASE_URL` | Conexión a PostgreSQL |
| `APP_URL` | Dirección pública (links de invitación y emails) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Envío de emails |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Notificaciones push (`npm run vapid`) |
| `CRON_SECRET` | Protege el endpoint de recordatorios (mínimo 16 caracteres) |
| `STORAGE_DRIVER`, `STORAGE_LOCAL_DIR`, `STORAGE_SECRET` | Almacenamiento de archivos (secreto de al menos 32 caracteres en producción) |
| `FORUM_MAX_FILE_MB` | Tamaño máximo por archivo (100 por defecto) |

Sin SMTP o sin claves VAPID, los emails y las notificaciones se **simulan** por consola y no se marcan como enviados.

## Zona horaria
Los horarios se guardan en UTC y se muestran en hora de Argentina (sin horario de verano). Los límites de "hoy" y de cada día se calculan en esa zona.
