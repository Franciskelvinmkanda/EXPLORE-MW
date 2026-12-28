import { X } from 'lucide-react';
import { useState } from 'react';

interface CorrectionModalProps {
  target: { title: string; type: string } | null;
  onClose: () => void;
  onSubmit: (note: string, sourceUrl: string) => void;
}

export function CorrectionModal({ target, onClose, onSubmit }: CorrectionModalProps) {
  const [note, setNote] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  if (!target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    onSubmit(note.trim(), sourceUrl.trim());
    setNote('');
    setSourceUrl('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Moderation queue prototype</p>
            <h2 className="font-display mt-0.5 text-xl font-bold text-primary">
              Suggest a correction
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {target.type}: {target.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="corr-note" className="block text-xs font-medium text-slate-700">
              What needs checking or correcting?
            </label>
            <textarea
              id="corr-note"
              rows={3}
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Provide factual details for editorial review..."
              className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="corr-url" className="block text-xs font-medium text-slate-700">
              Supporting source URL (optional)
            </label>
            <input
              id="corr-url"
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">
            Stored locally in this prototype session. In production, submissions enter a moderated
            review queue before any public record changes.
          </p>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover"
            >
              Submit for review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
