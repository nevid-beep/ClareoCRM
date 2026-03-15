-- Migration: Rename revenue_msek to revenue_ksek and add new statuses
-- Run this in Supabase SQL Editor if you already have the tables

-- 1. Rename the revenue column
alter table leads rename column revenue_msek to revenue_ksek;

-- 2. Drop the old status check constraint and add the new one with extra statuses
alter table leads drop constraint if exists leads_status_check;
alter table leads add constraint leads_status_check
  check (status in ('new', 'contacted', 'contacted_f2', 'contacted_f3', 'meeting_booked', 'offer_sent', 'won', 'lost'));
