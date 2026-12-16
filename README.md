# Isabel XV — Una Noche Para Recordar

Aplicación web interactiva para la celebración de los XV años de Isabel, compuesta por tres experiencias conectadas en tiempo real con Firebase:

1. **Invitación Digital (`/`)**: Sobre animado, detalles oficiales del evento en **Finca Viviana** (El Tambo - Huancayo), cuenta regresiva en zona horaria `America/Lima`, mapa interactivo de Google Maps, código de vestimenta, galería personal, libro de deseos moderado, confirmación de asistencia (RSVP) y reproductor de música flotante.
2. **Álbum Colaborativo (`/album` y `/subir`)**: Portada independiente, subida múltiple de fotografías (`JPG`, `PNG`, `WEBP`) y videos (`MP4`, `MOV`) desde galería o cámara móvil, flujo privado de moderación, galería masonry en tiempo real y generador de código QR imprimible en PNG/SVG.
3. **Panel Administrativo (`/admin`)**: Acceso protegido mediante Firebase Authentication y roles en Firestore (`admins/{uid}`), estadísticas reales, gestión de invitados con exportación CSV, moderación individual y masiva de recuerdos, moderación de mensajes y configuración dinámica del evento.

## Tecnologías principales

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Motion (`motion/react`), Lucide React, React Router, React Hook Form, Zod, `qrcode`.
- **Backend Serverless:** Firebase Authentication (Email/Password para admins + Anonymous Auth para invitados), Cloud Firestore, Firebase Storage y Firebase App Check.
- **Despliegue:** Vercel (`vercel.json` incluido).

## Documentación

- [Instalación local y ejecución](docs/INSTALLATION.md)
- [Configuración de Firebase, Reglas y Facturación](docs/FIREBASE_SETUP.md)
- [Arquitectura de Seguridad y Privacidad](docs/SECURITY.md)
- [Guía de Administración y Primer Administrador](docs/ADMIN_GUIDE.md)
- [Publicación en Vercel y QR Definitivo](docs/DEPLOYMENT.md)
