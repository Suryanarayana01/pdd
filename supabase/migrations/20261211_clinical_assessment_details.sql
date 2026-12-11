-- Backward-compatible migration to persist optional extended clinical & laboratory inputs
-- Preserves all existing assessments rows and owner-isolated RLS policies.
alter table public.assessments
  add column if not exists clinical_details jsonb not null default '{}'::jsonb;
