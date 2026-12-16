# Guía de Administración y Creación del Primer Administrador

## Cómo crear el primer usuario administrador de forma segura

Por seguridad, la aplicación **no permite registrarse como administrador desde la web**. Sigue estos pasos en Firebase Console:

1. Ve a **Authentication -> Users -> Add user**.
2. Crea el usuario con el correo y contraseña de Isabel o del organizador (por ejemplo, `isabel@tudominio.com`).
3. Copia el **User UID** generado para ese usuario.
4. Ve a **Firestore Database -> Data** y crea la colección `admins`.
5. Dentro de `admins`, crea un documento cuyo **Document ID sea exactamente el UID** copiado en el paso 3, con los campos:
   - `email` (string): correo del administrador
   - `role` (string): `"owner"`
   - `createdAt` (timestamp): fecha actual
6. Inicia sesión en `/admin/login` con ese correo y contraseña.

*(Opcional: si utilizas Firebase Admin SDK en un entorno seguro o Cloud Functions, también puedes asignar el custom claim `{ admin: true }`.)*

## Uso diario del panel (`/admin`)

- **Dashboard (`/admin`):** Resumen en tiempo real de invitados confirmados, acompañantes, mensajes y archivos pendientes/aprobados.
- **Invitados (`/admin/invitados`):** Búsqueda por nombre, filtro por asistencia (`Asistirán` / `No asistirán`) y botón **Exportar CSV**.
- **Recuerdos (`/admin/recuerdos`):** Vista previa de fotografías y reproducción de videos pendientes; aprobación/rechazo individual o masivo mediante casillas de selección; eliminación definitiva (borra documento en Firestore y archivos en Storage).
- **Mensajes (`/admin/mensajes`):** Moderación de felicitaciones antes de que se publiquen en la invitación.
- **Configuración (`/admin/configuracion`):** Actualización en vivo de datos del evento, URL de producción para el QR, música autorizada, imagen de tarjeta y galería personal de Isabel.
