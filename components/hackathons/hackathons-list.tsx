import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Users } from "lucide-react";
import { format } from "date-fns";
import type { HackathonStatus } from "@/types/database";

interface Hackathon {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  start_at: string | null;
  end_at: string | null;
  status: HackathonStatus;
  location_name: string | null;
  max_participants: number | null;
  organization: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

interface Organization {
  id: string;
  role: string;
  organization: {
    id: string;
    name: string;
  } | null;
}

interface HackathonsListProps {
  hackathons: Hackathon[];
  organizations: Organization[];
}

function getStatusVariant(status: HackathonStatus): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "live":
      return "default";
    case "published":
      return "secondary";
    case "draft":
      return "outline";
    case "cancelled":
      return "destructive";
    default:
      return "secondary";
  }
}

function getStatusLabel(status: HackathonStatus): string {
  switch (status) {
    case "draft":
      return "Draft";
    case "published":
      return "Published";
    case "live":
      return "Live";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "archived":
      return "Archived";
    default:
      return status;
  }
}

export function HackathonsList({ hackathons, organizations }: HackathonsListProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {hackathons.map((hackathon) => (
        <Link key={hackathon.id} href={`/hackathons/${hackathon.id}`}>
          <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="truncate">{hackathon.name}</CardTitle>
                  <CardDescription className="mt-1">
                    {hackathon.organization?.name || "Unknown Organization"}
                  </CardDescription>
                </div>
                <Badge variant={getStatusVariant(hackathon.status)}>
                  {getStatusLabel(hackathon.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {hackathon.short_description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {hackathon.short_description}
                </p>
              )}

              <div className="space-y-2 text-sm">
                {hackathon.start_at && hackathon.end_at && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">
                      {format(new Date(hackathon.start_at), "MMM d, yyyy")} -{" "}
                      {format(new Date(hackathon.end_at), "MMM d, yyyy")}
                    </span>
                  </div>
                )}

                {hackathon.location_name && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{hackathon.location_name}</span>
                  </div>
                )}

                {hackathon.max_participants && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4 flex-shrink-0" />
                    <span>Max {hackathon.max_participants} participants</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
