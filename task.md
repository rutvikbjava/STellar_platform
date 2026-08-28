# HackOps — Prompt 01/15: Foundation

We are building a production-quality web application called **HackOps** — a Hackathon Management and Operations Platform.

This is **Milestone 01 of 15**.

The project already has a Git repository and an existing Supabase project. Your job is to work inside the existing project and establish a clean, scalable technical foundation.

Do NOT implement the actual HackOps business modules yet.

---

# 1. IMPORTANT: EXISTING PROJECT

I have already:

* Created the Git repository
* Created the local project directory
* Connected the local project to the Git repository
* Created a Supabase project for this application

Therefore:

### DO NOT:

* Create another Git repository
* Initialize another Git repository
* Create another Supabase project
* Replace the existing repository
* Create a fake/local database
* Create a second backend
* Ask me to create another Supabase project

Inspect the existing project first and work with what is already there.

If the project is already a Next.js application, preserve the existing setup and improve it where necessary.

If the project is empty or incomplete, initialize the required Next.js application in the existing repository rather than creating another repository.

---

# 2. PRODUCT CONTEXT

HackOps will eventually allow organizers to manage an entire hackathon from one platform.

The final product will include:

* Hackathon management
* Organizations
* Participants
* Teams
* Team members
* Hackathon phases
* Rounds
* Venues
* Halls
* Tables and seats
* Visual seating arrangement
* Automatic seating
* Team/participant seat assignment
* QR attendance
* Sign-in/sign-out
* Live attendance
* Hall occupancy
* Judges
* Evaluation rubrics
* Team scoring
* Leaderboards
* Announcements
* Notifications
* Participant dashboard
* Judge dashboard
* Live event/projector display
* Analytics
* Reports
* CSV/PDF export

The application should eventually function as a:

> **Hackathon Command Center**

The organizer should be able to quickly understand:

> What is happening now?
> Who is present?
> Where is each team?
> What phase is currently running?
> What happens next?
> Are there any operational issues?

However, these business features belong to later milestones.

---

# 3. TECHNOLOGY STACK

Use:

### Frontend

* Next.js
* App Router
* TypeScript
* Tailwind CSS
* shadcn/ui

### Backend

* Supabase
* PostgreSQL
* Supabase Auth
* Row Level Security

### Deployment

* Vercel

Use modern stable versions that are compatible with the existing project.

Before changing package versions, inspect the current package.json and existing configuration.

Do not blindly upgrade everything.

---

# 4. FIRST ACTION — INSPECT THE PROJECT

Before making any changes, inspect:

* package.json
* existing Next.js structure
* tsconfig.json
* Tailwind configuration
* components.json if shadcn/ui is already configured
* existing app directory
* existing components
* existing lib directory
* existing environment files
* Git status
* existing Supabase-related code/configuration

Understand what already exists before deciding what to create.

Do not destroy or unnecessarily replace working code.

---

# 5. GIT SAFETY

Because this project is already under Git:

Before making substantial changes:

* Check Git status.
* Do not delete or overwrite unrelated work.
* Preserve existing commits and project history.
* Do not force-push.
* Do not modify Git remote configuration.
* Do not commit secrets.

At the end of this milestone, if Git operations are available in your environment:

Create a meaningful commit for this milestone.

Suggested commit message:

```text
feat: establish HackOps project foundation
```

If you cannot or should not create the commit yourself, tell me that the project is ready for me to commit manually.

Do not push to the remote repository unless I explicitly ask you to.

---

# 6. PROJECT ARCHITECTURE

Establish a clean and scalable architecture.

A reasonable starting structure is:

```text
app/
components/
  ui/
  layout/
lib/
  supabase/
  utils/
  validations/
types/
hooks/
public/
```

You may improve this structure if the existing project or a better Next.js architecture justifies it.

Do not create dozens of empty directories for future features.

The architecture should make it easy to add future modules such as:

```text
hackathons
participants
teams
phases
rounds
venues
halls
seating
attendance
judges
evaluations
announcements
analytics
```

Keep feature-specific logic organized and maintainable.

---

# 7. ARCHITECTURE PRINCIPLES

Follow these principles throughout the project.

## Server-first

Use Next.js Server Components by default.

Use Client Components only when required for:

* browser APIs
* stateful interaction
* drag/drop
* real-time UI
* forms requiring client interaction
* other genuinely interactive functionality

Do not mark entire pages as `"use client"` unnecessarily.

## Separation of concerns

Keep these reasonably separate:

