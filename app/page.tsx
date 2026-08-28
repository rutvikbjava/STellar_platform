export default function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome to HackOps</h1>
        <p className="text-muted-foreground mt-2">
          Hackathon Command Center - Foundation Milestone
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-2">Project Status</h3>
          <p className="text-sm text-muted-foreground">
            Milestone 01/15 - Foundation established
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-2">Technology Stack</h3>
          <p className="text-sm text-muted-foreground">
            Next.js, TypeScript, Tailwind CSS, Supabase
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold mb-2">Next Steps</h3>
          <p className="text-sm text-muted-foreground">
            Authentication and database schema (Milestone 02)
          </p>
        </div>
      </div>
    </div>
  );
}
