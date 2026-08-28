import { requireAuth } from "@/lib/auth/session";
import { getUserOrganizations } from "@/lib/auth/authorization";
import { getHackathons } from "@/lib/actions/hackathons";
import { HackathonsList } from "@/components/hackathons/hackathons-list";
import { HackathonsFilters } from "@/components/hackathons/hackathons-filters";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function HackathonsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; sort?: string }>;
}) {
  await requireAuth();
  const params = await searchParams;

  const organizations = await getUserOrganizations();
  const result = await getHackathons({
    status: params.status,
    search: params.search,
    sortBy: (params.sort as "created" | "updated" | "start_date" | "name") || "created",
  });

  const hackathons = result.success ? result.data : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hackathons</h1>
          <p className="text-muted-foreground mt-2">
            Manage your organization&apos;s hackathon events
          </p>
        </div>
        <Button asChild>
          <Link href="/hackathons/new">
            <Plus className="mr-2 h-4 w-4" />
            Create Hackathon
          </Link>
        </Button>
      </div>

      <HackathonsFilters />

      {hackathons.length === 0 && !params.search && !params.status ? (
        <div className="rounded-lg border bg-card p-12 text-center">
          <h3 className="text-lg font-semibold mb-2">No Hackathons Yet</h3>
          <p className="text-muted-foreground mb-4">
            Create your first hackathon to get started
          </p>
          <Button asChild>
            <Link href="/hackathons/new">
              <Plus className="mr-2 h-4 w-4" />
              Create Hackathon
            </Link>
          </Button>
        </div>
      ) : hackathons.length === 0 ? (
        <div className="rounded-lg border bg-card p-12 text-center">
          <h3 className="text-lg font-semibold mb-2">No Hackathons Found</h3>
          <p className="text-muted-foreground mb-4">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <HackathonsList hackathons={hackathons} organizations={organizations} />
      )}
    </div>
  );
}