* UI
* data access
* business logic
* validation
* authentication
* utilities

Do not put all logic into page components.

## Type safety

Use strict TypeScript.

Avoid:

```text
any
```

unless technically unavoidable.

Do not silence TypeScript errors just to make the build pass.

## Maintainability

Future AI development sessions must be able to understand the codebase easily.

Use:

* clear naming
* predictable file organization
* small reusable components where useful
* minimal duplication

Avoid premature abstractions and over-engineering.

---

# 8. SUPABASE FOUNDATION

I already have a real Supabase project.

Prepare the application to connect to that project.

Create an appropriate structure for:

### Browser Supabase client

For browser-side Supabase operations when needed.

### Server Supabase client

For Server Components, Server Actions, route handlers, and other server-side operations where appropriate.

### Middleware

Prepare the application for Supabase session/auth handling.

However:

## DO NOT IMPLEMENT YET:

* Login
* Registration
* Password reset
* Roles
* Permissions
* Profiles
* Database schema
* Database migrations
* RLS policies
* Hackathon tables
* Participant tables
* Team tables

Those will be handled in **Prompt 02/15**.

The goal of this milestone is only to prepare the Supabase integration architecture.

---

# 9. SUPABASE ENVIRONMENT VARIABLES

Prepare the application for the Supabase project using environment variables.

Use the appropriate variables for the current Supabase JavaScript architecture.

At minimum, support:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

If the current Supabase SDK/version recommends a different public key naming convention, use the correct convention and explain it.

Never hardcode:

* Supabase URL
* API keys
* secrets
* service-role keys

Never expose a Supabase service-role key to the browser.

Create/update:

```text
.env.example
```

with placeholder values only.

Do NOT commit:

```text
.env.local
```

or any file containing real secrets.

---

# 10. SUPABASE KEY SECURITY

Important:

The Supabase service-role key must NEVER be placed in client-side code.

Do not add a service-role key to public environment variables.

For this milestone, we do not need a service-role key at all.

Use the normal public Supabase client configuration.

---

# 11. UI FOUNDATION

Configure or verify:

* Tailwind CSS
* shadcn/ui
* responsive design
* accessible components
* consistent typography
* spacing system
* reusable UI primitives

The design direction should be a modern professional SaaS application.

HackOps should eventually feel:

* clean
* modern
* operational
* trustworthy
* information-dense
* easy to scan
* suitable for long admin sessions

Avoid:

* excessive gradients
* unnecessary animations
* excessive glassmorphism
* decorative UI that reduces usability

Prioritize clarity and information hierarchy.

---

# 12. BASIC APPLICATION SHELL

Create a basic application shell only.

It should establish:

* Application branding/name
* Header
* Navigation placeholder
* Main content area
* Responsive layout

A simple placeholder page is enough to verify the shell.

Do NOT build the complete dashboard.

Do NOT build:

* Hackathon pages
* Participants
* Teams
* Phases
* Venues
* Seating
* Attendance
* Judges
* Analytics

Those belong to later prompts.

---

# 13. DESIGN SYSTEM FOUNDATION

Configure sensible foundations for:

* Typography
* Buttons
* Inputs
* Cards
* Tables
* Badges
* Dialogs
* Alerts
* Dropdowns
* Navigation
* Form controls

Use shadcn/ui components where appropriate.

Do not create a giant custom design system.

Keep the system flexible because we will refine the UI while building each major module.

---

# 14. THEME

Prepare the project for light/dark mode.

If the existing project already supports a theme system, preserve it.

If not, implement a clean theme foundation using the established shadcn/Tailwind approach.

A theme toggle may be included in the basic shell if it can be implemented cleanly.

---

# 15. LOADING / ERROR / EMPTY STATE FOUNDATION

Establish reusable patterns for:

* Loading
* Error
* Empty state
* Not found

Do not create complex business-specific states yet.

The goal is to establish patterns that future modules can reuse.

---

# 16. VALIDATION FOUNDATION

Prepare:

```text
lib/validations/
```

for shared validation schemas.

If Zod is appropriate and not already installed, add it.

Do not create business-specific validation schemas yet.

Future milestones will use this for:

* Hackathons
* Participants
* Teams
* Phases
* Venues
* Seating
* Attendance
* Evaluations

---

# 17. UTILITIES

Prepare a clean utility structure for reusable functions.

For example:

```text
lib/utils/
```

Only create utilities that are actually needed.

Do not create placeholder utility files just for future use.

---

