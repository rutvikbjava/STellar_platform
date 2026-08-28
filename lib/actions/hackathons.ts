"use server";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/session";
import { isOrganizationAdmin, isOrganizationOwner } from "@/lib/auth/authorization";
import {
  createHackathonSchema,
  updateHackathonSchema,
  statusTransitionSchema,
  isValidStatusTransition,
  type CreateHackathonInput,
  type UpdateHackathonInput,
  type StatusTransitionInput,
} from "@/lib/validations/hackathon";
import { revalidatePath } from "next/cache";
import type { Database } from "@/types/database";

type Hackathon = Database["public"]["Tables"]["hackathons"]["Row"];

export type ActionResult<T = void> = 
  | { success: true; data: T }
  | { success: false; error: string };

/**
 * Create a new hackathon
 */
export async function createHackathon(
  input: CreateHackathonInput
): Promise<ActionResult<Hackathon>> {
  try {
    // Validate input
    const validated = createHackathonSchema.parse(input);

    // Check authentication
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    // Check authorization - must be admin or owner
    const isAdmin = await isOrganizationAdmin(validated.organizationId);
    if (!isAdmin) {
      return { success: false, error: "Not authorized to create hackathons for this organization" };
    }

    // Create hackathon
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("hackathons")
      .insert({
        organization_id: validated.organizationId,
        name: validated.name,
        slug: validated.slug,
        description: validated.description || null,
        short_description: validated.shortDescription || null,
        logo_url: validated.logoUrl || null,
        location_name: validated.locationName || null,
        website_url: validated.websiteUrl || null,
        start_at: validated.startAt || null,
        end_at: validated.endAt || null,
        registration_start_at: validated.registrationStartAt || null,
        registration_end_at: validated.registrationEndAt || null,
        max_participants: validated.maxParticipants || null,
        max_team_size: validated.maxTeamSize || null,
        timezone: validated.timezone || "UTC",
        status: "draft",
      })
      .select()
      .single();

    if (error) {
      console.error("Create hackathon error:", error);
      if (error.code === "23505") {
        return { success: false, error: "A hackathon with this slug already exists in your organization" };
      }
      return { success: false, error: "Failed to create hackathon" };
    }

    revalidatePath("/hackathons");
    return { success: true, data };
  } catch (error) {
    console.error("Create hackathon error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "An unexpected error occurred" };
  }
}

/**
 * Update a hackathon
 */
export async function updateHackathon(
  input: UpdateHackathonInput
): Promise<ActionResult<Hackathon>> {
  try {
    // Validate input
    const validated = updateHackathonSchema.parse(input);

    // Check authentication
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    // Get hackathon to check organization
    const supabase = await createClient();
    const { data: hackathon, error: fetchError } = await supabase
      .from("hackathons")
      .select("organization_id")
      .eq("id", validated.id)
      .single();

    if (fetchError || !hackathon) {
      return { success: false, error: "Hackathon not found" };
    }

    // Check authorization
    const isAdmin = await isOrganizationAdmin(hackathon.organization_id);
    if (!isAdmin) {
      return { success: false, error: "Not authorized to update this hackathon" };
    }

    // Prepare update data
    const updateData: Database["public"]["Tables"]["hackathons"]["Update"] = {};
    
    if (validated.name !== undefined) updateData.name = validated.name;
    if (validated.slug !== undefined) updateData.slug = validated.slug;
    if (validated.description !== undefined) updateData.description = validated.description;
    if (validated.shortDescription !== undefined) updateData.short_description = validated.shortDescription;
    if (validated.logoUrl !== undefined) updateData.logo_url = validated.logoUrl || null;
    if (validated.locationName !== undefined) updateData.location_name = validated.locationName;
    if (validated.websiteUrl !== undefined) updateData.website_url = validated.websiteUrl || null;
    if (validated.startAt !== undefined) updateData.start_at = validated.startAt;
    if (validated.endAt !== undefined) updateData.end_at = validated.endAt;
    if (validated.registrationStartAt !== undefined) updateData.registration_start_at = validated.registrationStartAt;
    if (validated.registrationEndAt !== undefined) updateData.registration_end_at = validated.registrationEndAt;
    if (validated.maxParticipants !== undefined) updateData.max_participants = validated.maxParticipants;
    if (validated.maxTeamSize !== undefined) updateData.max_team_size = validated.maxTeamSize;
    if (validated.timezone !== undefined) updateData.timezone = validated.timezone;

    // Update hackathon
    const { data, error } = await supabase
      .from("hackathons")
      .update(updateData)
      .eq("id", validated.id)
      .select()
      .single();

    if (error) {
      console.error("Update hackathon error:", error);
      if (error.code === "23505") {
        return { success: false, error: "A hackathon with this slug already exists in your organization" };
      }
      return { success: false, error: "Failed to update hackathon" };
    }

    revalidatePath("/hackathons");
    revalidatePath(`/hackathons/${validated.id}`);
    return { success: true, data };
  } catch (error) {
    console.error("Update hackathon error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "An unexpected error occurred" };
  }
}

/**
 * Update hackathon status
 */
export async function updateHackathonStatus(
  input: StatusTransitionInput
): Promise<ActionResult<Hackathon>> {
  try {
    // Validate input
    const validated = statusTransitionSchema.parse(input);

    // Check authentication
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    // Get hackathon
    const supabase = await createClient();
    const { data: hackathon, error: fetchError } = await supabase
      .from("hackathons")
      .select("organization_id, status")
      .eq("id", validated.id)
      .single();

    if (fetchError || !hackathon) {
      return { success: false, error: "Hackathon not found" };
    }

    // Check authorization
    const isAdmin = await isOrganizationAdmin(hackathon.organization_id);
    if (!isAdmin) {
      return { success: false, error: "Not authorized to update this hackathon" };
    }

    // Validate status transition
    if (!isValidStatusTransition(hackathon.status, validated.newStatus)) {
      return {
        success: false,
        error: `Cannot transition from ${hackathon.status} to ${validated.newStatus}`,
      };
    }

    // Update status
    const { data, error } = await supabase
      .from("hackathons")
      .update({ status: validated.newStatus })
      .eq("id", validated.id)
      .select()
      .single();

    if (error) {
      console.error("Update status error:", error);
      return { success: false, error: "Failed to update hackathon status" };
    }

    revalidatePath("/hackathons");
    revalidatePath(`/hackathons/${validated.id}`);
    return { success: true, data };
  } catch (error) {
    console.error("Update status error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "An unexpected error occurred" };
  }
}

/**
 * Delete a hackathon (only allowed for drafts with no dependencies)
 */
export async function deleteHackathon(id: string): Promise<ActionResult> {
  try {
    // Check authentication
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    // Get hackathon
    const supabase = await createClient();
    const { data: hackathon, error: fetchError } = await supabase
      .from("hackathons")
      .select("organization_id, status")
      .eq("id", id)
      .single();

    if (fetchError || !hackathon) {
      return { success: false, error: "Hackathon not found" };
    }

    // Check authorization - must be owner
    const isOwner = await isOrganizationOwner(hackathon.organization_id);
    if (!isOwner) {
      return { success: false, error: "Only organization owners can delete hackathons" };
    }

    // Only allow deletion of drafts
    if (hackathon.status !== "draft") {
      return {
        success: false,
        error: "Only draft hackathons can be deleted. Use archive instead.",
      };
    }

    // Delete hackathon
    const { error } = await supabase.from("hackathons").delete().eq("id", id);

    if (error) {
      console.error("Delete hackathon error:", error);
      return { success: false, error: "Failed to delete hackathon" };
    }

    revalidatePath("/hackathons");
    return { success: true, data: undefined };
  } catch (error) {
    console.error("Delete hackathon error:", error);
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "An unexpected error occurred" };
  }
}

/**
 * Get hackathons for organizations the user is a member of
 */
export async function getHackathons(filters?: {
  status?: string;
  search?: string;
  organizationId?: string;
  sortBy?: "created" | "updated" | "start_date" | "name";
  sortOrder?: "asc" | "desc";
}) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const supabase = await createClient();

    // Build query
    let query = supabase
      .from("hackathons")
      .select(`
        *,
        organization:organizations(id, name, slug)
      `);

    // Apply filters
    if (filters?.status) {
      query = query.eq("status", filters.status);
    }

    if (filters?.organizationId) {
      query = query.eq("organization_id", filters.organizationId);
    }

    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,slug.ilike.%${filters.search}%`);
    }

    // Apply sorting
    const sortBy = filters?.sortBy || "created";
    const sortOrder = filters?.sortOrder || "desc";

    switch (sortBy) {
      case "created":
        query = query.order("created_at", { ascending: sortOrder === "asc" });
        break;
      case "updated":
        query = query.order("updated_at", { ascending: sortOrder === "asc" });
        break;
      case "start_date":
        query = query.order("start_at", { ascending: sortOrder === "asc", nullsFirst: false });
        break;
      case "name":
        query = query.order("name", { ascending: sortOrder === "asc" });
        break;
    }

    const { data, error } = await query;

    if (error) {
      console.error("Get hackathons error:", error);
      return { success: false, error: "Failed to fetch hackathons" };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    console.error("Get hackathons error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

/**
 * Get a single hackathon by ID
 */
export async function getHackathon(id: string) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("hackathons")
      .select(`
        *,
        organization:organizations(id, name, slug, logo_url)
      `)
      .eq("id", id)
      .single();

    if (error) {
      console.error("Get hackathon error:", error);
      return { success: false, error: "Hackathon not found" };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Get hackathon error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
