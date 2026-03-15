'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function NewLeadPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const form = new FormData(e.currentTarget);
    const body: Record<string, string | number | null> = {
      company_name: form.get('company_name') as string,
      org_number: (form.get('org_number') as string) || null,
      contact_name: (form.get('contact_name') as string) || null,
      contact_title: (form.get('contact_title') as string) || null,
      email: (form.get('email') as string) || null,
      phone: (form.get('phone') as string) || null,
      website: (form.get('website') as string) || null,
      revenue_ksek: form.get('revenue_ksek') ? parseInt(form.get('revenue_ksek') as string, 10) : null,
      employees: form.get('employees') ? parseInt(form.get('employees') as string, 10) : null,
      industry: (form.get('industry') as string) || null,
      source: (form.get('source') as string) || 'manual',
      assigned_to: (form.get('assigned_to') as string) || null,
      notes: (form.get('notes') as string) || null,
      status: 'new',
    };

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        const lead = await res.json();
        router.push(`/leads/${lead.id}`);
        return;
      } else {
        const data = await res.json();
        setError(data.error || 'Kunde inte spara lead');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'N\u00E4tverksfel \u2014 kunde inte n\u00E5 servern');
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    'w-full rounded-md border border-sage/20 bg-oat-light px-3 py-2 text-sm text-graphite outline-none focus:border-sage focus:ring-1 focus:ring-sage/30';
  const labelClass = 'block text-sm font-medium text-graphite-light mb-1';

  return (
    <div className="min-h-screen bg-oat">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-heading text-xl font-semibold text-graphite">Ny lead</h1>
          <button
            onClick={() => router.back()}
            className="text-sm text-graphite-muted hover:text-graphite"
          >
            Avbryt
          </button>
        </div>

        <form onSubmit={handleSubmit} className="rounded-lg border border-sage/20 bg-oat-white p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>F&ouml;retagsnamn *</label>
              <input name="company_name" required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Org.nummer</label>
              <input name="org_number" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Bransch</label>
              <input name="industry" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Kontaktperson</label>
              <input name="contact_name" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Titel</label>
              <input name="contact_title" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>E-post</label>
              <input name="email" type="email" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Telefon</label>
              <input name="phone" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Webbplats</label>
              <input name="website" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Oms&auml;ttning (kSEK)</label>
              <input name="revenue_ksek" type="number" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Antal anst&auml;llda</label>
              <input name="employees" type="number" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>K&auml;lla</label>
              <select name="source" defaultValue="manual" className={inputClass}>
                <option value="manual">Manuell</option>
                <option value="scraper">Scraper</option>
                <option value="referral">Referral</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Ansvarig</label>
              <input name="assigned_to" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Anteckningar</label>
              <textarea name="notes" rows={3} className={inputClass} />
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          <div className="mt-6">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-sage-deep px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sage-deep/90 disabled:opacity-50"
            >
              {saving ? 'Sparar...' : 'Spara lead'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
