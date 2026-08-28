import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "./session";
import { redirect } from "next/navigation";
import type { OrganizationRole } from "@/types/database";

/**
 * Check if the current user is a member of an organization
 */
export async function isOrganizationMember(
  organizationId: string
): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  const supabase = await createClient();
  const { data } = await supabase
    .from("organization_memberships")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .maybeSingle();

  return !!data;
}

/**
 * Get the user's role in an organization
 */
export async function getOrganizationRole(
  organizationId: string
): Promise<OrganizationRole | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("organization_memberships")
    .select("role")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!data) return null;
  return (data as { role: OrganizationRole }).role;
}

/**
 * Check if the current user is an admin or owner of an organization
 */
export async function isOrganizationAdmin(
  organizationId: string
): Promise<boolean> {
  const role = await getOrganizationRole(organizationId);
  return role === "owner" || role === "admin";
}

/**
 * Check if the current user is the owner of an organization
 */
export async function isOrganizationOwner(
  organizationId: string
): Promise<boolean> {
  const role = await getOrganizationRole(organizationId);
  return role === "owner";
}

/**
 * Require the current user to be a member of an organization
 * Redirects to dashboard if not authorized
 */
export async function requireOrganizationMember(organizationId: string) {
  const isMember = await isOrganizationMember(organizationId);
  if (!isMember) {
    redirect("/dashboard");
  }
}

/**
 * Require the current user to be an admin or owner of an organization
 * Redirects to dashboard if not authorized
 */
export async function requireOrganizationAdmin(organizationId: string) {
  const isAdmin = await isOrganizationAdmin(organizationId);
  if (!isAdmin) {
    redirect("/dashboard");
  }
}

/**
 * Require the current user to be the owner of an organization
 * Redirects to dashboard if not authorized
 */
export async function requireOrganizationOwner(organizationId: string) {
  const isOwner = await isOrganizationOwner(organizationId);
  if (!isOwner) {
    redirect("/dashboard");
  }
}

/**
 * Get all organizations the current user is a member of
 */
export async function getUserOrganizations() {
  const user = await getCurrentUser();
  if (!user) return [];

  const supabase = await createClient();
  const { data } = await supabase
    .from("organization_memberships")
    .select(`
      id,
      role,
      organization:organizations(*)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (data || []) as Array<{
    id: string;
    role: string;
    organization: {
      id: string;
      name: string;
      slug: string;
      logo_url: string | null;
      created_at: string;
      updated_at: string;
    } | null;
  }>;
}
