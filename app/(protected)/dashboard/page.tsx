import { requireProfile } from "@/lib/auth/session";
import { getUserOrganizations } from "@/lib/auth/authorization";
import { LogoutButton } from "@/components/auth/logout-button";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const organizations = await getUserOrganizations();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back, {profile.full_name || "User"}
          </p>
        </div>
        <LogoutButton />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-2">Profile</h3>
          <p className="text-sm text-muted-foreground">
            {profile.full_name || "No name set"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Member since {new Date(profile.created_at).toLocaleDateString()}
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-2">Organizations</h3>
          <p className="text-2xl font-bold">{organizations.length}</p>
          <p className="text-sm text-muted-foreground">
            {organizations.length === 1 ? "organization" : "organizations"}
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-2">Status</h3>
          <p className="text-sm text-muted-foreground">
            Authentication: Active
          </p>
          <p className="text-sm text-muted-foreground">
            Session: Valid
          </p>
        </div>
      </div>

      {organizations.length > 0 && (
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4">Your Organizations</h2>
          <div className="space-y-3">
            {organizations.map((membership) => (
              <div
                key={membership.id}
                className="flex items-center justify-between p-3 rounded-md border"
              >
                <div>
                  <p className="font-medium">
                    {membership.organization?.name || "Unknown"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Role: {membership.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {organizations.length === 0 && (
        <div className="rounded-lg border bg-card p-12 text-center">
          <h3 className="text-lg font-semibold mb-2">No Organizations Yet</h3>
          <p className="text-muted-foreground mb-4">
            You&apos;re not a member of any organizations yet.
          </p>
          <p className="text-sm text-muted-foreground">
            Organization management will be available in Milestone 03
          </p>
        </div>
      )}
    </div>
  );
}
