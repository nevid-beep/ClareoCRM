'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import StatusBadge from '@/components/StatusBadge';
import { Lead, Activity, LeadStatus, ActivityType, STATUS_LABELS, STATUS_OPTIONS, ACTIVITY_ICONS } from '@/types';

function InlineEdit({
  value,
  field,
  onSave,
  type = 'text',
}: {
  value: string | number | null;
  field: string;
  onSave: (field: string, value: string | number | null) => void;
  type?: 'text' | 'number' | 'textarea';
}) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(value ?? '');

  useEffect(() => {
    setEditValue(value ?? '');
  }, [value]);

  function handleBlur() {
    setEditing(false);
    let newValue: string | number | null;
    if (type === 'number') {
      newValue = editValue === '' ? null : parseInt(String(editValue), 10);
    } else {
      newValue = editValue === '' ? null : String(editValue);
    }
    if (newValue !== value) {
      onSave(field, newValue);
    }
  }

  const editClass = 'w-full rounded border border-sage/30 bg-oat-light px-2 py-1 text-sm text-graphite outline-none focus:border-sage focus:ring-1 focus:ring-sage/30';

  if (editing) {
    if (type === 'textarea') {
      return (
        <textarea
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleBlur}
          autoFocus
          rows={3}
          className={editClass}
        />
      );
    }
    return (
      <input
        type={type}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={(e) => e.key === 'Enter' && handleBlur()}
        autoFocus
        className={editClass}
      />
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      className="block cursor-pointer rounded px-2 py-1 text-sm text-graphite hover:bg-oat-light"
    >
      {value != null && value !== '' ? String(value) : <span className="text-graphite-muted/40">{'\u2014'}</span>}
    </span>
  );
}

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Activity form
  const [actType, setActType] = useState<ActivityType>('call');
  const [actDate, setActDate] = useState(new Date().toISOString().split('T')[0]);
  const [actSummary, setActSummary] = useState('');
  const [actCreatedBy, setActCreatedBy] = useState('');
  const [actSubmitting, setActSubmitting] = useState(false);

  const fetchLead = useCallback(async () => {
    const res = await fetch(`/api/leads/${id}`);
    if (res.ok) {
      setLead(await res.json());
    }
  }, [id]);

  const fetchActivities = useCallback(async () => {
    const res = await fetch(`/api/leads/${id}/activities`);
    if (res.ok) {
      setActivities(await res.json());
    }
  }, [id]);

  useEffect(() => {
    Promise.all([fetchLead(), fetchActivities()]).then(() => setLoading(false));
  }, [fetchLead, fetchActivities]);

  async function handleFieldSave(field: string, value: string | number | null) {
    await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: value }),
    });
    fetchLead();
  }

  async function handleStatusChange(status: LeadStatus) {
    await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchLead();
  }

  async function handleDelete() {
    setDeleting(true);
    await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    router.push('/');
  }

  async function handleActivitySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!actSummary.trim()) return;
    setActSubmitting(true);

    await fetch(`/api/leads/${id}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: actType,
        date: actDate,
        summary: actSummary.trim(),
        created_by: actCreatedBy.trim() || null,
      }),
    });

    setActSummary('');
    setActSubmitting(false);
    fetchActivities();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-oat">
        <Navbar />
        <div className="p-8 text-center text-sm text-graphite-muted">Laddar...</div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="min-h-screen bg-oat">
        <Navbar />
        <div className="p-8 text-center text-sm text-graphite-muted">Lead hittades inte</div>
      </div>
    );
  }

  const fields: { label: string; field: keyof Lead; type?: 'text' | 'number' | 'textarea' }[] = [
    { label: 'F\u00F6retagsnamn', field: 'company_name' },
    { label: 'Org.nummer', field: 'org_number' },
    { label: 'Kontaktperson', field: 'contact_name' },
    { label: 'Titel', field: 'contact_title' },
    { label: 'E-post', field: 'email' },
    { label: 'Telefon', field: 'phone' },
    { label: 'Webbplats', field: 'website' },
    { label: 'Oms\u00E4ttning (kSEK)', field: 'revenue_ksek', type: 'number' },
    { label: 'Anst\u00E4llda', field: 'employees', type: 'number' },
    { label: 'Bransch', field: 'industry' },
    { label: 'K\u00E4lla', field: 'source' },
    { label: 'Ansvarig', field: 'assigned_to' },
    { label: 'Anteckningar', field: 'notes', type: 'textarea' },
  ];

  const inputClass = 'w-full rounded-md border border-sage/20 bg-oat-light px-2 py-1.5 text-sm text-graphite outline-none focus:border-sage focus:ring-1 focus:ring-sage/30';

  return (
    <div className="min-h-screen bg-oat">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex items-center gap-4">
          <button
            onClick={() => router.push('/')}
            className="text-sm text-graphite-muted hover:text-graphite"
          >
            {'\u2190'} Tillbaka
          </button>
          <h1 className="font-heading text-xl font-semibold text-graphite">{lead.company_name}</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left — Lead info */}
          <div className="rounded-lg border border-sage/20 bg-oat-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading font-semibold text-graphite">Leadinformation</h2>
              <div className="flex items-center gap-3">
                <select
                  value={lead.status}
                  onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                  className="rounded-md border border-sage/20 px-2 py-1 text-sm text-graphite outline-none focus:border-sage"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
                <StatusBadge status={lead.status} />
              </div>
            </div>

            <div className="space-y-3">
              {fields.map(({ label, field, type }) => (
                <div key={field} className="grid grid-cols-3 items-start gap-2">
                  <span className="px-2 py-1 text-sm font-medium text-graphite-muted">{label}</span>
                  <div className="col-span-2">
                    <InlineEdit
                      value={lead[field] as string | number | null}
                      field={field}
                      onSave={handleFieldSave}
                      type={type}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-sage/10 pt-4">
              <p className="text-xs text-graphite-muted/60">
                Skapad: {new Date(lead.created_at).toLocaleString('sv-SE')} {'\u00B7'} Uppdaterad:{' '}
                {new Date(lead.updated_at).toLocaleString('sv-SE')}
              </p>
            </div>

            <div className="mt-4">
              {showDeleteConfirm ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-red-600">{'\u00C4'}r du s{'\u00E4'}ker?</span>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="rounded-md bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleting ? 'Raderar...' : 'Ja, radera'}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="rounded-md border border-sage/20 px-3 py-1 text-sm text-graphite-light hover:bg-oat-light"
                  >
                    Avbryt
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Radera lead
                </button>
              )}
            </div>
          </div>

          {/* Right — Activities */}
          <div className="rounded-lg border border-sage/20 bg-oat-white p-6">
            <h2 className="mb-4 font-heading font-semibold text-graphite">Aktivitetslogg</h2>

            {/* Log activity form */}
            <form onSubmit={handleActivitySubmit} className="mb-6 rounded-md border border-sage/20 bg-oat-light p-4">
              <div className="mb-3 grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-graphite-muted">Typ</label>
                  <select
                    value={actType}
                    onChange={(e) => setActType(e.target.value as ActivityType)}
                    className={inputClass}
                  >
                    <option value="call">Samtal</option>
                    <option value="email">E-post</option>
                    <option value="meeting">M{'\u00F6'}te</option>
                    <option value="note">Anteckning</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-graphite-muted">Datum</label>
                  <input
                    type="date"
                    value={actDate}
                    onChange={(e) => setActDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-medium text-graphite-muted">Sammanfattning</label>
                <textarea
                  value={actSummary}
                  onChange={(e) => setActSummary(e.target.value)}
                  rows={2}
                  className={inputClass}
                  placeholder="Beskriv aktiviteten..."
                />
              </div>
              <div className="mb-3">
                <label className="mb-1 block text-xs font-medium text-graphite-muted">Loggad av</label>
                <input
                  type="text"
                  value={actCreatedBy}
                  onChange={(e) => setActCreatedBy(e.target.value)}
                  className={inputClass}
                  placeholder="Ditt namn"
                />
              </div>
              <button
                type="submit"
                disabled={actSubmitting || !actSummary.trim()}
                className="rounded-md bg-sage-deep px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-sage-deep/90 disabled:opacity-50"
              >
                {actSubmitting ? 'Sparar...' : 'Logga aktivitet'}
              </button>
            </form>

            {/* Activity list */}
            {activities.length === 0 ? (
              <p className="text-sm text-graphite-muted">Inga aktiviteter {'\u00E4'}nnu</p>
            ) : (
              <div className="space-y-3">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex gap-3 rounded-md border border-sage/10 bg-oat-light/50 p-3"
                  >
                    <span className="text-lg">{ACTIVITY_ICONS[act.type]}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-xs text-graphite-muted">
                        <span>{act.date}</span>
                        {act.created_by && <span>{'\u00B7'} {act.created_by}</span>}
                      </div>
                      <p className="mt-0.5 text-sm text-graphite">{act.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