# 18. VERCEL COMPATIBILITY

The project will eventually be deployed on Vercel.

Make architectural decisions compatible with Vercel.

Do not rely on:

* local filesystem persistence
* long-running background processes
* in-memory persistent application state
* local-only databases
* machine-specific configuration

Persistent application data will eventually live in Supabase.

Do not configure deployment yet.

Deployment belongs to Prompt 15/15.

---

# 19. RESPONSIVENESS

The application must be designed responsively from the beginning.

At minimum, account for:

* Desktop
* Tablet
* Mobile

The admin interface will primarily be desktop/tablet oriented, but it should not break on smaller screens.

Do not create a completely separate mobile application.

---

# 20. ACCESSIBILITY FOUNDATION

Use accessible HTML and shadcn/ui accessibility patterns.

Pay attention to:

* keyboard navigation
* focus states
* labels
* button semantics
* form accessibility
* sufficient contrast
* meaningful headings

Do not attempt a full accessibility audit yet.

---

# 21. DO NOT IMPLEMENT FUTURE FEATURES

This is a strict boundary for Prompt 01.

Do NOT implement:

* Authentication UI
* Login
* Registration
* Password reset
* User roles
* Permissions
* Organizations
* Hackathon CRUD
* Participants
* CSV import
* Teams
* Team members
* Phases
* Rounds
* Timers
* Venues
* Halls
* Seats
* Seating designer
* Automatic seating
* Attendance
* QR scanning
* Judges
* Evaluation
* Leaderboards
* Announcements
* Notifications
* Participant dashboard
* Judge dashboard
* Live display
* Analytics
* Reports
* PDF/CSV exports

These are intentionally deferred to later milestones.

---

# 22. QUALITY RULES

Before modifying anything:

1. Inspect the existing project.
2. Understand the current architecture.
3. Preserve useful existing code.
4. Avoid unnecessary rewrites.
5. Avoid unnecessary dependencies.
6. Do not introduce mock backend systems.
7. Do not create fake production data.
8. Do not hardcode secrets.
9. Do not modify unrelated files.
10. Do not implement future business features.

---

# 23. VERIFICATION

After implementation, verify the project.

Run the appropriate commands based on the existing project.

At minimum, verify:

```text
npm run lint
npm run build
```

If these scripts do not exist, inspect package.json and use the appropriate available commands.

Also verify:

* Development server starts
* Application shell renders
* TypeScript has no errors
* Tailwind works
* shadcn/ui works
* Supabase client imports correctly
* Environment variables are correctly referenced
* No secrets are exposed
* No obvious browser console errors exist

Fix errors introduced by your changes.

Do not hide errors using `any`, `eslint-disable`, or similar workarounds unless genuinely justified.

---

# 24. FINAL REPORT

After completing this milestone, give me a concise report containing:

## Project inspection

What existed before you started?

## Files changed

List important files created or modified.

## Architecture

Briefly explain the resulting architecture.

## Dependencies

List dependencies added or changed and why.

## Supabase

Explain what Supabase integration was prepared.

Clearly state that authentication/database/RLS business implementation has NOT yet been completed.

## UI

Explain what foundation/shell was created.

## Verification

Report:

* Lint: PASS/FAIL
* Build: PASS/FAIL
* Dev server: PASS/FAIL
* Any remaining warnings/errors

## Git

Tell me:

* Current Git status
* Whether you created the milestone commit
* The commit hash if one was created

Do NOT push to the remote repository.

## Manual setup

Tell me exactly what I need to do manually, if anything.

---

# SUCCESS CRITERIA

Prompt 01/15 is complete only when:

* [ ] Existing Git repository is preserved
* [ ] Existing Supabase project is used
* [ ] Next.js foundation is working
* [ ] TypeScript is configured correctly
* [ ] Tailwind is configured
* [ ] shadcn/ui is configured
* [ ] Project architecture is clean
* [ ] Supabase client foundation is prepared
* [ ] Environment variable structure exists
* [ ] Secrets are not hardcoded
* [ ] Basic application shell works
* [ ] Responsive foundation exists
* [ ] Accessibility foundation exists
* [ ] Vercel-compatible architecture is maintained
* [ ] No future business modules were prematurely implemented
* [ ] Lint passes
* [ ] Build passes
* [ ] Development server works
* [ ] Git changes are cleanly identifiable as Milestone 01

This is **Prompt 01 of 15**.

Do not automatically continue to Prompt 02.

Stop after this milestone and provide the requested report.
