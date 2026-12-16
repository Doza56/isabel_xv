import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Camera,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { ElegantCrownIcon } from '@/components/common/FloralDecorations';
import { useAuth } from '@/hooks/useAuth';
import { signOutAdmin } from '@/services/authService';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/invitados', label: 'Invitados', icon: Users, end: false },
  { to: '/admin/recuerdos', label: 'Recuerdos', icon: ImageIcon, end: false },
  { to: '/admin/mensajes', label: 'Mensajes', icon: MessageSquareHeart, end: false },
  { to: '/admin/configuracion', label: 'Configuración', icon: Settings, end: false },
];

export function AdminLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await signOutAdmin();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#FCE4EC]/25 text-[#49333D]">
      {/* Barra superior */}
      <header className="sticky top-0 z-30 border-b border-[#EAD1DC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="rounded-xl border border-[#EAD1DC] p-2 text-[#49333D] lg:hidden"
              aria-label="Abrir menú administrativo"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/admin" className="flex items-center gap-2.5">
              <ElegantCrownIcon className="h-7 w-9" />
              <div>
                <p className="font-script text-2xl leading-none text-[#C2185B]">Isabel XV</p>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#49333D]/65">
                  Panel Administrativo
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="hidden items-center gap-1 rounded-full border border-[#EAD1DC] px-3 py-1.5 text-xs font-medium text-[#49333D] hover:bg-[#FCE4EC]/50 sm:inline-flex"
            >
              Invitación
              <ExternalLink className="h-3 w-3" />
            </Link>
            <Link
              to="/album"
              className="hidden items-center gap-1 rounded-full border border-[#EAD1DC] px-3 py-1.5 text-xs font-medium text-[#49333D] hover:bg-[#FCE4EC]/50 sm:inline-flex"
            >
              <Camera className="h-3 w-3 text-[#C2185B]" />
              Álbum
            </Link>
            {user?.email && (
              <span className="hidden max-w-[180px] truncate text-xs text-[#49333D]/70 md:inline">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE4EC] px-3.5 py-1.5 text-xs font-semibold text-[#C2185B] transition hover:bg-[#F8BBD0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[230px_1fr]">
        {/* Navegación lateral */}
        <aside
          className={`${
            mobileOpen ? 'block' : 'hidden'
          } rounded-2xl border border-[#EAD1DC] bg-white p-3 shadow-xs lg:block lg:self-start`}
        >
          <nav aria-label="Menú administrativo" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-gradient-to-r from-[#EC78A9] to-[#C2185B] text-white shadow-xs'
                        : 'text-[#49333D]/85 hover:bg-[#FCE4EC]/60 hover:text-[#C2185B]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Contenido principal */}
        <main className="min-w-0 space-y-6">
          <div>
            <h1 className="font-serif-elegant text-3xl font-semibold text-[#49333D]">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-[#49333D]/75">{subtitle}</p>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
