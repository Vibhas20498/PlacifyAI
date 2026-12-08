-- PlacifyAI - College & Domain Competitions Persistence Schema
CREATE TABLE IF NOT EXISTS public.competition_entries (
  user_email TEXT PRIMARY KEY,
  registrations JSONB NOT NULL DEFAULT '{}'::jsonb,
  attempts JSONB NOT NULL DEFAULT '[]'::jsonb,
  custom_competitions JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.competition_entries ENABLE ROW LEVEL SECURITY;
