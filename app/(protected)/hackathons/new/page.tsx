import { requireAuth } from "@/lib/auth/session";
import { getUserOrganizations } from "@/lib/auth/authorization";
import { CreateHackathonForm } from "@/components/hackathons/create-hackathon-form";
import { redirect } from "next/navigation";

export default async function NewHackathonPage() {
  await requireAuth();
  const organizations = await getUserOrganizations();

  // Filter to only include organizations where user is admin or owner
  const adminOrgs = organizations.filter((org) => 
    org.role === "owner" || org.role === "admin"
  );

  if (adminOrgs.length === 0) {
    redirect("/hackathons");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Create Hackathon</h1>
        <p className="text-muted-foreground mt-2">
          Set up a new hackathon event for your organization
        </p>
      </div>

      <CreateHackathonForm organizations={adminOrgs} />
    </div>
  );
}
