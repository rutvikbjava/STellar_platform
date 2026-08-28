// Database types for HackOps
// Generated from Supabase schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type OrganizationRole = 'owner' | 'admin' | 'manager'
export type HackathonStatus = 'draft' | 'published' | 'live' | 'completed' | 'cancelled' | 'archived'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      organizations: {
        Row: {
          id: string
          name: string
          slug: string
          logo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      organization_memberships: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          role: OrganizationRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          role?: OrganizationRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          role?: OrganizationRole
          created_at?: string
          updated_at?: string
        }
      }
      hackathons: {
        Row: {
          id: string
          organization_id: string
          name: string
          slug: string
          description: string | null
          short_description: string | null
          logo_url: string | null
          location_name: string | null
          website_url: string | null
          start_at: string | null
          end_at: string | null
          registration_start_at: string | null
          registration_end_at: string | null
          max_participants: number | null
          max_team_size: number | null
          timezone: string | null
          status: HackathonStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          slug: string
          description?: string | null
          short_description?: string | null
          logo_url?: string | null
          location_name?: string | null
          website_url?: string | null
          start_at?: string | null
          end_at?: string | null
          registration_start_at?: string | null
          registration_end_at?: string | null
          max_participants?: number | null
          max_team_size?: number | null
          timezone?: string | null
          status?: HackathonStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          slug?: string
          description?: string | null
          short_description?: string | null
          logo_url?: string | null
          location_name?: string | null
          website_url?: string | null
          start_at?: string | null
          end_at?: string | null
          registration_start_at?: string | null
          registration_end_at?: string | null
          max_participants?: number | null
          max_team_size?: number | null
          timezone?: string | null
          status?: HackathonStatus
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_organization_member: {
        Args: { org_id: string }
        Returns: boolean
      }
      is_organization_admin: {
        Args: { org_id: string }
        Returns: boolean
      }
      is_organization_owner: {
        Args: { org_id: string }
        Returns: boolean
      }
    }
    Enums: {
      organization_role: OrganizationRole
      hackathon_status: HackathonStatus
    }
  }
}
