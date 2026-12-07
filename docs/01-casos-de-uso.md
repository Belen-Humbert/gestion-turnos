# Casos de uso

## Actores

| Actor | Quién es |
| --- | --- |
| **Administradora** | Ana. Gestiona agenda, pacientes, foro, biblioteca y comunidad. |
| **Paciente** | Persona dada de alta por Ana. Ve sus turnos y participa (si quiere) en Foro, Biblioteca y Comunidad. **No agenda por su cuenta.** |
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
    P1(Dar de alta e invitar)
    P2(Notas privadas)
    P3(Dar de alta médica o bloquear acceso)
    P4(Panel Para revisar hoy)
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
  end

  subgraph Automático
    S1(Enviar recordatorios 24 h y 2 h antes)
    S2(Ocultar publicaciones vencidas)
  end

  Ana --- A1 & A2 & A3 & A4 & A5 & A6
  Ana --- P1 & P2 & P3 & P4
  Ana --- F1 & F2 & F3 & F4 & F5
  Pac --- T1 & T2 & T3 & T4 & T5
  Pac --- C1 & C2 & C3 & C4 & C5
  Sis --- S1 & S2
```

## Casos de uso principales

### CU-01 · Agendar una cita
- **Actor:** Administradora.
- **Precondición:** el paciente existe y no está dado de alta.
- **Flujo:** Agenda → *Agendar cita* → buscar paciente → elegir día, hora y duración → (opcional) repetición semanal y nota privada → guardar.
- **Resultado:** la cita queda **sin confirmar**. Si el paciente tiene pagos pendientes, la app avisa.
- **Reglas:** dos eventos no pueden superponerse; la agenda es de 24 horas, de lunes a domingo.

### CU-02 · Invitar a un paciente
- **Actor:** Administradora.
- **Flujo:** Pacientes → *Agregar paciente* → nombre, apellido y celular (el email es opcional) → se genera un link de invitación.
- **Resultado:** el paciente abre el link (válido 7 días, un solo uso) y crea su contraseña. Ingresa con su email o con su celular.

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
- **Límites:** hasta 3 propuestas abiertas por paciente y 5 por día.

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
- **Flujo:** la tarjeta **Para revisar hoy** de la agenda muestra, en el orden de prioridad de Ana: 1) pacientes nuevos (pedidos y mensajes), 2) cambios de turno por reagendar, 3) Foro, 4) Biblioteca y Comunidad.
- **Paciente nuevo:** el que se dio de alta en los últimos 30 días (lleva la marca *Nuevo/a*).
