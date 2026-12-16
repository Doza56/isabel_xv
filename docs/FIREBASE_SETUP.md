# Configuración de Firebase (Spark Gratuito) y Almacenamiento Multimedia (Cloudinary)

## Arquitectura gratuita sin tarjeta ($0/mes)

Para evitar activar el plan de pago Blaze de Firebase Storage:
- **Firebase Authentication + Cloud Firestore** funcionan en el **plan gratuito Spark**.
- **Cloudinary (plan gratuito sin tarjeta)** almacena las fotografías, videos, música y recursos visuales con CDN y generación automática de miniaturas.

*(Si en el futuro decides activar Firebase Storage en plan Blaze, solo cambia `VITE_ENABLE_FIREBASE_STORAGE=true` en `.env.local` y publica `storage.rules`.)*

## 1. Habilitar Authentication en Firebase

1. En Firebase Console, ve a **Authentication -> Comenzar**.
2. En **Sign-in method**, habilita:
   - **Correo electrónico/contraseña** (para el panel `/admin/login`).
   - **Anónimo** (para que los invitados puedan subir recuerdos con un `uid` temporal).
3. En **Users -> Agregar usuario**, crea el acceso de administrador y copia su **UID**.

## 2. Crear Firestore, el primer Admin y publicar reglas

1. Ve a **Firestore Database -> Crear base de datos** -> elige ubicación -> **Iniciar en modo de producción**.
2. En **Datos**, crea la colección **`admins`**, coloca el **`UID`** copiado como **ID del documento**, y añade:
   - `email` (string)
   - `role` (string): `"owner"`
   - `createdAt` (timestamp)
3. Ve a la pestaña **Reglas**, copia todo el contenido de `firestore.rules` y pulsa **Publicar**.
4. Cuando abras la app por primera vez, si aparece un enlace de índice compuesto en la consola del navegador (o usa `firestore.indexes.json`), créalo en **Firestore -> Índices**.

## 3. Configurar Cloudinary gratuito (sin tarjeta)

1. Crea una cuenta gratuita en [Cloudinary](https://cloudinary.com/users/register_free) *(no pide tarjeta)*.
2. En el **Dashboard** inicial, copia tu **Cloud Name**.
3. Ve a **Settings (⚙) -> Upload -> Upload presets -> Add upload preset**:
   - **Upload preset name:** ej. `isabel_xv_unsigned`
   - **Signing Mode:** selecciona **`Unsigned`** *(muy importante)*.
   - **Folder (opcional):** `isabel-xv`
   - Pulsa **Save**.
4. Agrega ambos valores en `.env.local` (y luego en Vercel):
   ```env
   VITE_CLOUDINARY_CLOUD_NAME=tu_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=isabel_xv_unsigned
   ```
