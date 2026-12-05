-- Placify - Cross-device user progress persistence (Skill Gap, Roadmap, Job Tracker, War Room History)
CREATE TABLE IF NOT EXISTS public.user_progress (
  user_email TEXT PRIMARY KEY,
  roadmap_statuses JSONB NOT NULL DEFAULT '{}'::jsonb,
  skill_gap_levels JSONB NOT NULL DEFAULT '{}'::jsonb,
  tracked_applications JSONB NOT NULL DEFAULT '[]'::jsonb,
  war_room_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
