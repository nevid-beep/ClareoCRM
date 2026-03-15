export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'contacted_f2'
  | 'contacted_f3'
  | 'meeting_booked'
  | 'offer_sent'
  | 'won'
  | 'lost';

export type ActivityType = 'call' | 'email' | 'meeting' | 'note';

export interface Lead {
  id: string;
  company_name: string;
  org_number: string | null;
  contact_name: string | null;
  contact_title: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  revenue_ksek: number | null;
  employees: number | null;
  industry: string | null;
  source: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  lead_id: string;
  type: ActivityType;
  summary: string;
  date: string;
  created_by: string | null;
  created_at: string;
}

export interface LeadWithLastActivity extends Lead {
  last_activity_date: string | null;
}

export const STATUS_OPTIONS: LeadStatus[] = [
  'new',
  'contacted',
  'contacted_f2',
  'contacted_f3',
  'meeting_booked',
  'offer_sent',
  'won',
  'lost',
];

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'Ny',
  contacted: 'Kontaktad',
  contacted_f2: 'Kontaktad F2',
  contacted_f3: 'Kontaktad F3',
  meeting_booked: 'M\u00F6te bokat',
  offer_sent: 'Offert skickad',
  won: 'Vunnen',
  lost: 'F\u00F6rlorad',
};

export const STATUS_COLORS: Record<LeadStatus, { bg: string; text: string; border: string; dot: string }> = {
  new:            { bg: 'bg-white',       text: 'text-graphite',      border: 'border-graphite/20', dot: 'bg-graphite/30' },
  contacted:      { bg: 'bg-yellow-50',   text: 'text-yellow-800',    border: 'border-yellow-300',  dot: 'bg-yellow-400' },
  contacted_f2:   { bg: 'bg-orange-50',   text: 'text-orange-800',    border: 'border-orange-300',  dot: 'bg-orange-400' },
  contacted_f3:   { bg: 'bg-orange-100',  text: 'text-orange-900',    border: 'border-orange-400',  dot: 'bg-orange-500' },
  meeting_booked: { bg: 'bg-blue-50',     text: 'text-blue-800',      border: 'border-blue-300',    dot: 'bg-blue-400' },
  offer_sent:     { bg: 'bg-purple-50',   text: 'text-purple-800',    border: 'border-purple-300',  dot: 'bg-purple-400' },
  won:            { bg: 'bg-green-50',    text: 'text-green-800',     border: 'border-green-300',   dot: 'bg-green-400' },
  lost:           { bg: 'bg-red-50',      text: 'text-red-800',       border: 'border-red-300',     dot: 'bg-red-400' },
};

export const ACTIVITY_ICONS: Record<ActivityType, string> = {
  call: '\uD83D\uDCDE',
  email: '\u2709\uFE0F',
  meeting: '\uD83E\uDD1D',
  note: '\uD83D\uDCDD',
};
