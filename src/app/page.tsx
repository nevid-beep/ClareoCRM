'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';
import CsvImportModal from '@/components/CsvImportModal';
import { LeadStatus, LeadWithLastActivity, STATUS_LABELS, STATUS_OPTIONS } from '@/types';

type SortField = 'company_name' | 'contact_name' | 'revenue_ksek' | 'status' | 'assigned_to' | 'created_at';

export default function LeadsPage() {
  const [leads, setLeads] = useState<LeadWithLastActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [csvOpen, setCsvOpen] = useState(false);
  const [deleteAllConfirm, setDeleteAllConfirm] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  const fetchLeads = useCallback(async () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (assigneeFilter) params.set('assigned_to', assigneeFilter);
    if (search) params.set('search', search);
    params.set('sort_by', sortBy);
    params.set('sort_order', sortOrder);

    const res = await fetch(`/api/leads?${params}`);
    const data = await res.json();
    setLeads(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [statusFilter, assigneeFilter, search, sortBy, sortOrder]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    fetch('/api/leads/assignees')
      .then((r) => r.json())
      .then((data) => setAssignees(Array.isArray(data) ? data : []));
  }, []);

  function handleSort(field: SortField) {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  }

  async function handleDeleteOne(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    setDeletingId(id);
    await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    setDeletingId(null);
    fetchLeads();
  }

  async function handleStatusChange(e: React.MouseEvent, id: string, status: LeadStatus) {
    e.stopPropagation();
    // Optimistic update
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
    await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  }

  async function handleDeleteAll() {
    setDeletingAll(true);
    await fetch('/api/leads/delete-all', { method: 'DELETE' });
    setDeletingAll(false);
    setDeleteAllConfirm(false);
    fetchLeads();
  }

  function SortIcon({ field }: { field: SortField }) {
    if (sortBy !== field) return <span className="ml-1 text-graphite-muted/40">{'\u21C5'}</span>;
    return <span className="ml-1 text-sage-deep">{sortOrder === 'asc' ? '\u2191' : '\u2193'}</span>;
  }

  return (
    <div className="min-h-screen bg-oat">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-heading text-xl font-semibold text-graphite">Leads</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setCsvOpen(true)}
              className="rounded-md border border-sage/30 bg-oat-white px-3 py-1.5 text-sm font-medium text-graphite-light transition-colors hover:bg-oat-light"
            >
              Importera CSV
            </button>
            <Link
              href="/leads/new"
              className="rounded-md bg-sage-deep px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-sage-deep/90"
            >
              + Ny lead
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="S\u00F6k f\u00F6retag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-sage/20 bg-oat-white px-3 py-1.5 text-sm text-graphite outline-none placeholder:text-graphite-muted/50 focus:border-sage focus:ring-1 focus:ring-sage/30"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-sage/20 bg-oat-white px-3 py-1.5 text-sm text-graphite outline-none focus:border-sage focus:ring-1 focus:ring-sage/30"
          >
            <option value="">Alla statusar</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="rounded-md border border-sage/20 bg-oat-white px-3 py-1.5 text-sm text-graphite outline-none focus:border-sage focus:ring-1 focus:ring-sage/30"
          >
            <option value="">Alla ansvariga</option>
            {assignees.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-lg border border-sage/20 bg-oat-white">
          {loading ? (
            <div className="p-8 text-center text-sm text-graphite-muted">Laddar...</div>
          ) : leads.length === 0 ? (
            <div className="p-12 text-center">
              <p className="mb-2 text-graphite-muted">Inga leads hittades</p>
              <Link
                href="/leads/new"
                className="text-sm font-medium text-sage-deep underline hover:no-underline"
              >
                L{'\u00E4'}gg till din f{'\u00F6'}rsta lead
              </Link>
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sage/20 bg-oat-light">
                <tr>
                  <th
                    className="cursor-pointer px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted"
                    onClick={() => handleSort('company_name')}
                  >
                    F{'\u00F6'}retag <SortIcon field="company_name" />
                  </th>
                  <th
                    className="cursor-pointer px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted"
                    onClick={() => handleSort('contact_name')}
                  >
                    Kontakt <SortIcon field="contact_name" />
                  </th>
                  <th
                    className="cursor-pointer px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted"
                    onClick={() => handleSort('revenue_ksek')}
                  >
                    Oms{'\u00E4'}ttning (kSEK) <SortIcon field="revenue_ksek" />
                  </th>
                  <th
                    className="cursor-pointer px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted"
                    onClick={() => handleSort('status')}
                  >
                    Status <SortIcon field="status" />
                  </th>
                  <th
                    className="cursor-pointer px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted"
                    onClick={() => handleSort('assigned_to')}
                  >
                    Ansvarig <SortIcon field="assigned_to" />
                  </th>
                  <th className="px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted">
                    Senaste aktivitet
                  </th>
                  <th
                    className="cursor-pointer px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted"
                    onClick={() => handleSort('created_at')}
                  >
                    Skapad <SortIcon field="created_at" />
                  </th>
                  <th className="px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-graphite-muted">
                  </th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr
                    key={lead.id}
                    onClick={() => router.push(`/leads/${lead.id}`)}
                    className="cursor-pointer border-t border-sage/10 transition-colors hover:bg-oat-light/60"
                  >
                    <td className="px-4 py-3 font-medium text-graphite">
                      {lead.company_name}
                    </td>
                    <td className="px-4 py-3 text-graphite-light">{lead.contact_name || '\u2014'}</td>
                    <td className="px-4 py-3 text-graphite-light">
                      {lead.revenue_ksek != null ? lead.revenue_ksek.toLocaleString('sv-SE') : '\u2014'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={lead.status}
                        editable
                        onChange={(newStatus) => {
                          const fakeEvent = { stopPropagation: () => {} } as React.MouseEvent;
                          handleStatusChange(fakeEvent, lead.id, newStatus);
                        }}
                      />
                    </td>
                    <td className="px-4 py-3 text-graphite-light">{lead.assigned_to || '\u2014'}</td>
                    <td className="px-4 py-3 text-graphite-muted">
                      {lead.last_activity_date || '\u2014'}
                    </td>
                    <td className="px-4 py-3 text-graphite-muted">
                      {new Date(lead.created_at).toLocaleDateString('sv-SE')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={(e) => handleDeleteOne(e, lead.id)}
                        disabled={deletingId === lead.id}
                        className="rounded p-1 text-graphite-muted/40 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                        title="Radera lead"
                      >
                        {deletingId === lead.id ? (
                          <span className="text-xs">...</span>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
                          </svg>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Delete All */}
        {leads.length > 0 && (
          <div className="mt-8 flex justify-center">
            {deleteAllConfirm ? (
              <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-5 py-3">
                <span className="text-sm text-red-700">
                  {'\u00C4'}r du s{'\u00E4'}ker p{'\u00E5'} att du vill radera alla {leads.length} leads? Detta kan inte {'\u00E5'}ngras.
                </span>
                <button
                  onClick={handleDeleteAll}
                  disabled={deletingAll}
                  className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {deletingAll ? 'Raderar...' : 'Ja, radera alla'}
                </button>
                <button
                  onClick={() => setDeleteAllConfirm(false)}
                  className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
                >
                  Avbryt
                </button>
              </div>
            ) : (
              <button
                onClick={() => setDeleteAllConfirm(true)}
                className="rounded-md border border-red-200 px-4 py-2 text-sm text-red-500 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                Radera alla leads
              </button>
            )}
          </div>
        )}
      </main>

      <CsvImportModal
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        onSuccess={fetchLeads}
      />
    </div>
  );
}
