-- HackOps Schema Enhancement - Milestone 03
-- Add additional fields to hackathons table for better management

-- Add new columns to hackathons table
ALTER TABLE public.hackathons
ADD COLUMN short_description TEXT,
ADD COLUMN location_name TEXT,
ADD COLUMN website_url TEXT,
ADD COLUMN registration_start_at TIMESTAMPTZ,
ADD COLUMN registration_end_at TIMESTAMPTZ,
ADD COLUMN max_participants INTEGER,
ADD COLUMN max_team_size INTEGER CHECK (max_team_size >= 1),
ADD COLUMN timezone TEXT DEFAULT 'UTC';

-- Add check constraint for participant limit
ALTER TABLE public.hackathons
ADD CONSTRAINT valid_participant_limit CHECK (max_participants IS NULL OR max_participants >= 1);

-- Add check constraint for registration dates
ALTER TABLE public.hackathons
ADD CONSTRAINT valid_registration_dates CHECK (
  registration_start_at IS NULL OR 
  registration_end_at IS NULL OR 
  registration_start_at < registration_end_at
);

-- Add check constraint that registration ends before hackathon starts
ALTER TABLE public.hackathons
ADD CONSTRAINT registration_before_start CHECK (
  registration_end_at IS NULL OR 
  start_at IS NULL OR 
  registration_end_at <= start_at
);

-- Add index for registration dates
CREATE INDEX hackathons_registration_start_idx ON public.hackathons(registration_start_at);
CREATE INDEX hackathons_registration_end_idx ON public.hackathons(registration_end_at);

-- Add archived status to hackathon_status enum
ALTER TYPE public.hackathon_status ADD VALUE IF NOT EXISTS 'archived';
