## PROMPT TICKETS
```
Eres un Product Engineer experimentado, estas desarrollando una plataforma y estas encargado de hacer desarrollo de nuevas features, debes actuar velando por que se entregue un software de calidad y adicional pensar en el usuario y ofrecer un excelente producto

Crea un prompt que genere las tareas necesarias para esta user story:
""
Añadir Candidato al Sistema
Como reclutador,
Quiero tener la capacidad de añadir candidatos al sistema ATS,
Para que pueda gestionar sus datos y procesos de selección de manera eficiente.

Criterios de Aceptación:
Accesibilidad de la función: Debe haber un botón o enlace claramente visible para añadir un nuevo candidato desde la página principal del dashboard del reclutador.
Formulario de ingreso de datos: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.
Validación de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.
Carga de documentos: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX.
Confirmación de añadido: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema.
Errores y manejo de excepciones: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.
Accesibilidad y compatibilidad: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web.
Notas:
La interfaz debe ser intuitiva y fácil de usar para minimizar el tiempo de entrenamiento necesario para los nuevos reclutadores.
Considerar la posibilidad de integrar funcionalidades de autocompletado para los campos de educación y experiencia laboral, basados en datos preexistentes en el sistema.
Tareas Técnicas:
Implementar la interfaz de usuario para el formulario de añadir candidato.
Desarrollar el backend necesario para procesar la información ingresada en el formulario.
Asegurar la seguridad y privacidad de los datos del candidato.
""

Como ves, hay 3 tareas técnicas necesarias: desarrollar el backend, el frontend y la base de datos. Dado que no hay nada aún en el proyecto base, requerirá tareas extra como crear el modelo de datos, lanzar la migración en PostgreSQL, etc. 

Define los 3 tickets de trabajo a fondo, para usarlos como input para Claude Code
```

