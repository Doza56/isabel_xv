import { useEffect, useMemo, useState } from 'react';
import { Check, Search, Trash2, X } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useEventSettings } from '@/hooks/useEventSettings';
import {
  deleteWishAdmin,
  moderateWishAdmin,
  subscribeAllWishesAdmin,
} from '@/services/wishesService';
import type { ModerationStatus, Wish } from '@/types';
import { formatEventTimestamp } from '@/utils/formatters';

export function AdminMessagesPage() {
  const { settings } = useEventSettings();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [filter, setFilter] = useState<'all' | ModerationStatus>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeAllWishesAdmin(setWishes);
    return unsubscribe;
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return wishes.filter((w) => {
      if (filter !== 'all' && w.status !== filter) return false;
      if (
        term &&
        !w.guestName.toLowerCase().includes(term) &&
        !w.message.toLowerCase().includes(term)
      ) {
        return false;
      }
      return true;
    });
  }, [filter, search, wishes]);

  const handleDelete = async (wish: Wish) => {
    if (!window.confirm(`¿Eliminar el mensaje de ${wish.guestName}?`)) return;
    await deleteWishAdmin(wish.id);
  };

  return (
    <AdminLayout
      title="Mensajes y Deseos"
      subtitle="Revisa y aprueba las felicitaciones enviadas para Isabel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAD1DC] bg-white p-4 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#49333D]/50" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o mensaje..."
            className="w-full rounded-xl border border-[#EAD1DC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#EC78A9]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: 'Todos' },
              { key: 'pending', label: 'Pendientes' },
              { key: 'approved', label: 'Aprobados' },
              { key: 'rejected', label: 'Rechazados' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab.key
                  ? 'bg-[#C2185B] text-white'
                  : 'border border-[#EAD1DC] bg-white text-[#49333D] hover:bg-[#FCE4EC]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#EAD1DC] bg-white p-10 text-center text-sm text-[#49333D]/65">
          No hay mensajes que coincidan con el filtro seleccionado.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((wish) => {
            const badgeStyle =
              wish.status === 'approved'
                ? 'bg-emerald-100 text-emerald-800'
                : wish.status === 'rejected'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-800';

            return (
              <article
                key={wish.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EAD1DC] bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#49333D]">{wish.guestName}</p>
                      <p className="text-[11px] text-[#49333D]/60">
                        {formatEventTimestamp(wish.createdAt, settings.timezone)}
                      </p>
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}>
                      {wish.status === 'approved'
                        ? 'Aprobado'
                        : wish.status === 'rejected'
                          ? 'Rechazado'
                          : 'Pendiente'}
                    </span>
                  </div>

                  <p className="mt-3 font-serif-elegant text-lg italic leading-relaxed text-[#49333D]">
                    “{wish.message}”
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-3 border-t border-[#EAD1DC]/60">
                  <button
                    type="button"
                    disabled={wish.status === 'approved'}
                    onClick={() => void moderateWishAdmin(wish.id, 'approved')}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Aprobar
                  </button>
                  <button
                    type="button"
                    disabled={wish.status === 'rejected'}
                    onClick={() => void moderateWishAdmin(wish.id, 'rejected')}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-45"
                  >
                    <X className="h-3.5 w-3.5" />
                    Rechazar
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(wish)}
                    aria-label={`Eliminar mensaje de ${wish.guestName}`}
                    className="rounded-xl border border-[#EAD1DC] p-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
}
