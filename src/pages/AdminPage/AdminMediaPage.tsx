import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Download,
  Film,
  Image as ImageIcon,
  Loader2,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useEventSettings } from '@/hooks/useEventSettings';
import {
  bulkModerateMediaAdmin,
  deleteMediaAdmin,
  moderateMediaAdmin,
  resolveMediaUrl,
  subscribeAllMediaAdmin,
} from '@/services/mediaService';
import type { MediaItem, ModerationStatus } from '@/types';
import { formatDuration, formatEventTimestamp, formatFileSize } from '@/utils/formatters';

function AdminMediaCard({
  item,
  selected,
  onToggleSelect,
  onModerate,
  onDelete,
  timezone,
}: {
  item: MediaItem;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onModerate: (id: string, status: 'approved' | 'rejected') => Promise<void>;
  onDelete: (item: MediaItem) => Promise<void>;
  timezone: string;
}) {
  const [url, setUrl] = useState('');
  const [loadingUrl, setLoadingUrl] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (item.downloadUrl) {
      setUrl(item.downloadUrl);
      setLoadingUrl(false);
      return;
    }

    let active = true;
    resolveMediaUrl(item.storagePath)
      .then((resolved) => {
        if (active) {
          setUrl(resolved);
          setLoadingUrl(false);
        }
      })
      .catch(() => {
        if (active) setLoadingUrl(false);
      });
    return () => {
      active = false;
    };
  }, [item.downloadUrl, item.storagePath]);

  const badgeStyle =
    item.status === 'approved'
      ? 'bg-emerald-100 text-emerald-800'
      : item.status === 'rejected'
        ? 'bg-rose-100 text-rose-800'
        : 'bg-amber-100 text-amber-800';

  const badgeLabel =
    item.status === 'approved'
      ? 'Aprobado'
      : item.status === 'rejected'
        ? 'Rechazado'
        : 'Pendiente';

  const runAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
        selected ? 'border-[#C2185B] ring-2 ring-[#F8BBD0]' : 'border-[#EAD1DC]'
      }`}
    >
      <div className="relative aspect-[4/3] bg-[#FCE4EC]/30">
        {loadingUrl ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#C2185B]" />
          </div>
        ) : item.type === 'video' ? (
          <video
            src={url}
            controls
            preload="metadata"
            playsInline
            className="h-full w-full bg-black object-contain"
          />
        ) : (
          <img
            src={url}
            alt={item.description || `Recuerdo de ${item.guestName}`}
            className="h-full w-full object-cover"
          />
        )}

        <button
          type="button"
          onClick={() => onToggleSelect(item.id)}
          aria-label={`Seleccionar archivo de ${item.guestName}`}
          className="absolute left-2.5 top-2.5 rounded-lg bg-white/90 p-1.5 text-[#C2185B] shadow-xs"
        >
          {selected ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
        </button>

        <span
          className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
        >
          {badgeLabel}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#49333D]">{item.guestName}</p>
            <p className="text-[11px] text-[#49333D]/65">
              {formatEventTimestamp(item.createdAt, timezone)}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FCE4EC] px-2 py-0.5 text-[10px] font-semibold text-[#C2185B]">
            {item.type === 'video' ? <Film className="h-3 w-3" /> : <ImageIcon className="h-3 w-3" />}
            {formatFileSize(item.size)}
            {item.duration ? ` · ${formatDuration(item.duration)}` : ''}
          </span>
        </div>

        {item.description && (
          <p className="mt-2 line-clamp-2 text-xs text-[#49333D]/80">{item.description}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy || item.status === 'approved'}
            onClick={() => void runAction(() => onModerate(item.id, 'approved'))}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
          >
            <Check className="h-3.5 w-3.5" />
            Aprobar
          </button>

          <button
            type="button"
            disabled={busy || item.status === 'rejected'}
            onClick={() => void runAction(() => onModerate(item.id, 'rejected'))}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-45"
          >
            <X className="h-3.5 w-3.5" />
            Rechazar
          </button>

          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              download
              aria-label={`Descargar archivo de ${item.guestName}`}
              className="rounded-xl border border-[#EAD1DC] p-2 text-[#49333D]/75 hover:bg-[#FCE4EC]"
            >
              <Download className="h-4 w-4" />
            </a>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => void runAction(() => onDelete(item))}
            aria-label={`Eliminar archivo de ${item.guestName}`}
            className="rounded-xl border border-[#EAD1DC] p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function AdminMediaPage() {
  const { settings } = useEventSettings();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [filter, setFilter] = useState<'all' | ModerationStatus>('pending');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pendingBulkAction, setPendingBulkAction] = useState<
    'approved' | 'rejected' | 'delete' | null
  >(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeAllMediaAdmin(setItems);
    return unsubscribe;
  }, []);

  const filtered = useMemo(
    () => items.filter((item) => (filter === 'all' ? true : item.status === filter)),
    [filter, items]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllVisible = () => {
    const visibleIds = filtered.map((m) => m.id);
    const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : visibleIds);
  };

  const handleConfirmBulk = async () => {
    if (!pendingBulkAction || selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      if (pendingBulkAction === 'delete') {
        const selectedItems = items.filter((item) => selectedIds.includes(item.id));
        for (const item of selectedItems) {
          await deleteMediaAdmin(item);
        }
      } else {
        await bulkModerateMediaAdmin(selectedIds, pendingBulkAction);
      }
      setSelectedIds([]);
      setPendingBulkAction(null);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm(`¿Eliminar definitivamente el archivo de ${item.guestName}?`)) return;
    await deleteMediaAdmin(item);
    setSelectedIds((prev) => prev.filter((id) => id !== item.id));
  };

  return (
    <AdminLayout
      title="Moderación de Recuerdos"
      subtitle="Aprueba o rechaza fotografías y videos antes de que aparezcan en el álbum público"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAD1DC] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'pending', label: 'Pendientes' },
              { key: 'approved', label: 'Aprobados' },
              { key: 'rejected', label: 'Rechazados' },
              { key: 'all', label: 'Todos' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setFilter(tab.key);
                setSelectedIds([]);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filter === tab.key
                  ? 'bg-[#C2185B] text-white'
                  : 'border border-[#EAD1DC] bg-white text-[#49333D] hover:bg-[#FCE4EC]/50'
              }`}
            >
              {tab.label} (
              {tab.key === 'all'
                ? items.length
                : items.filter((i) => i.status === tab.key).length}
              )
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSelectAllVisible}
            disabled={filtered.length === 0}
            className="rounded-full border border-[#EAD1DC] px-3.5 py-1.5 text-xs font-semibold text-[#49333D] hover:bg-[#FCE4EC]/40 disabled:opacity-45"
          >
            Seleccionar todos ({filtered.length})
          </button>

          {selectedIds.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setPendingBulkAction('approved')}
                className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Aprobar ({selectedIds.length})
              </button>
              <button
                type="button"
                onClick={() => setPendingBulkAction('rejected')}
                className="rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Rechazar ({selectedIds.length})
              </button>
              <button
                type="button"
                onClick={() => setPendingBulkAction('delete')}
                className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Eliminar ({selectedIds.length})
              </button>
            </>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#EAD1DC] bg-white p-10 text-center text-sm text-[#49333D]/65">
          No hay archivos multimedia en esta categoría.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <AdminMediaCard
              key={item.id}
              item={item}
              selected={selectedIds.includes(item.id)}
              onToggleSelect={toggleSelect}
              onModerate={moderateMediaAdmin}
              onDelete={handleDelete}
              timezone={settings.timezone}
            />
          ))}
        </div>
      )}

      {/* Modal de confirmación para moderación masiva */}
      {pendingBulkAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#49333D]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#EAD1DC] bg-white p-6 shadow-2xl">
            <h2 className="font-serif-elegant text-2xl font-semibold text-[#49333D]">
              Confirmar acción masiva
            </h2>
            <p className="mt-2 text-sm text-[#49333D]/80">
              ¿Deseas{' '}
              <strong>
                {pendingBulkAction === 'approved'
                  ? 'aprobar'
                  : pendingBulkAction === 'rejected'
                    ? 'rechazar'
                    : 'eliminar definitivamente'}
              </strong>{' '}
              los <strong>{selectedIds.length}</strong> archivos seleccionados?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={bulkBusy}
                onClick={() => setPendingBulkAction(null)}
                className="rounded-full border border-[#EAD1DC] px-4 py-2 text-xs font-semibold text-[#49333D]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={bulkBusy}
                onClick={() => void handleConfirmBulk()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C2185B] px-5 py-2 text-xs font-semibold text-white"
              >
                {bulkBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
