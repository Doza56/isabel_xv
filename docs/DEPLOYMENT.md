# Despliegue en Vercel y Generación del Código QR Definitivo

## 1. Preparar repositorio y compilación

El proyecto incluye `vercel.json` preconfigurado con:
- Build command: `npm run build`
- Output directory: `dist`
- Reescritura SPA para todas las rutas de React Router (`/album`, `/subir`, `/admin/*`)
- Cabeceras de seguridad HTTP (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`)

## 2. Configurar proyecto en Vercel

1. Importa el repositorio en [Vercel](https://vercel.com/).
2. En **Project Settings -> Environment Variables**, agrega las mismas variables definidas en `.env.example`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_CLOUDINARY_CLOUD_NAME`
   - `VITE_CLOUDINARY_UPLOAD_PRESET`
   - `VITE_FIREBASE_APPCHECK_SITE_KEY` *(si activaste App Check)*
   - `VITE_PRODUCTION_URL` *(ej. `https://isabel-xv.vercel.app` o tu dominio personalizado)*
3. Ejecuta el primer despliegue (**Deploy**).

## 3. Autorizar dominio en Firebase

1. En **Firebase Console -> Authentication -> Settings -> Authorized domains**, agrega el dominio final de Vercel (y tu dominio personalizado si usas uno).
2. Si activaste **App Check (reCAPTCHA v3)**, agrega el dominio final en Google reCAPTCHA Admin.

## 4. Generar el Código QR definitivo

> No imprimas el cartel con una URL temporal de `localhost` o de vista previa.

1. Verifica que `VITE_PRODUCTION_URL` en Vercel (o el campo **URL de producción** en `/admin/configuracion`) apunte al dominio final definitivo.
2. Ingresa a `https://tu-dominio/album`, baja a la tarjeta **Cartel y Código QR** y confirma que no aparezca ninguna advertencia de URL temporal.
3. Descarga el archivo **PNG (1024px)** o **SVG**, o utiliza **Imprimir cartel** para las mesas de **Finca Viviana**.
