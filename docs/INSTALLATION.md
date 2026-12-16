# Guía de Instalación Local

## Requisitos previos

- **Node.js** 20+ (probado con Node v22)
- **npm** 10+
- Cuenta de **Firebase** (para base de datos, autenticación y almacenamiento)

## 1. Instalar dependencias

Desde la carpeta del proyecto (`E:\XV_sabe`):

```powershell
npm install
```

*(Si necesitas mantener el disco `C:` libre, puedes definir la caché de npm en `E:` antes de instalar: `set npm_config_cache=E:\.npm-cache`.)*

## 2. Configurar variables de entorno

Copia `.env.example` a `.env.local` y completa las credenciales públicas del proyecto Firebase Web SDK:

```powershell
Copy-Item .env.example .env.local
```

> Nunca subas `.env.local` a Git. El archivo `.gitignore` ya lo excluye.

## 3. Ejecutar en desarrollo

```powershell
npm run dev
```

## 4. Verificar compilación, lint y pruebas

```powershell
npm run lint
npm run build
npm test
```

## 5. Música y recursos locales opcionales

- **Música autorizada:** Coloca un archivo MP3 autorizado por la familia en `public/music/vals-isabel.mp3` y define `VITE_DEFAULT_MUSIC_URL=/music/vals-isabel.mp3` en `.env.local`, o súbelo directamente desde `/admin/configuracion`.
- **Imagen de referencia de invitación:** Si deseas usar una imagen gráfica exportada de la invitación original en lugar de la composición editorial incluida, súbela desde `/admin/configuracion` o guárdala en `public/images/`.
