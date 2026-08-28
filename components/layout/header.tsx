import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">HO</span>
            </div>
            <span className="font-semibold text-lg">HackOps</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <span className="text-muted-foreground">Navigation placeholder</span>
          </nav>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
