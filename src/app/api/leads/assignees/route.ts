import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { data, error } = await supabase
    .from('leads')
    .select('assigned_to')
    .not('assigned_to', 'is', null)
    .not('assigned_to', 'eq', '');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const unique = Array.from(new Set(data.map((d) => d.assigned_to).filter(Boolean)));
  return NextResponse.json(unique);
}
