# Puesta en producción

Lista de pasos para publicar la app. Marcá cada uno cuando esté hecho.

## 1. Decisiones previas
- [ ] **Hosting** para la app y la base de datos (que tenga PostgreSQL gestionado, copias de seguridad y HTTPS).
- [ ] **Dominio** (por ejemplo, de Ana o del estudio) y subdominio, si corresponde.
- [ ] **Almacenamiento de archivos** definitivo para el Foro y las portadas: Cloudflare R2 o S3. *Hoy el driver es local; un hosting con disco efímero perdería los archivos.*
- [ ] **Servicio de email** (SMTP): Brevo, Resend, el correo del dominio, etc.
- [ ] **Programador de tareas** que llame cada ~10 minutos a `POST /api/cron/reminders`.

## 2. Configuración
- [ ] Variables de entorno (ver `05-arquitectura.md`): `DATABASE_URL`, `APP_URL` (con `https://`), `SMTP_*`, `MAIL_FROM`, `VAPID_*` (`npm run vapid`), `CRON_SECRET`, `STORAGE_*`.
- [ ] `npm run db:migrate` en la base de producción.
- [ ] Crear la **cuenta real de Ana** con `npm run seed:admin` y una contraseña larga.
- [ ] **No** correr `seed:demo` ni `seed:showcase` en producción. Si ya se corrieron, borrar las cuentas `demo*@example.com`.
- [ ] Pasar el repositorio de GitHub a **privado**.

## 3. Verificación
- [ ] Entrar como Ana y como un paciente de prueba desde un celular real.
- [ ] Instalar la app en Android e iPhone (agregar a la pantalla de inicio).
- [ ] Llegan el email de invitación, el de recuperar contraseña y un recordatorio de prueba.
- [ ] Llega una notificación push (en iPhone, con la app instalada).
- [ ] Subir un audio y un PDF al Foro y reproducirlos; subir una portada a la Biblioteca.
- [ ] Verificar que un archivo del Foro **no** abre sin iniciar sesión.

## 4. Operación
- [ ] **Copias de seguridad automáticas** de la base de datos (diarias) y probar una restauración.
- [ ] **Monitoreo** básico (que avise si la app se cae).
- [ ] Script de limpieza de archivos huérfanos del almacenamiento (opcional).
- [ ] Renovación del certificado HTTPS (la mayoría de los hosting lo hace solo).

## 5. Puesta en marcha con los pacientes
- [ ] **Importar los pacientes** desde el Excel de Ana (nombre, apellido, celular, email).
- [ ] Mandar las invitaciones de a poco (7 días de vigencia).
- [ ] Compartir la [guía del paciente](04-manual-paciente.md).
- [ ] **Política de privacidad y consentimiento** (ver `07-privacidad-y-permisos.md`).
- [ ] Capacitación corta con Ana (30 minutos) y manual a mano.

## 6. Después del lanzamiento
- [ ] Revisar a la semana: errores, recordatorios enviados, dudas de los pacientes.
- [ ] Definir con Ana un canal para pedir cambios y mejoras.
