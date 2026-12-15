# Casos de uso

## Actores

| Actor | Quién es |
| --- | --- |
| **Administradora** | Ana. Gestiona agenda, pacientes (con su seguimiento), foro, biblioteca, comunidad y ve las estadísticas. |
| **Paciente** | Persona cargada por Ana. **Usar la app es opcional**: Ana le lleva turnos, pagos y notas aunque nunca se registre. Si la usa, ve sus turnos y participa (si quiere) en Foro, Biblioteca y Comunidad. **No agenda por su cuenta.** |
| **Sistema** | Tareas automáticas: recordatorios y vencimiento de publicaciones. |

## Diagrama general

```mermaid
flowchart LR
  Ana(["Administradora<br/>(Ana)"])
  Pac(["Paciente"])
  Sis(["Sistema"])

  subgraph Agenda
    A1(Ver agenda: semana, día y mes)
    A2(Agendar cita, con repetición semanal)
    A3(Crear otro evento)
    A4(Editar, mover o cancelar)
    A5(Registrar pago del turno)
    A6(Atender pedidos de cambio)
  end

  subgraph Pacientes
    P1(Agregar paciente, con o sin invitación a la app)
    P2(Registro de cada consulta: motivo, herramientas y notas)
    P3(Dar de alta por motivo, reabrir o bloquear acceso)
    P4(Panel Para revisar hoy)
    P5(Ver estadísticas)
  end

  subgraph Participación
    F1(Publicar material en el Foro)
    F2(Moderar comentarios)
    F3(Cargar libros en la Biblioteca)
    F4(Revisar propuestas de Comunidad)
    F5(Publicar en Comunidad)
  end

  subgraph Turnos del paciente
    T1(Aceptar invitación y crear clave)
    T2(Ver mis turnos y pagos)
    T3(Confirmar asistencia)
    T4(Pedir un cambio de turno)
    T5(Elegir recordatorios)
  end

  subgraph Privacidad y comunidad
    C1(Elegir nombre de usuario)
    C2(Activar o desactivar Foro, Biblioteca y Comunidad)
    C3(Comentar en Foro y Biblioteca)
    C4(Agregar mis libros para prestar)
    C5(Proponer algo en Comunidad)
    C6(Pedir más tiempo para una propuesta)
  end

  subgraph Automático
    S1(Enviar recordatorios 24 h y 2 h antes)
    S2(Ocultar publicaciones vencidas)
  end

  Ana --- A1 & A2 & A3 & A4 & A5 & A6
  Ana --- P1 & P2 & P3 & P4 & P5
  Ana --- F1 & F2 & F3 & F4 & F5
  Pac --- T1 & T2 & T3 & T4 & T5
  Pac --- C1 & C2 & C3 & C4 & C5 & C6
  Sis --- S1 & S2
```

## Casos de uso principales

### CU-01 · Agendar una cita
- **Actor:** Administradora.
- **Precondición:** el paciente existe y no está dado de alta.
- **Flujo:** Agenda → *Agendar cita* → buscar paciente → elegir día, hora y duración → (opcional) repetición semanal y nota privada → guardar.
- **Resultado:** la cita queda **sin confirmar**. Si el paciente tiene pagos pendientes, la app avisa.
- **Reglas:** dos eventos no pueden superponerse; la agenda va de 6 a 23 h, de lunes a domingo.

### CU-02 · Agregar un paciente (con o sin la app)
- **Actor:** Administradora.
- **Flujo:** Pacientes → *Agregar paciente* → nombre y apellido, celular (el email es opcional) y, si quiere, fecha de nacimiento e inicio del tratamiento. Dos botones: **Guardar** (queda cargado sin la app) o **Guardar y generar invitación**.
- **Sin la app:** el paciente queda *En tratamiento* con la etiqueta **Sin la app**. Ana le lleva turnos, pagos, notas y registro de consultas igual. Puede invitarlo más adelante desde su ficha (*Invitar a la app, opcional*).
- **Con invitación:** el paciente abre el link (válido 7 días, un solo uso) y crea su contraseña. Ingresa con su email o con su celular.
- **Regla:** el estado del paciente es del tratamiento; usar o no la app se muestra aparte.

### CU-03 · Confirmar asistencia y pedir un cambio
- **Actor:** Paciente.
- **Flujo:** Inicio o Turnos → *Confirmar asistencia*. Con *Necesito cambiar este turno* escribe un mensaje (hasta 500 caracteres).
- **Resultado:** Ana ve el pedido en **Pedidos** (con contador). Al reprogramar o cancelar la cita, el pedido se marca como atendido. Responde por WhatsApp con un botón que arma el mensaje.
- **Regla:** un solo pedido abierto por cita.

### CU-04 · Registrar el pago de un turno
- **Actor:** Administradora.
- **Opciones:** Pendiente · Pagó en efectivo · Pagó por transferencia. El paciente ve el estado en sus turnos anteriores.

### CU-05 · Publicar en el Foro
- **Actor:** Administradora.
- **Flujo:** Foro → *Nueva publicación* → título, texto, archivos (audio, imagen, PDF, documentos) y enlaces → (opcional) *Avisar a los pacientes*.
- **Resultado:** los pacientes que tienen el Foro activado lo ven y pueden comentar. Ana puede dar corazón, responder, ocultar o eliminar comentarios.

