import { requireAuth, requireProfile } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Require authentication - will redirect to login if not authenticated
  await requireAuth();
  // Ensure profile exists
  await requireProfile();

  return <AppShell>{children}</AppShell>;
}