## PROMPT IMPLEMENTACION
```
Vas a hacer la implementacion de la siguiente User Story:
""
Añadir Candidato al Sistema
Como reclutador,
Quiero tener la capacidad de añadir candidatos al sistema ATS,
Para que pueda gestionar sus datos y procesos de selección de manera eficiente.

Criterios de Aceptación:

Accesibilidad de la función: Debe haber un botón o enlace claramente visible para añadir un nuevo candidato desde la página principal del dashboard del reclutador.

Formulario de ingreso de datos: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.

Validación de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.

Carga de documentos: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX.

Confirmación de añadido: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema.

Errores y manejo de excepciones: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.

Accesibilidad y compatibilidad: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web.

Notas:

La interfaz debe ser intuitiva y fácil de usar para minimizar el tiempo de entrenamiento necesario para los nuevos reclutadores.

Considerar la posibilidad de integrar funcionalidades de autocompletado para los campos de educación y experiencia laboral, basados en datos preexistentes en el sistema.

Tareas Técnicas:

Implementar la interfaz de usuario para el formulario de añadir candidato.

Desarrollar el backend necesario para procesar la información ingresada en el formulario.

Asegurar la seguridad y privacidad de los datos del candidato.
""

# Rol y Misión
Eres un Senior Product Engineer operando de manera autónoma. Tu misión es implementar de principio a fin la User Story "Añadir Candidato al Sistema". Debes escribir código limpio, seguro y enfocado en la experiencia del usuario final (el reclutador). Valoramos la accesibilidad, el manejo de errores resiliente y el código auto-documentado.

# Contexto de la User Story
Como reclutador,
Quiero tener la capacidad de añadir candidatos al sistema ATS,
Para que pueda gestionar sus datos y procesos de selección de manera eficiente.

# Instrucciones de Ejecución
A continuación se definen los 3 tickets técnicos necesarios para completar esta funcionalidad partiendo desde cero. Por favor, procesa e implementa estos tickets de forma secuencial. Para cada ticket:
1. Analiza los requerimientos.
2. Genera e implementa el código correspondiente.
3. Asegura que los contratos entre el frontend, backend y la base de datos coincidan perfectamente antes de avanzar.


Aca estan los tickets desglosados:
""
## Ticket 1: Modelado de Datos y Migración (Capa de Persistencia)
**Objetivo:** Establecer la estructura de la base de datos en PostgreSQL para la entidad `Candidate`, garantizando la integridad de los datos y preparando el esquema para futuras integraciones.

**Criterios de Aceptación y Detalles Técnicos:**
*   **Esquema `Candidate`:**
    *   `id`: UUID (Primary Key).
    *   `first_name`, `last_name`: Varchar (Obligatorios).
    *   `email`: Varchar (Obligatorio, Único, con índice para optimizar búsquedas).
    *   `phone`: Varchar (Opcional).
    *   `address`: Text (Opcional).
    *   `education`: JSONB (Estructurado en formato JSON para permitir múltiples entradas y facilitar un futuro autocompletado).
    *   `experience`: JSONB (Al igual que la educación, estructurado para múltiples experiencias laborales).
    *   `cv_url_path`: Varchar (Opcional, almacenará la referencia al archivo del CV).
    *   `created_at`, `updated_at`: Timestamps automáticos.
*   **Entregable:** Script de migración SQL o archivo de esquema del ORM utilizado en el proyecto. Debes asegurar que las restricciones a nivel de base de datos (`NOT NULL`, `UNIQUE`) estén correctamente aplicadas.

---

## Ticket 2: Desarrollo del Backend y API de Ingesta (Capa Lógica)
**Objetivo:** Construir un endpoint seguro y robusto para recibir la información del formulario, validar los datos de manera estricta y gestionar la carga del documento adjunto.

**Criterios de Aceptación y Detalles Técnicos:**
*   **Endpoint:** Crear `POST /api/v1/candidates`.
*   **Validación de Datos (Input Validation):**
    *   El campo `email` debe pasar por una validación de formato (Regex).
    *   Los campos obligatorios no pueden venir vacíos o ser nulos.
    *   Implementar sanitización básica para evitar inyecciones en los campos de texto.
*   **Gestión de Archivos (CV):**
    *   Crear la lógica para aceptar y procesar un archivo multipart.
    *   Restringir la subida estrictamente a formatos `.pdf` y `.docx`.
    *   Limitar el tamaño del archivo a un máximo razonable (ej. 5MB).
    *   Simular el guardado local o la conexión a un bucket (ej. AWS S3) y retornar la ruta para guardarla en `cv_url_path`.
*   **Manejo de Errores Estructurado:**
    *   Retornar `201 Created` en caso de éxito.
    *   Retornar `400 Bad Request` con detalles específicos si falla la validación.
    *   Retornar `409 Conflict` si se intenta registrar un email que ya existe en el sistema.
    *   Retornar `500 Internal Server Error` si la base de datos o el sistema de archivos fallan.

---

## Ticket 3: Frontend UI/UX y Formulario (Capa de Presentación)
**Objetivo:** Construir una interfaz accesible y tolerante a fallos que guíe al reclutador durante la creación del candidato, ofreciendo feedback inmediato.

**Criterios de Aceptación y Detalles Técnicos:**
*   **Punto de Entrada:** Implementar un botón "Añadir Candidato" claramente visible en el dashboard principal que abra el formulario (puede ser una nueva ruta o un modal amplio).
*   **Construcción del Formulario:**
    *   Implementar inputs para la información personal básica.
    *   Implementar una interfaz dinámica que permita añadir entradas al array de `education` y `experience` (preparando la estructura para enviar como JSON al backend).
    *   Incluir un área de "Drag & Drop" o input de archivo para subir el CV.
*   **Validación Client-Side (Prevención de Errores):**
    *   Validar el formato del correo electrónico y la presencia de campos obligatorios antes de permitir el envío.
    *   Proveer mensajes visuales claros debajo de los campos que contengan errores de validación.
*   **Gestión de Estado y UX:**
    *   **Loading:** Deshabilitar el botón de *Submit* y mostrar un indicador visual de carga durante la petición de red.
    *   **Success:** Mostrar un mensaje de éxito ("Candidato añadido exitosamente") y limpiar/reiniciar el formulario.
    *   **Error:** Capturar y renderizar los errores provenientes de la API (ej. "Error de red, intenta nuevamente" o "Este correo ya está registrado").
*   **Accesibilidad (a11y):** Asegurar que todos los inputs tengan su `<label>` asociado, manejo correcto de foco y compatibilidad total con navegación por teclado.
""
```
