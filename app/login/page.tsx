import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If already authenticated, redirect to dashboard
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-lg bg-primary mb-4">
            <span className="text-primary-foreground font-bold text-2xl">HO</span>
          </div>
          <h1 className="text-2xl font-bold">Welcome to HackOps</h1>
          <p className="text-muted-foreground mt-2">
            Sign in to access your hackathon command center
          </p>
        </div>

        <div className="bg-card border rounded-lg p-6 shadow-sm">
          <LoginForm />
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Hackathon Management Platform
        </p>
      </div>
    </div>
  );
}
