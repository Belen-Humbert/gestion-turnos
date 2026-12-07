# Manual de uso · Ana

Guía para el uso diario. Cada sección dice dónde tocar y qué pasa.

## Para empezar
- Entrá con tu email y tu contraseña. Si la olvidás, usá **¿Olvidaste tu contraseña?** y te llega un link por email.
- En el celular podés **instalar la app**: desde el navegador, *Agregar a la pantalla de inicio*. Se abre como cualquier aplicación.
- El menú tiene seis secciones: **Agenda · Pedidos · Pacientes · Foro · Biblioteca · Comunidad**. Los números verdes indican algo nuevo para revisar.

## Para revisar hoy
Arriba de la agenda hay una tarjeta con lo pendiente, **en tu orden de prioridad**:
1. Pacientes nuevos (pedidos de cambio y mensajes del Foro de quienes se dieron de alta en los últimos 30 días).
2. Cambios de turno por reagendar.
3. Mensajes nuevos en el Foro.
4. Biblioteca y Comunidad (comentarios nuevos y propuestas por aprobar).

Tocá una fila para ir directo. Si no hay nada, dice **Todo al día**. Se puede plegar.

## Agenda
- **Vistas:** Semana, Día y Mes. La agenda muestra las 24 horas, de lunes a domingo. **Hoy** aparece marcado en verde.
- **Colores:** verde = confirmada, amarillo = sin confirmar, azul = otro evento.
- **Agendar cita:** botón **+ Agendar cita** (arriba a la derecha). Buscá al paciente por nombre o celular, elegí día, hora y duración. Podés repetirla cada semana (4, 8, 12 o 26 semanas) y dejar una nota privada.
- **Otro evento:** clase, supervisión, trámite. No avisa a ningún paciente.
- **Editar, mover o cancelar:** tocá la cita. Si es repetida, elegís *solo este* o *este y los siguientes*. La app **no deja superponer** horarios.
- **Pago:** dentro de la cita marcás *Pendiente*, *Pagó en efectivo* o *Pagó por transferencia*. Al agendar a alguien con pagos pendientes, la app te avisa.
- **Recordar por WhatsApp:** botón dentro de la cita; abre el chat con el mensaje ya escrito y lo mandás vos.

## Pedidos
Acá llegan los pedidos de cambio de turno de los pacientes. Leé el mensaje, respondé por WhatsApp con el botón y reprogramá o cancelá la cita: el pedido se marca como atendido solo. También podés marcarlo a mano.

## Pacientes
- **Agregar paciente:** nombre, apellido y celular (el email es opcional). Se genera un **link de invitación** (vale 7 días): lo mandás por WhatsApp y el paciente crea su contraseña.
- **Lista:** buscador y filtros. Los de los últimos 30 días llevan la marca **Nuevo/a**. Al lado de cada nombre ves su estado (invitado, activo, dado de alta, bloqueado).
- **Ficha del paciente:** datos, turnos, **notas privadas** (solo vos las ves).
- **Dar de alta:** cuando termina el tratamiento. Conserva su cuenta para la comunidad, pero ya no se le agendan turnos. Se puede **reabrir**.
- **Bloquear acceso:** cierra sus sesiones y le impide ingresar, sin perder su historial.

## Foro
- **Nueva publicación:** título, texto, archivos (audios, imágenes, PDF, documentos) y enlaces. Los videos se comparten como enlace (YouTube "no listado").
- **Avisar a los pacientes:** casilla que viene **sin tildar**. Si la tildás, les llega un aviso neutro ("Hay material nuevo en el foro").
- **Comentarios:** podés dar ♥, responder, **ocultar** (se puede restaurar) o **eliminar**. Cerrar los comentarios de una publicación impide nuevos comentarios.
- Vos ves el **nombre real y el nombre de usuario**: "Nombre Apellido · usuario". Los pacientes ven solo el usuario.

## Biblioteca
- **Agregar un libro del consultorio:** foto de la portada, título y autor. Marcás si está **prestado** o **disponible**.
- **Comentarios:** vos y los pacientes pueden comentar en cada libro. Podés ocultar o eliminar comentarios.
- **Libros de pacientes:** aparecen con la marca "De un paciente · usuario". Ahí **solo podés ocultar o eliminar**; el dueño maneja el estado y los datos. Ocultar no borra: el libro deja de verse para los pacientes y lo podés volver a mostrar.

## Comunidad
- **Propuestas de pacientes:** en **Pendientes** ves título, descripción, enlace y quién la envió (nombre real y usuario).
  - **Aprobar y publicar:** se muestra durante **un mes**.
  - **Pedir modificaciones:** escribís qué cambiar; el paciente la corrige y la reenvía.
  - **Eliminar:** la borra.
- **Pestañas:** Pendientes · Con cambios pedidos · Publicadas · Vencidas. En *Vencidas* podés **volver a publicar un mes**.
- **Publicar vos:** botón **Nueva publicación**. Sale aprobada al instante y dura un mes.
- **Normas:** los pacientes las ven al proponer algo. Se editan en `src/lib/community/rules.ts` (pedíselo a Belen).

## Consejos
- Dedicá unos 40 minutos por día a la tarjeta **Para revisar hoy**, de arriba hacia abajo.
- Antes de aprobar una propuesta, abrí el enlace para verificar que sea lo que dice.
- Si un paciente reporta algo raro, **ocultá** primero y revisá después: ocultar se puede deshacer.
