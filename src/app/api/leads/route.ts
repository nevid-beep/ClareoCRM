import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const assigned_to = searchParams.get('assigned_to');
  const search = searchParams.get('search');
  const sort_by = searchParams.get('sort_by') || 'created_at';
  const sort_order = searchParams.get('sort_order') || 'desc';

  let query = supabase.from('leads').select('*');

  if (status) query = query.eq('status', status);
  if (assigned_to) query = query.eq('assigned_to', assigned_to);
  if (search) query = query.ilike('company_name', `%${search}%`);

  const validColumns = ['company_name', 'contact_name', 'revenue_ksek', 'status', 'assigned_to', 'created_at'];
  const col = validColumns.includes(sort_by) ? sort_by : 'created_at';
  query = query.order(col, { ascending: sort_order === 'asc' });

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Fetch last activity date for each lead
  const leadIds = data.map((l) => l.id);
  const activitiesMap: Record<string, string> = {};

  if (leadIds.length > 0) {
    const { data: activities } = await supabase
      .from('activities')
      .select('lead_id, date')
      .in('lead_id', leadIds)
      .order('date', { ascending: false });

    if (activities) {
      for (const a of activities) {
        if (!activitiesMap[a.lead_id]) {
          activitiesMap[a.lead_id] = a.date;
        }
      }
    }
  }

  const leadsWithActivity = data.map((lead) => ({
    ...lead,
    last_activity_date: activitiesMap[lead.id] || null,
  }));

  return NextResponse.json(leadsWithActivity);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { data, error } = await supabase
      .from('leads')
      .insert(body)
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data, { status: 201 });
  } catch (err) {
    console.error('POST /api/leads error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
