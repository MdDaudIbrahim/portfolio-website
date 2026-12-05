-- Minimal one-time migration to persist custom drag-and-drop project order
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS display_order integer;

CREATE INDEX IF NOT EXISTS projects_display_order_idx
  ON public.projects (display_order ASC NULLS LAST, created_at DESC);
