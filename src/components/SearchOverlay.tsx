import { MapPin, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_META, type ApiDestinationDTO } from '../services/destinationsApi';

interface SearchOverlayProps {
  open: boolean;
  destinations: ApiDestinationDTO[];
  onClose: () => void;
  onSelectDestination: (dest: ApiDestinationDTO) => void;
}

export function SearchOverlay({
  open,
  destinations,
  onClose,
  onSelectDestination,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return destinations.slice(0, 8);
    return destinations
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.district.name.toLowerCase().includes(q) ||
          d.region.name.toLowerCase().includes(q) ||
          d.destination_type.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [destinations, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Malawi destinations"
      className="anim-fade-in fixed inset-0 z-[60] flex items-start justify-center bg-black/55 px-4 pt-20"
      onClick={onClose}
    >
      <div
        className="anim-panel-up w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destinations, regions, districts..."
            className="w-full bg-transparent text-sm text-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">
              No destinations found matching “{query}”.
            </p>
          ) : (
            results.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => {
                  onSelectDestination(dest);
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-slate-50"
              >
                {dest.images[0]?.url ? (
                  <img
                    src={dest.images[0].url}
                    alt={dest.images[0].alt || dest.name}
                    referrerPolicy="no-referrer"
                    className="h-11 w-14 shrink-0 rounded-lg object-cover bg-slate-100"
                  />
                ) : (
                  <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg bg-primary/5 text-primary">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-primary">{dest.name}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {dest.district.name} · {dest.region.name} ·{' '}
                    {CATEGORY_META[dest.destination_type].shortLabel}
                  </p>
                </div>
                {!dest.location.coordinates_verified && (
                  <span className="shrink-0 text-[10px] font-medium text-slate-400">
                    No pin yet
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
