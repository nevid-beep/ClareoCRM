-- Clareo CRM Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Leads table
create table leads (
  id uuid primary key default uuid_generate_v4(),
  company_name text not null,
  org_number text,
  contact_name text,
  contact_title text,
  email text,
  phone text,
  website text,
  revenue_ksek integer,
  employees integer,
  industry text,
  source text,
  status text not null default 'new' check (status in ('new', 'contacted', 'contacted_f2', 'contacted_f3', 'meeting_booked', 'offer_sent', 'won', 'lost')),
  assigned_to text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Activities table
create table activities (
  id uuid primary key default uuid_generate_v4(),
  lead_id uuid not null references leads(id) on delete cascade,
  type text not null check (type in ('call', 'email', 'meeting', 'note')),
  summary text not null,
  date date not null default current_date,
  created_by text,
  created_at timestamptz not null default now()
);

-- Indexes
create index idx_leads_status on leads(status);
create index idx_leads_assigned_to on leads(assigned_to);
create index idx_leads_org_number on leads(org_number);
create index idx_activities_lead_id on activities(lead_id);
create index idx_activities_date on activities(date);

-- Auto-update updated_at on leads
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger leads_updated_at
  before update on leads
  for each row
  execute function update_updated_at();

-- Disable RLS (single-password app, no user-level permissions)
alter table leads enable row level security;
alter table activities enable row level security;

-- Create permissive policies that allow all operations
create policy "Allow all on leads" on leads for all using (true) with check (true);
create policy "Allow all on activities" on activities for all using (true) with check (true);
