# Arquitectura de Seguridad y Privacidad

## Controles implementados

1. **Sin secretos en el cliente:** Ninguna contraseña administrativa ni clave privada de servicio vive en el código fuente o en variables `VITE_*`.
2. **Autorización real en backend (`firestore.rules` y `storage.rules`):**
   - `admins/{uid}`: Solo lectura para el propio UID o administradores; escritura completamente bloqueada desde el cliente (`allow write: if false`).
   - `guests/{guestId}`: Los invitados solo pueden crear su confirmación usando un identificador normalizado único (impidiendo lecturas públicas y sobrescrituras no autorizadas). Solo los administradores leen, editan o eliminan confirmaciones.
   - `wishes/{wishId}`: Lectura pública exclusivamente cuando `status == 'approved'`. Cualquier envío nuevo obliga `status == 'pending'` y `approvedAt == null`.
   - `media/{mediaId}`: Requiere sesión autenticada (anónima o admin) con `uploadedBy == request.auth.uid`, `status == 'pending'`, validación estricta de `storagePath`, tamaño y `mimeType`.
3. **Privacidad estricta de archivos pendientes en Storage:**
   - Todos los archivos de invitados se suben a `media/pending/{mediaId}/{archivo}`.
   - Las reglas de `storage.rules` permiten leer ese objeto **únicamente** si el usuario es administrador o si el documento correspondiente en Firestore (`media/{mediaId}`) tiene `status == 'approved'`.
   - De este modo, ningún archivo pendiente o rechazado queda expuesto por enlaces públicos.
4. **Protección antispam y validación:**
   - Validación con **Zod** tanto en formularios como en metadatos de subida.
   - Bloqueo de URLs y etiquetas HTML/scripts en nombres, mensajes y comentarios.
   - Campos honeypot ocultos + control de frecuencia en cliente (`rateLimiter.ts`) + soporte para **Firebase App Check**.
   - Protección contra **CSV Injection** al exportar la lista de invitados.
