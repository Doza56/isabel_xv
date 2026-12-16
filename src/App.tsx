import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { MusicPlayer } from '@/components/common/MusicPlayer';
import { ProtectedAdminRoute } from '@/components/layout/ProtectedAdminRoute';
import { AuthProvider } from '@/hooks/useAuth';
import { EventSettingsProvider } from '@/hooks/useEventSettings';
import { MusicPlayerProvider } from '@/hooks/useMusicPlayer';
import { InvitationPage } from '@/pages/InvitationPage';

const AlbumPage = lazy(() =>
  import('@/pages/AlbumPage').then((m) => ({ default: m.AlbumPage }))
);
const UploadPage = lazy(() =>
  import('@/pages/UploadPage').then((m) => ({ default: m.UploadPage }))
);
const AdminLoginPage = lazy(() =>
  import('@/pages/AdminPage/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/AdminPage/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminGuestsPage = lazy(() =>
  import('@/pages/AdminPage/AdminGuestsPage').then((m) => ({ default: m.AdminGuestsPage }))
);
const AdminMediaPage = lazy(() =>
  import('@/pages/AdminPage/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage }))
);
const AdminMessagesPage = lazy(() =>
  import('@/pages/AdminPage/AdminMessagesPage').then((m) => ({ default: m.AdminMessagesPage }))
);
const AdminSettingsPage = lazy(() =>
  import('@/pages/AdminPage/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function PageLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#FCE4EC]/30 text-[#49333D]">
      <Loader2 className="h-8 w-8 animate-spin text-[#C2185B]" />
      <p className="text-sm font-medium">Cargando...</p>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <EventSettingsProvider>
        <AuthProvider>
          <MusicPlayerProvider>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Experiencia A: Invitación pública */}
                  <Route path="/" element={<InvitationPage />} />

                  {/* Experiencia B: Álbum colaborativo */}
                  <Route path="/album" element={<AlbumPage />} />
                  <Route path="/subir" element={<UploadPage />} />

                  {/* Experiencia C: Panel administrativo privado */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedAdminRoute>
                        <AdminDashboardPage />
                      </ProtectedAdminRoute>
                    }
                  />
                  <Route
                    path="/admin/invitados"
                    element={
                      <ProtectedAdminRoute>
                        <AdminGuestsPage />
                      </ProtectedAdminRoute>
                    }
                  />
                  <Route
                    path="/admin/recuerdos"
                    element={
                      <ProtectedAdminRoute>
                        <AdminMediaPage />
                      </ProtectedAdminRoute>
                    }
                  />
                  <Route
                    path="/admin/mensajes"
                    element={
                      <ProtectedAdminRoute>
                        <AdminMessagesPage />
                      </ProtectedAdminRoute>
                    }
                  />
                  <Route
                    path="/admin/configuracion"
                    element={
                      <ProtectedAdminRoute>
                        <AdminSettingsPage />
                      </ProtectedAdminRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>

              <MusicPlayer />
            </BrowserRouter>
          </MusicPlayerProvider>
        </AuthProvider>
      </EventSettingsProvider>
    </MotionConfig>
  );
}

export default App;
