-- Fathom schema
-- Run this in the Supabase SQL editor: https://supabase.com/dashboard/project/_/sql

create table if not exists pulses (
  id              text primary key,
  name            text not null,
  organization    text not null default '',
  status          text not null default 'open',
  facilitated_mode boolean not null default false,
  created_at      timestamptz not null default now(),
  closed_at       timestamptz,
  response_count  integer not null default 0
);

create table if not exists responses (
  id           text primary key,
  pulse_id     text not null references pulses(id),
  submitted_at timestamptz not null default now(),
  mode         text not null default 'distributed',
  capture1     jsonb,
  capture2     jsonb,
  capture3     jsonb
);

create index if not exists responses_pulse_id on responses(pulse_id);

create table if not exists interpretations (
  pulse_id      text primary key references pulses(id),
  last_saved_at timestamptz not null default now(),
  steps         jsonb not null default '{}',
  synthesis     text not null default ''
);
