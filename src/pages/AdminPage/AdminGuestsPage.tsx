import { useEffect, useMemo, useState } from 'react';
import { Download, Search, Trash2, Users } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useEventSettings } from '@/hooks/useEventSettings';
import { deleteGuestAdmin, subscribeGuestsAdmin } from '@/services/guestsService';
import type { Guest } from '@/types';
import { downloadCsv, formatEventTimestamp } from '@/utils/formatters';

export function AdminGuestsPage() {
  const { settings } = useEventSettings();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'yes' | 'no'>('all');

  useEffect(() => {
    const unsubscribe = subscribeGuestsAdmin(setGuests);
    return unsubscribe;
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return guests.filter((g) => {
      if (filter !== 'all' && g.attendance !== filter) return false;
      if (term && !g.fullName.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [filter, guests, search]);

  const totalPeople = useMemo(
    () =>
      filtered.reduce(
        (sum, g) => sum + (g.attendance === 'yes' ? 1 + (g.companions || 0) : 0),
        0
      ),
    [filtered]
  );

  const handleExportCsv = () => {
    downloadCsv(
      'invitados-isabel-xv.csv',
      ['Nombre completo', 'Asistencia', 'Acompañantes', 'Total personas', 'Comentario', 'Fecha'],
      filtered.map((g) => [
        g.fullName,
        g.attendance === 'yes' ? 'Sí asistirá' : 'No asistirá',
        g.companions,
        g.attendance === 'yes' ? 1 + g.companions : 0,
        g.comment,
        formatEventTimestamp(g.createdAt, settings.timezone),
      ])
    );
  };

  const handleDelete = async (guest: Guest) => {
    if (!window.confirm(`¿Eliminar el registro de ${guest.fullName}?`)) return;
    await deleteGuestAdmin(guest.id);
  };

  return (
    <AdminLayout
      title="Administración de Invitados"
      subtitle="Consulta confirmaciones, acompañantes y exporta la lista oficial en CSV"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAD1DC] bg-white p-4 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#49333D]/50" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar invitado por nombre..."
            className="w-full rounded-xl border border-[#EAD1DC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#EC78A9]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'yes', 'no'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === status
                  ? 'bg-[#C2185B] text-white'
                  : 'border border-[#EAD1DC] bg-white text-[#49333D] hover:bg-[#FCE4EC]/50'
              }`}
            >
              {status === 'all' ? 'Todos' : status === 'yes' ? 'Asistirán' : 'No asistirán'}
            </button>
          ))}

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EC78A9] to-[#C2185B] px-4 py-2 text-xs font-semibold text-white shadow-xs disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-medium text-[#49333D]/75">
        <Users className="h-4 w-4 text-[#C2185B]" />
        Mostrando {filtered.length} registro(s) · {totalPeople} persona(s) confirmadas en esta
        vista
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EAD1DC] bg-white shadow-xs">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#EAD1DC] bg-[#FCE4EC]/40 text-xs uppercase tracking-wider text-[#49333D]/75">
              <th className="px-4 py-3">Invitado</th>
              <th className="px-4 py-3">Asistencia</th>
              <th className="px-4 py-3">Acompañantes</th>
              <th className="px-4 py-3">Comentario</th>
              <th className="px-4 py-3">Confirmado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAD1DC]/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#49333D]/60">
                  No hay registros que coincidan con el filtro actual.
                </td>
              </tr>
            ) : (
              filtered.map((guest) => (
                <tr key={guest.id} className="hover:bg-[#FCE4EC]/20">
                  <td className="px-4 py-3 font-medium text-[#49333D]">{guest.fullName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        guest.attendance === 'yes'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {guest.attendance === 'yes' ? 'Sí asistirá' : 'No asistirá'}
                    </span>
                  </td>
                  <td className="px-4 py-3">{guest.companions}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-xs text-[#49333D]/75">
                    {guest.comment || '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#49333D]/70">
                    {formatEventTimestamp(guest.createdAt, settings.timezone)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(guest)}
                      className="rounded-lg p-1.5 text-[#49333D]/60 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Eliminar a ${guest.fullName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
