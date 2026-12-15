# Pendientes y mejoras

## Pendientes para salir a producción
- Hosting, dominio y HTTPS.
- Email (SMTP) y claves de notificaciones push (VAPID).
- Almacenamiento definitivo de archivos (R2 o S3).
- Copias de seguridad automáticas.
- Cuenta real de Ana; borrar cuentas de demo; repositorio privado.
- **Importar pacientes desde Excel** (a la espera del archivo de Ana): nombre completo, teléfono, email si lo tiene, fecha de inicio del tratamiento y fecha de nacimiento. Los pacientes quedan cargados **sin la app**.
- Política de privacidad y consentimiento de los pacientes.
- Definir con Ana la forma de pago de las 3 cuotas.

## Mejoras propuestas

| Mejora | Qué aporta | Esfuerzo |
| --- | --- | --- |
| Aviso al dueño de un libro cuando alguien lo pide | Hoy tiene que entrar a mirar sus libros | Bajo |
| Avisos por push o email cuando Ana da ♥ o responde en el Foro | Hoy es solo un número en el menú | Bajo |
| Vista previa del enlace en las propuestas de Comunidad | Ana revisa más rápido | Medio |
| Informe mensual de turnos y pagos (para Ana) | Cierre de mes sin planilla aparte | Medio |
| Exportar las estadísticas (PDF o Excel) | Llevarlas a una reunión o a un informe | Bajo |
| Más estadísticas (duración del tratamiento, abandono, comparación entre períodos) | Ya se guardan las fechas de inicio y de alta | Medio |
| Marcar a mano que un paciente sin la app confirmó el turno | Hoy confirman y piden cambios solo desde la app | Bajo |
| Exportar la agenda o los pagos a Excel | Contabilidad | Bajo |
| Ícono de la app y favicon con el logo de Ana | Se ve el logo en la pantalla de inicio del celular | Bajo |
| Motivos de baja o cancelación de turnos | Estadísticas | Bajo |
| WhatsApp automático (API de WhatsApp Business) | Recordatorios sin intervención manual | Alto (costo y trámite) |
| Videos en el Foro (hoy se comparten por enlace) | Más cómodo para Ana | Medio (almacenamiento) |
| Sala de videollamada integrada | Sesiones online dentro de la app | Alto |

## Deuda técnica
- Estabilizar las pruebas e2e que fallan de vez en cuando.
- Limpiar archivos huérfanos del almacenamiento.
- Actualizar el README con las secciones nuevas (Privacidad, Biblioteca, Comunidad, Estadísticas).
- Los turnos anteriores a la función de registro figuran como «sin registrar»: conviene completarlos o ignorarlos al empezar a usarla.
