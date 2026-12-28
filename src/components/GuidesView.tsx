import { ArrowLeft, Flag } from 'lucide-react';
import { useState } from 'react';
import { EDITORIAL_GUIDES } from '../data/catalog';
import type { GuideRecord } from '../types';

interface GuidesViewProps {
  initialSlug?: string | null;
  onOpenCorrection: (targetTitle: string, targetType: string) => void;
}

export function GuidesView({ initialSlug, onOpenCorrection }: GuidesViewProps) {
  const [selectedGuide, setSelectedGuide] = useState<GuideRecord | null>(() =>
    initialSlug ? EDITORIAL_GUIDES.find((g) => g.slug === initialSlug) ?? null : null
  );

  if (selectedGuide) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSelectedGuide(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            All guides
          </button>

          <p className="mt-6 text-xs font-medium text-slate-500">
            {selectedGuide.category} · {selectedGuide.readMinutes} min read · Updated{' '}
            {selectedGuide.updatedAt}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold leading-tight tracking-tight text-primary sm:text-4xl">
            {selectedGuide.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{selectedGuide.summary}</p>

          <div className="mt-8 space-y-5 border-t border-slate-200 pt-8 text-base leading-relaxed text-slate-800">
            {selectedGuide.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="mt-10 rounded-xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
            <p className="font-semibold text-primary">Author & provenance</p>
            <p className="mt-1">
              {selectedGuide.authorDisplayName} · Source: {selectedGuide.sourceLabel}
            </p>
            <button
              type="button"
              onClick={() => onOpenCorrection(selectedGuide.title, 'Guide')}
              className="mt-3 inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
            >
              <Flag className="h-3.5 w-3.5" />
              Report a correction
            </button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
      <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Guides and travel standards
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Sourced guidance explaining how EXPLORE MW structures Malawi’s regions, external
            booking boundaries, and independent listing verification.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {EDITORIAL_GUIDES.map((guide) => (
            <article
              key={guide.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-6"
            >
              <p className="text-xs text-slate-500">
                {guide.category} · {guide.readMinutes} min read
              </p>
              <h2 className="font-display mt-2 text-xl font-bold leading-snug text-primary">
                <button
                  type="button"
                  onClick={() => setSelectedGuide(guide)}
                  className="text-left hover:text-primary"
                >
                  {guide.title}
                </button>
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{guide.summary}</p>
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                Updated {guide.updatedAt}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
