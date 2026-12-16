import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Film,
  Image as ImageIcon,
  MessageSquareHeart,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { subscribeGuestsAdmin } from '@/services/guestsService';
import { subscribeAllMediaAdmin } from '@/services/mediaService';
import { subscribeAllWishesAdmin } from '@/services/wishesService';
import type { Guest, MediaItem, Wish } from '@/types';

export function AdminDashboardPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);

  useEffect(() => {
    const unsubGuests = subscribeGuestsAdmin(setGuests);
    const unsubWishes = subscribeAllWishesAdmin(setWishes);
    const unsubMedia = subscribeAllMediaAdmin(setMedia);

    return () => {
      unsubGuests();
      unsubWishes();
      unsubMedia();
    };
  }, []);

  const stats = useMemo(() => {
    const attending = guests.filter((g) => g.attendance === 'yes');
    const notAttending = guests.filter((g) => g.attendance === 'no');
    const totalCompanions = attending.reduce((sum, g) => sum + (g.companions || 0), 0);

    const pendingPhotos = media.filter((m) => m.type === 'image' && m.status === 'pending').length;
    const pendingVideos = media.filter((m) => m.type === 'video' && m.status === 'pending').length;
    const approvedPhotos = media.filter((m) => m.type === 'image' && m.status === 'approved').length;
    const approvedVideos = media.filter((m) => m.type === 'video' && m.status === 'approved').length;
    const pendingWishes = wishes.filter((w) => w.status === 'pending').length;

    return {
      totalGuests: guests.length,
      attendingCount: attending.length,
      notAttendingCount: notAttending.length,
      totalCompanions,
      totalHeadcount: attending.length + totalCompanions,
      totalWishes: wishes.length,
      pendingWishes,
      pendingPhotos,
      pendingVideos,
      approvedPhotos,
      approvedVideos,
    };
  }, [guests, media, wishes]);

  const cards = [
    { label: 'Invitados registrados', value: stats.totalGuests, icon: Users, accent: 'text-[#C2185B]' },
    { label: 'Personas que asistirán', value: stats.attendingCount, icon: UserCheck, accent: 'text-emerald-600' },
    { label: 'No podrán asistir', value: stats.notAttendingCount, icon: UserX, accent: 'text-rose-500' },
    { label: 'Total de acompañantes', value: stats.totalCompanions, icon: UserPlus, accent: 'text-[#C2185B]' },
    { label: 'Mensajes recibidos', value: stats.totalWishes, icon: MessageSquareHeart, accent: 'text-[#C2185B]' },
    { label: 'Fotografías pendientes', value: stats.pendingPhotos, icon: Clock, accent: 'text-amber-600' },
    { label: 'Videos pendientes', value: stats.pendingVideos, icon: Film, accent: 'text-amber-600' },
    { label: 'Fotografías aprobadas', value: stats.approvedPhotos, icon: ImageIcon, accent: 'text-emerald-600' },
    { label: 'Videos aprobados', value: stats.approvedVideos, icon: CheckCircle2, accent: 'text-emerald-600' },
  ];

  const attendanceTotal = Math.max(1, stats.attendingCount + stats.notAttendingCount);
  const yesPct = Math.round((stats.attendingCount / attendanceTotal) * 100);
  const noPct = stats.totalGuests === 0 ? 0 : 100 - yesPct;

  const mediaTotal = Math.max(
    1,
    stats.pendingPhotos + stats.pendingVideos + stats.approvedPhotos + stats.approvedVideos
  );
  const approvedMediaPct = Math.round(
    ((stats.approvedPhotos + stats.approvedVideos) / mediaTotal) * 100
  );

  return (
    <AdminLayout
      title="Resumen del Evento"
      subtitle="Estadísticas en tiempo real sincronizadas con Cloud Firestore"
    >
      {/* Tarjetas métricas */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#EAD1DC] bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#49333D]/65">
                  {card.label}
                </p>
                <Icon className={`h-5 w-5 ${card.accent}`} />
              </div>
              <p className="mt-2 font-serif-elegant text-4xl font-bold text-[#49333D]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Gráficos sencillos de confirmaciones y actividad multimedia */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#EAD1DC] bg-white p-6 shadow-xs">
          <h2 className="font-serif-elegant text-xl font-semibold text-[#49333D]">
            Confirmaciones de asistencia
          </h2>
          <p className="mt-1 text-xs text-[#49333D]/70">
            Total estimado de asistentes (titulares + acompañantes):{' '}
            <strong className="text-[#C2185B]">{stats.totalHeadcount} personas</strong>
          </p>

          <div className="mt-5 space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>Sí asistirán ({stats.attendingCount})</span>
                <span>{stats.totalGuests === 0 ? 0 : yesPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#FCE4EC]">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${stats.totalGuests === 0 ? 0 : yesPct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>No podrán asistir ({stats.notAttendingCount})</span>
                <span>{noPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#FCE4EC]">
                <div
                  className="h-full rounded-full bg-[#EC78A9] transition-all"
                  style={{ width: `${noPct}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EAD1DC] bg-white p-6 shadow-xs">
          <h2 className="font-serif-elegant text-xl font-semibold text-[#49333D]">
            Actividad del álbum colaborativo
          </h2>
          <p className="mt-1 text-xs text-[#49333D]/70">
            Pendientes por moderar:{' '}
            <strong className="text-amber-600">
              {stats.pendingPhotos + stats.pendingVideos} archivos
            </strong>{' '}
            · Mensajes pendientes:{' '}
            <strong className="text-amber-600">{stats.pendingWishes}</strong>
          </p>

          <div className="mt-5 space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs font-medium">
                <span>
                  Aprobados ({stats.approvedPhotos + stats.approvedVideos})
                </span>
                <span>{media.length === 0 ? 0 : approvedMediaPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#FCE4EC]">
                <div
                  className="h-full rounded-full bg-[#C2185B] transition-all"
                  style={{ width: `${media.length === 0 ? 0 : approvedMediaPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                to="/admin/recuerdos"
                className="rounded-full bg-[#FCE4EC] px-4 py-2 text-xs font-semibold text-[#C2185B] hover:bg-[#F8BBD0]"
              >
                Moderar recuerdos ({stats.pendingPhotos + stats.pendingVideos})
              </Link>
              <Link
                to="/admin/mensajes"
                className="rounded-full border border-[#EAD1DC] px-4 py-2 text-xs font-semibold text-[#49333D] hover:bg-[#FCE4EC]/50"
              >
                Revisar mensajes ({stats.pendingWishes})
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