### CU-06 · Elegir nombre de usuario y qué secciones usar
- **Actor:** Paciente.
- **Flujo:** Perfil → Privacidad → nombre de usuario ficticio y casillas de Foro, Biblioteca y Comunidad.
- **Reglas:** el nombre de usuario no puede repetirse, ni parecerse al nombre real, ni ser un nombre reservado ("Ana", "admin"…). Sin nombre de usuario puede mirar, pero no comentar ni publicar. Si apaga una sección, esa sección desaparece para esa persona.

### CU-07 · Proponer algo en la Comunidad
- **Actores:** Paciente y Administradora.
- **Flujo:** el paciente completa **título, descripción y un enlace (opcional)** → queda *En revisión* → Ana la **aprueba** o **pide modificaciones** con una nota → el paciente corrige y reenvía.
- **Resultado:** al aprobarse se muestra **un mes** y después sale sola. Ana puede renovarla, eliminarla o publicar ella misma.
- **Pedir más tiempo:** cuando a una propuesta publicada le quedan 7 días o menos (o ya venció), el paciente toca **Pedir más tiempo**. Ana solo extiende las solicitadas (pestaña **Piden más tiempo**) y suma un mes.
- **Límites:** hasta 3 propuestas abiertas por paciente y 5 por día.
- **Para el paciente:** sus propuestas se destacan con un recuadro verde en *Mis propuestas* y la etiqueta *Tuya* en la lista.

### CU-08 · Prestar libros entre pacientes
- **Actores:** Paciente y Administradora.
- **Flujo:** Biblioteca → *Agregar mi libro* (portada, título y autor) → otros pacientes lo piden con un comentario → el dueño lo marca *prestado* o *disponible*.
- **Moderación:** Ana puede **ocultar** (sin borrar) o **eliminar** cualquier libro. No cambia el estado ni edita los libros de pacientes.

### CU-09 · Recibir recordatorios
- **Actor:** Sistema → Paciente.
- **Flujo:** cada ~10 minutos el sistema revisa los turnos próximos y envía un aviso 24 h y/o 2 h antes, por email y/o notificación en el celular, según lo que eligió el paciente.
- **Reglas:** texto neutro (solo día, hora y lugar); no se repite un aviso ya enviado; no se avisa de turnos cancelados ni a pacientes dados de alta o bloqueados.

### CU-10 · Revisar lo pendiente del día
- **Actor:** Administradora.
- **Flujo:** la tarjeta **Para revisar hoy** de la agenda muestra, en el orden de prioridad de Ana: 1) pacientes nuevos (pedidos y mensajes), 2) cambios de turno por reagendar, 3) Foro, 4) Biblioteca y Comunidad (comentarios nuevos, propuestas por aprobar y pedidos de más tiempo).
- **Paciente nuevo:** el que se dio de alta en los últimos 30 días (lleva la marca *Nuevo/a*).

### CU-11 · Registrar una consulta
- **Actor:** Administradora.
- **Flujo:** ficha del paciente → *Motivo de consulta* (elige de su lista o escribe uno nuevo; puede tener varios) → después de cada sesión, en *Notas privadas*: elegir el **turno** de la consulta, el **motivo**, las **herramientas terapéuticas** usadas y una nota (alcanza con una de las tres cosas).
- **Resultado:** cada registro queda ligado a un turno ya realizado (**uno por turno**), con la fecha de la consulta y la de carga. La ficha muestra *Herramientas utilizadas* con cuántas veces se usó cada una y avisa cuántas consultas faltan registrar.
- **Reglas:** solo se puede ligar un turno pasado, no cancelado y del mismo paciente. Las listas de motivos y de herramientas son de Ana y crecen a medida que las usa (sin repetidos por tildes o mayúsculas). Esta información la ve solo Ana.

### CU-12 · Dar de alta por motivo y reabrir
- **Actor:** Administradora.
- **Alta:** *Dar de alta* pide elegir **por qué motivo de consulta** termina el tratamiento (hay que haber cargado antes el motivo). El paciente pasa a *Dado de alta*: conserva la cuenta, las notas y el historial, pero ya no se le agendan turnos.
- **Historial de altas:** cada alta guarda fecha y motivo(s), y si después se reabrió.
- **Reabrir:** vuelve a *En tratamiento*. Puede volver por el mismo motivo o por **otro nuevo** (se suma a sus motivos); las notas anteriores siguen ahí.

### CU-13 · Ver las estadísticas
- **Actor:** Administradora (nadie más puede entrar).
- **Contenido:** sesiones realizadas (total, pacientes atendidos, por paciente y por mes), motivos de consulta, herramientas utilizadas, edad de los pacientes, pagos en efectivo o transferencia, y cuántos pacientes usan la app y cuántos todavía no.
- **Período:** todo el tiempo, este año, últimos 12 meses o este mes (afecta a sesiones, herramientas, pagos y sesiones por motivo; edad, uso de la app y pacientes por motivo son siempre de hoy).
- **Reglas:** una sesión es un turno ya realizado y no cancelado. La edad sale de la fecha de nacimiento; los pacientes sin ese dato se informan aparte. Los pacientes bloqueados no cuentan.

### CU-14 · Importar pacientes desde Excel *(pendiente)*
- **Actor:** Administradora.
- **Archivo de Ana:** nombre completo, teléfono, email (si lo tiene), fecha de inicio del tratamiento y fecha de nacimiento.
- **Resultado esperado:** crear la base real de pacientes (sin la app) con esos datos, para que las estadísticas de edad y de inicio del tratamiento funcionen desde el primer día.
