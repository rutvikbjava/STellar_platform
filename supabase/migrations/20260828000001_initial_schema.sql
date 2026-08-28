-- HackOps Initial Schema Migration
-- Milestone 02: Backend, Authentication & Security Foundation
-- Creates: profiles, organizations, organization_memberships, hackathons
-- Enables RLS and creates security policies

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================
-- Public user profile associated with Supabase Auth
-- One profile per authenticated user

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for performance
CREATE INDEX profiles_created_at_idx ON public.profiles(created_at);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- ORGANIZATIONS TABLE
-- ============================================================================
-- Represents a hackathon organizing entity
-- Multiple hackathons can belong to one organization

CREATE TABLE public.organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]+$')
);

-- Indexes
CREATE INDEX organizations_slug_idx ON public.organizations(slug);
CREATE INDEX organizations_created_at_idx ON public.organizations(created_at);

-- Enable RLS (policies will be added after organization_memberships table exists)
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ORGANIZATION MEMBERSHIPS TABLE
-- ============================================================================
-- Links users to organizations with roles
-- Supports: owner, admin, manager

CREATE TYPE public.organization_role AS ENUM ('owner', 'admin', 'manager');

CREATE TABLE public.organization_memberships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.organization_role NOT NULL DEFAULT 'manager',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

-- Indexes
CREATE INDEX org_memberships_org_idx ON public.organization_memberships(organization_id);
CREATE INDEX org_memberships_user_idx ON public.organization_memberships(user_id);
CREATE INDEX org_memberships_role_idx ON public.organization_memberships(role);

-- Enable RLS
ALTER TABLE public.organization_memberships ENABLE ROW LEVEL SECURITY;

-- RLS Policies for memberships
-- Members can view memberships of their organizations
CREATE POLICY "Members can view organization memberships"
  ON public.organization_memberships
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_memberships AS om
      WHERE om.organization_id = organization_memberships.organization_id
        AND om.user_id = auth.uid()
    )
  );

-- Only owners and admins can manage memberships
CREATE POLICY "Owners and admins can manage memberships"
  ON public.organization_memberships
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_memberships AS om
      WHERE om.organization_id = organization_memberships.organization_id
        AND om.user_id = auth.uid()
        AND om.role IN ('owner', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organization_memberships AS om
      WHERE om.organization_id = organization_memberships.organization_id
        AND om.user_id = auth.uid()
        AND om.role IN ('owner', 'admin')
    )
  );

-- Users cannot promote themselves to owner or admin
CREATE POLICY "Users cannot self-promote to owner or admin"
  ON public.organization_memberships
  FOR UPDATE
  USING (user_id != auth.uid())
  WITH CHECK (user_id != auth.uid());

-- ============================================================================
-- RLS POLICIES FOR ORGANIZATIONS (added after memberships table exists)
-- ============================================================================

-- Organization members can view their organizations
CREATE POLICY "Members can view their organizations"
  ON public.organizations
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = organizations.id
        AND organization_memberships.user_id = auth.uid()
    )
  );

-- Only owners and admins can update organizations
CREATE POLICY "Owners and admins can update organizations"
  ON public.organizations
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = organizations.id
        AND organization_memberships.user_id = auth.uid()
        AND organization_memberships.role IN ('owner', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = organizations.id
        AND organization_memberships.user_id = auth.uid()
        AND organization_memberships.role IN ('owner', 'admin')
    )
  );

-- Only authenticated users can create organizations
-- They will become the owner through a database trigger
CREATE POLICY "Authenticated users can create organizations"
  ON public.organizations
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================================
-- HACKATHONS TABLE
-- ============================================================================
-- Represents a hackathon event managed by an organization

CREATE TYPE public.hackathon_status AS ENUM ('draft', 'published', 'live', 'completed', 'cancelled');

CREATE TABLE public.hackathons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  status public.hackathon_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(organization_id, slug),
  CONSTRAINT valid_date_range CHECK (start_at IS NULL OR end_at IS NULL OR start_at < end_at),
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]+$')
);

-- Indexes
CREATE INDEX hackathons_org_idx ON public.hackathons(organization_id);
CREATE INDEX hackathons_slug_idx ON public.hackathons(organization_id, slug);
CREATE INDEX hackathons_status_idx ON public.hackathons(status);
CREATE INDEX hackathons_start_at_idx ON public.hackathons(start_at);

-- Enable RLS
ALTER TABLE public.hackathons ENABLE ROW LEVEL SECURITY;

-- RLS Policies for hackathons
-- Organization members can view their hackathons
CREATE POLICY "Members can view organization hackathons"
  ON public.hackathons
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = hackathons.organization_id
        AND organization_memberships.user_id = auth.uid()
    )
  );

-- Only owners and admins can create hackathons
CREATE POLICY "Owners and admins can create hackathons"
  ON public.hackathons
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = hackathons.organization_id
        AND organization_memberships.user_id = auth.uid()
        AND organization_memberships.role IN ('owner', 'admin')
    )
  );

-- Only owners and admins can update hackathons
CREATE POLICY "Owners and admins can update hackathons"
  ON public.hackathons
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = hackathons.organization_id
        AND organization_memberships.user_id = auth.uid()
        AND organization_memberships.role IN ('owner', 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = hackathons.organization_id
        AND organization_memberships.user_id = auth.uid()
        AND organization_memberships.role IN ('owner', 'admin')
    )
  );

-- Only owners can delete hackathons
CREATE POLICY "Owners can delete hackathons"
  ON public.hackathons
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_memberships
      WHERE organization_memberships.organization_id = hackathons.organization_id
        AND organization_memberships.user_id = auth.uid()
        AND organization_memberships.role = 'owner'
    )
  );

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Function to automatically create owner membership when organization is created
CREATE OR REPLACE FUNCTION public.handle_new_organization()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert the creator as the owner
  INSERT INTO public.organization_memberships (organization_id, user_id, role)
  VALUES (NEW.id, auth.uid(), 'owner');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_organization_created
  AFTER INSERT ON public.organizations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_organization();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER on_organization_updated
  BEFORE UPDATE ON public.organizations
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER on_membership_updated
  BEFORE UPDATE ON public.organization_memberships
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER on_hackathon_updated
  BEFORE UPDATE ON public.hackathons
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- FUNCTIONS FOR AUTHORIZATION HELPERS
-- ============================================================================

-- Function to check if user is organization member
CREATE OR REPLACE FUNCTION public.is_organization_member(org_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.organization_memberships
    WHERE organization_id = org_id
      AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is organization admin or owner
CREATE OR REPLACE FUNCTION public.is_organization_admin(org_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.organization_memberships
    WHERE organization_id = org_id
      AND user_id = auth.uid()
      AND role IN ('owner', 'admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is organization owner
CREATE OR REPLACE FUNCTION public.is_organization_owner(org_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.organization_memberships
    WHERE organization_id = org_id
      AND user_id = auth.uid()
      AND role = 'owner'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
