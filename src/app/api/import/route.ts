import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

interface CsvRow {
  [key: string]: string | undefined;
}

const COLUMN_MAP: Record<string, string> = {
  company_name: 'company_name',
  companyname: 'company_name',
  company: 'company_name',
  f\u00F6retag: 'company_name',
  f\u00F6retagsnamn: 'company_name',
  bolagsnamn: 'company_name',
  org_number: 'org_number',
  orgnumber: 'org_number',
  org_nr: 'org_number',
  orgnr: 'org_number',
  organisationsnummer: 'org_number',
  contact_name: 'contact_name',
  contactname: 'contact_name',
  contact: 'contact_name',
  name: 'contact_name',
  kontakt: 'contact_name',
  kontaktperson: 'contact_name',
  contact_title: 'contact_title',
  contacttitle: 'contact_title',
  title: 'contact_title',
  titel: 'contact_title',
  befattning: 'contact_title',
  email: 'email',
  e_mail: 'email',
  epost: 'email',
  e_post: 'email',
  mail: 'email',
  phone: 'phone',
  telephone: 'phone',
  tel: 'phone',
  telefon: 'phone',
  website: 'website',
  url: 'website',
  web: 'website',
  hemsida: 'website',
  webbplats: 'website',
  // Revenue — all variants map to revenue_ksek
  revenue_ksek: 'revenue_ksek',
  revenueksek: 'revenue_ksek',
  revenue_msek: 'revenue_ksek',
  revenuemsek: 'revenue_ksek',
  revenue: 'revenue_ksek',
  oms\u00E4ttning: 'revenue_ksek',
  omsattning: 'revenue_ksek',
  oms\u00E4ttning_ksek: 'revenue_ksek',
  oms\u00E4ttning_msek: 'revenue_ksek',
  'oms\u00E4ttning_(ksek)': 'revenue_ksek',
  'oms\u00E4ttning_(msek)': 'revenue_ksek',
  turnover: 'revenue_ksek',
  revenue_sek: 'revenue_ksek',
  employees: 'employees',
  anst\u00E4llda: 'employees',
  antal_anst\u00E4llda: 'employees',
  anstaellda: 'employees',
  antal_anstaellda: 'employees',
  industry: 'industry',
  bransch: 'industry',
  sni: 'industry',
  sni_kod: 'industry',
};

function normalizeColumnName(col: string): string | null {
  const normalized = col
    .toLowerCase()
    .trim()
    .replace(/[\s\-]+/g, '_')
    .replace(/[""'']/g, '');
  return COLUMN_MAP[normalized] || null;
}

function parseNumber(value: string): number | null {
  if (!value) return null;
  // Remove spaces, non-breaking spaces, thousands separators, currency symbols
  const cleaned = value
    .replace(/[\s\u00A0]/g, '')
    .replace(/[^\d,.\-]/g, '')
    .replace(/,/g, '.');

  // Handle "1.500.000" (European thousands) vs "1.5"
  const parts = cleaned.split('.');
  let num: number;
  if (parts.length > 2) {
    const last = parts.pop()!;
    num = parseFloat(parts.join('') + '.' + last);
  } else {
    num = parseFloat(cleaned);
  }

  if (isNaN(num)) return null;
  return Math.round(num);
}

export async function POST(request: NextRequest) {
  try {
    const { rows } = await request.json() as { rows: CsvRow[] };

    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'No data provided' }, { status: 400 });
    }

    const normalizedRows = rows.map((row) => {
      const normalized: Record<string, string | number | null> = {};
      for (const [key, value] of Object.entries(row)) {
        const mappedKey = normalizeColumnName(key);
        if (mappedKey && value !== undefined && value !== '') {
          if (mappedKey === 'revenue_ksek' || mappedKey === 'employees') {
            normalized[mappedKey] = parseNumber(String(value));
          } else {
            normalized[mappedKey] = String(value).trim();
          }
        }
      }
      return normalized;
    });

    const validRows = normalizedRows.filter((r) => r.company_name);

    if (validRows.length === 0) {
      return NextResponse.json({ error: 'No valid rows found (company_name is required)' }, { status: 400 });
    }

    const orgNumbers = validRows
      .map((r) => r.org_number)
      .filter((n): n is string => typeof n === 'string' && n.length > 0);

    let existingOrgNumbers = new Set<string>();
    if (orgNumbers.length > 0) {
      const { data: existing } = await supabase
        .from('leads')
        .select('org_number')
        .in('org_number', orgNumbers);

      if (existing) {
        existingOrgNumbers = new Set(existing.map((e) => e.org_number));
      }
    }

    const toInsert = validRows
      .filter((r) => {
        if (typeof r.org_number === 'string' && r.org_number.length > 0) {
          return !existingOrgNumbers.has(r.org_number);
        }
        return true;
      })
      .map((r) => ({
        ...r,
        source: 'scraper',
        status: 'new',
      }));

    const skipped = validRows.length - toInsert.length;

    if (toInsert.length === 0) {
      return NextResponse.json({ imported: 0, skipped });
    }

    const { error } = await supabase.from('leads').insert(toInsert);

    if (error) {
      console.error('Import insert error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ imported: toInsert.length, skipped });
  } catch (err) {
    console.error('POST /api/import error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
