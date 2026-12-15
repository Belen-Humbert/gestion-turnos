# Guion de la demo para Ana

Recorrido de unos 20 minutos. Se comparte pantalla desde la computadora; el celular se muestra al final.

## Antes de empezar (5 minutos antes)
1. `git pull` y `npm install`; luego `npm run db:migrate`.
2. `npm run seed:showcase` carga pacientes (con nombre de usuario), turnos de esta semana y la que viene, un pedido de cambio, notas privadas, motivos de consulta con un registro de ejemplo, publicaciones del foro con comentarios y propuestas de Comunidad (una por vencer, una con pedido de más tiempo, una vencida y una pendiente). Conviene correrlo **el mismo día**, porque las citas se arman alrededor de la semana actual. Para empezar de cero: `npm run seed:showcase -- --reset` y luego sin `--reset`.
3. `npm run dev` y abrir http://localhost:3000.
4. Dos ventanas del navegador, una al lado de la otra:
   - **Ana:** el email y la contraseña de la cuenta de administradora.
   - **Paciente** (ventana privada): `demo1@example.com` / `demo-paciente-123` (Lucía, usuario *Luna*). Para ver a otro paciente: `demo2@example.com` (Martín, usuario *Cedro*).
5. Sin email ni notificaciones configurados, los recordatorios y avisos se muestran como simulados. Aclararlo si preguntan.

## 1. Lo nuevo desde la última reunión (resumen de 1 minuto)
Calendario de 6 a 23 h · verde lima del logo · botón **Agendar cita** con buscador · pagos por turno · Biblioteca (los pacientes también cargan libros) · Privacidad con nombre de usuario · Comunidad moderada, con **pedir más tiempo** · panel **Para revisar hoy** · pacientes **sin la app** · **motivo de consulta**, herramientas y registro por consulta · alta por motivo de consulta · **Estadísticas**.

## 2. Para revisar hoy y la agenda (4 min)
- Entrar como Ana. Mostrar la tarjeta **Para revisar hoy**: el orden de prioridades de Ana (pacientes nuevos, reagendar, foro, biblioteca y comunidad). Tocar una fila para ir directo.
- La **agenda**: Semana, Día y Mes. **Hoy** está marcado en verde. Colores por tipo.
- **Agendar cita**: buscar al paciente, elegir día y hora (calendario con el verde de la app), repetición semanal, nota privada. Mostrar que no deja superponer horarios.
- **Pago del turno:** abrir una cita, marcar *Pagó en efectivo / transferencia*. Mostrar el aviso de pagos pendientes al agendar a alguien que debe.
- **Otro evento** (clase, supervisión): no avisa a ningún paciente.

## 3. Pacientes (2 min)
- Lista con búsqueda y filtros; los de los últimos 30 días llevan **Nuevo/a** y los que no usan la app, **Sin la app**. Los círculos toman el color del estado.
- Alta de un paciente: nombre, apellido y celular (email, nacimiento e inicio del tratamiento opcionales). **Guardar** lo deja sin la app; **Guardar y generar invitación** arma el link para WhatsApp. Aclarar que usar la app no es obligatorio.
- Ficha: **motivo de consulta** (de la lista de Ana o nuevo), turnos y pagos, y **notas privadas**. Después de una sesión: elegir el **turno**, el **motivo** y las **herramientas terapéuticas** usadas, y guardar la nota. Se ve la fecha de la consulta y el resumen *Herramientas utilizadas*.
- **Dar de alta** pide el motivo de consulta; queda el **historial de altas**. **Reabrir** conserva las notas y permite sumar un motivo nuevo. **Bloquear acceso** aparte.

## 4. El turno visto por la paciente (3 min)
- Ventana de Lucía: **Inicio** con el próximo turno y **Confirmar asistencia**.
- **Turnos:** próximos y anteriores, **con el estado de pago**. Ella **no elige horario**: manda un mensaje con *Necesito cambiar este turno*.
- Volver a Ana → **Pedidos**: leer el pedido y mostrar el botón de WhatsApp con el mensaje ya escrito.
- **Perfil → Recordatorios:** email, notificación en el celular, 24 h y/o 2 h antes. Texto neutro.

## 5. Privacidad (3 min) · lo más importante del pedido de Ana
- Ventana de Lucía → **Perfil → Privacidad**: elegir **nombre de usuario** y mostrar las tres casillas **Foro, Biblioteca y Comunidad**. Apagar una y ver que desaparece del menú; volver a encenderla.
- Mostrar que sin nombre de usuario puede mirar pero no comentar (hay un aviso que lleva a Perfil).
- Comentar en el foro como Lucía. En la ventana de Ana se ve **"Lucía Fernández · Luna"**; en la de otro paciente, solo **"Luna"**.

## 6. Foro (2 min)
- Ana → **Foro**: publicación con audio y PDF. **Nueva publicación**: archivos, enlaces y la casilla **Avisar a los pacientes** (viene sin tildar).
- Lucía → **Foro**: filtros por tipo, reproducir, comentar. Ana da **♥** y **responde**; en la ventana de Lucía aparece el aviso en el menú y "♥ Le gustó a Ana".
- Moderación: **ocultar**, **eliminar** y **cerrar comentarios**.

## 7. Biblioteca (2 min)
- Ana: cargar un libro (portada, título y autor), marcarlo **prestado / disponible**. Comentarios de Ana y pacientes.
- Lucía: **Agregar mi libro** para prestarlo; otro paciente lo ve como **"De un paciente · Luna"** y lo pide con un comentario.
- Ana en un libro de paciente: solo **Ocultar** y **Eliminar** (no cambia el estado ni edita).

## 8. Comunidad (3 min)
- Lucía → **Comunidad → Proponer algo**: título, descripción y enlace. Mostrar las normas. Queda *En revisión*.
- Ana → **Comunidad → Pendientes** (contador en el menú): **Pedir modificaciones** con una nota. Lucía ve la nota, **corrige y reenvía**.
- Ana **aprueba**: se publica **un mes** (se ve la fecha de vencimiento). Mostrar **Publicadas / Vencidas** y *Volver a publicar un mes*. Ana también puede **publicar** ella.
- **Pedir más tiempo:** con la publicación de Lucía por vencer (el seed la deja a 3 días), tocar **Pedir más tiempo**. En Ana aparece en *Para revisar hoy* y en la pestaña **Piden más tiempo**: extender solo las solicitadas. Mostrar el recuadro verde de **Mis propuestas** y la etiqueta *Tuya*.

## 9. Estadísticas (2 min)
- Ana → **Estadísticas** (solo ella la ve). Cambiar el período. Recorrer sesiones, motivos, herramientas, edad, pagos y uso de la app. Aclarar que se completa con el registro de cada consulta y la fecha de nacimiento de cada paciente.

## Cierre (2 min)
- La app se instala en el celular (PWA). Mostrar el celular si hay oportunidad.
- Lo que queda: ponerla en línea (servidor, dominio, email), cargar los pacientes reales y una capacitación corta.
- Temas para charlar: **costos mensuales**, forma de pago de las 3 cuotas, lista de pacientes para importar (Excel con nombre completo, teléfono, email si lo tiene, fecha de inicio del tratamiento y fecha de nacimiento), **política de privacidad y consentimiento**, y si los avisos de WhatsApp seguirán siendo manuales.

## Si algo falla en vivo
- Si no aparecen datos: `npm run seed:showcase` de nuevo y recargar.
- Si la pantalla se ve en inglés o con días raros ("Vida" en vez de "Vie"): el navegador la tradujo; **Mostrar original**.
- Plan B: tener capturas de cada sección guardadas.
