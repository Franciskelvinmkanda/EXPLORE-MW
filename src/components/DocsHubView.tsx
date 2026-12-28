import { FileText, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  API_ENDPOINTS,
  APPROVED_DECISIONS,
  CORE_SCHEMA_ENTITIES,
  loadRepoDocs,
  OPEN_APPROVAL_DECISIONS,
} from '../data/docs';

type DocsTab = 'reader' | 'decisions' | 'api';

export function DocsHubView() {
  const allDocs = useMemo(() => loadRepoDocs(), []);
  const [activeTab, setActiveTab] = useState<DocsTab>('reader');
  const [selectedId, setSelectedId] = useState<string>(allDocs[0]?.id ?? 'README.md');
  const [docSearch, setDocSearch] = useState('');
  const [apiGroup, setApiGroup] = useState('All');

  const filteredDocs = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return allDocs;
    return allDocs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.path.toLowerCase().includes(q) ||
        d.summary.toLowerCase().includes(q)
    );
  }, [allDocs, docSearch]);

  const activeDoc = allDocs.find((d) => d.id === selectedId) ?? allDocs[0];
  const apiGroups = ['All', ...Array.from(new Set(API_ENDPOINTS.map((e) => e.group)))];
  const visibleEndpoints =
    apiGroup === 'All' ? API_ENDPOINTS : API_ENDPOINTS.filter((e) => e.group === apiGroup);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-medium text-slate-500">
            Repository source of truth · Franciskelvinmkanda/EXPLORE-MW
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
            Documentation & specifications
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            All {allDocs.length} Markdown documents imported from the repository live directly here.
            Per Decision D-009, this React prototype does not silently replace the approved Django +
            DRF + PostgreSQL backend plan.
          </p>

          <div className="mt-5 flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
            {[
              { id: 'reader' as DocsTab, label: `All Docs (${allDocs.length})` },
              { id: 'decisions' as DocsTab, label: 'Decisions & Open Items' },
              { id: 'api' as DocsTab, label: 'API & Schema Explorer' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                  activeTab === t.id ? 'bg-white text-primary shadow-xs' : 'text-slate-600'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'reader' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 lg:sticky lg:top-24">
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="search"
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                    placeholder="Filter documents..."
                    className="h-9 w-full bg-transparent text-xs focus:outline-none"
                  />
                </div>
                <nav className="mt-3 space-y-1 max-h-[65vh] overflow-y-auto">
                  {filteredDocs.map((doc) => {
                    const active = doc.id === activeDoc?.id;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => setSelectedId(doc.id)}
                        className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors ${
                          active ? 'bg-primary-soft text-primary' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">{doc.title}</p>
                          <p className="truncate font-mono text-[11px] text-slate-500">
                            {doc.path}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            <main className="lg:col-span-8">
              {activeDoc && (
                <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                  <p className="mb-4 font-mono text-xs text-slate-500">
                    {activeDoc.path} · {activeDoc.statusNote}
                  </p>
                  <div className="doc-prose">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{activeDoc.content}</ReactMarkdown>
                  </div>
                </article>
              )}
            </main>
          </div>
        )}

        {activeTab === 'decisions' && (
          <div className="space-y-8">
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-primary">
                Founding Decisions (D-001 through D-010)
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {APPROVED_DECISIONS.map((d) => (
                  <div key={d.id} className="grid gap-2 py-3.5 sm:grid-cols-12">
                    <div className="font-mono text-xs font-medium text-primary sm:col-span-2">
                      {d.id} · {d.status}
                    </div>
                    <div className="sm:col-span-3 text-sm font-semibold text-primary">
                      {d.title}
                    </div>
                    <div className="sm:col-span-7 text-sm text-slate-600">{d.summary}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-primary">
                Open Decisions Awaiting Product Owner Review
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {OPEN_APPROVAL_DECISIONS.map((q) => (
                  <div key={q.id} className="py-4">
                    <p className="text-xs font-medium text-primary">
                      {q.id} · {q.topic}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-primary">{q.question}</p>
                    <p className="mt-1 text-xs text-slate-600">{q.recommendation}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="space-y-8">
            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-primary">
                  Proposed REST API Contract (`/api/v1/`)
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {apiGroups.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setApiGroup(g)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                        apiGroup === g
                          ? 'bg-primary text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Method</th>
                      <th className="py-2 pr-4 font-semibold">Endpoint</th>
                      <th className="py-2 pr-4 font-semibold">Access</th>
                      <th className="py-2 font-semibold">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleEndpoints.map((ep) => (
                      <tr key={`${ep.method}-${ep.path}`}>
                        <td className="py-2.5 pr-4 font-mono text-xs font-medium text-primary whitespace-nowrap">
                          {ep.method}
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-xs text-primary whitespace-nowrap">
                          {ep.path}
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-slate-600 whitespace-nowrap">
                          {ep.access}
                        </td>
                        <td className="py-2.5 text-xs text-slate-600">{ep.purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-primary">
                Core Database Entities (PostgreSQL Blueprint)
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {CORE_SCHEMA_ENTITIES.map((ent) => (
                  <div key={ent.entity} className="rounded-lg border border-slate-200 p-4">
                    <p className="text-xs font-medium text-primary">{ent.domain}</p>
                    <p className="mt-1 text-sm font-semibold text-primary">{ent.entity}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{ent.note}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
