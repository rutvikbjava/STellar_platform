# HackOps — Prompt 02/15: Backend, Authentication & Security

We are continuing development of **HackOps**, a Hackathon Management and Operations Platform.

This is **Milestone 02 of 15**.

Milestone 01 established the project foundation, Next.js architecture, UI foundation, and Supabase client foundation.

Now we need to establish the **backend data architecture, authentication, user profiles, roles, permissions, and Supabase Row Level Security**.

This milestone is extremely important because all future HackOps modules will depend on this architecture.

Do not rush this implementation.

---

# 1. EXISTING PROJECT

The project already has:

* Git repository
* Existing Supabase project
* Next.js application
* TypeScript
* Tailwind CSS
* shadcn/ui
* Supabase client foundation

Inspect the existing implementation before making changes.

Do not recreate the project.

Do not create another Supabase project.

Do not replace existing architecture unnecessarily.

Preserve working code from Milestone 01.

---

# 2. PRODUCT ARCHITECTURE

HackOps is intended to eventually support multiple organizations and multiple hackathons.

The conceptual hierarchy should be:

```text
Organization
    │
    └── Hackathons
           │
           ├── Participants
           │
           ├── Teams
           │
           ├── Phases
           │
           ├── Venues
           │
           ├── Attendance
           │
           ├── Judges
           │
           └── Evaluations
```

A user may belong to one or more organizations in the future.

An organization may manage multiple hackathons.

A hackathon belongs to an organization.

Future records should be associated with the appropriate hackathon and/or organization so that data isolation can be enforced.

Do not build the complete organization-management UI yet.

This milestone establishes the backend foundation.

---

# 3. DATABASE DESIGN PRINCIPLES

Use PostgreSQL through Supabase.

The schema must be:

* relational
* normalized where appropriate
* strongly constrained
* extensible
* secure
* understandable
* suitable for real production usage

Avoid storing multiple independent entities inside JSON when relational tables are more appropriate.

Use:

* UUID primary keys where appropriate
* foreign keys
* unique constraints
* check constraints where useful
* timestamps
* appropriate indexes
* sensible cascade/restrict behavior

Do not create unnecessary tables simply because they might be useful someday.

---

# 4. INITIAL DATABASE SCHEMA

Create the foundational tables required for the application architecture.

At minimum, establish the following concepts.

## Profiles

A public/application-level user profile associated with Supabase Auth.

Suggested fields:

```text
id
full_name
avatar_url
created_at
updated_at
```

The profile ID should correspond to the authenticated Supabase user ID.

Do not duplicate authentication credentials in this table.

Passwords must remain managed by Supabase Auth.

---

# 5. Organizations

Create an organization concept.

Suggested fields:

```text
id
name
slug
logo_url
created_at
updated_at
```

Requirements:

* Slug should be unique.
* Organization should have an owner or appropriate ownership relationship.
* Do not store owner information redundantly if a membership relationship is more appropriate.

---

# 6. Organization Memberships

Create a membership table connecting users to organizations.

It should support roles such as:

```text
owner
admin
manager
```

Keep the role structure extensible because later we will introduce more specialized roles.

For example, future roles may include:

```text
venue_manager
attendance_manager
judge
mentor
participant
```

Do not overcomplicate the role system yet.

Use an organization membership relationship rather than putting organization IDs directly on the user profile.

---

# 7. Hackathons

Create the foundational Hackathon table.

Suggested concepts:

```text
id
organization_id
name
slug
description
logo_url
start_at
end_at
status
created_at
updated_at
```

Possible statuses:

```text
draft
published
live
completed
cancelled
```

Use a database constraint or appropriate type so invalid statuses cannot easily be inserted.

A hackathon must belong to an organization.

Do not build the Hackathon UI yet.

That belongs to Prompt 03/15.

---

# 8. Future Extensibility

The database must support future relationships with:

```text
participants
teams
team_members
phases
rounds
venues
halls
tables
seats
seat_assignments
attendance
judges
evaluations
announcements
notifications
```

Do NOT necessarily create all of those tables in this milestone unless they are required for the authentication/security foundation.

Prompt 03 onward will introduce business-specific tables.

The purpose here is to establish a stable foundation.

---

# 9. USER ROLES AND AUTHORIZATION

Use Supabase Auth for authentication.

Do not create a custom password authentication system.

The authorization model should be based on application-level profile and membership data.

At minimum, support:

```text
owner
admin
manager
```

Design the architecture so future roles can be added without rewriting authentication.

Important distinction:

### Authentication

"Who is this user?"

Handled by Supabase Auth.

### Authorization

"What is this user allowed to do?"

Handled by application roles/memberships and RLS policies.

Do not confuse these two concepts.

---

# 10. AUTHENTICATION FLOWS

Implement the initial authentication experience.

Create:

### Login

Allow users to sign in using an appropriate Supabase-supported method.

At minimum:

* Email
* Password

If the project already has a preferred authentication configuration, preserve it.

### Logout

Users must be able to securely sign out.

### Session persistence

Authenticated sessions must persist correctly across navigation and page refreshes.

### Protected routes

Create an appropriate mechanism so authenticated application pages require a valid session.

Unauthenticated users should be redirected to the login page where appropriate.

---

# 11. AUTHENTICATED USER PROFILE

After authentication:

* Ensure the user has an application profile.
* Retrieve the profile correctly.
* Make the authenticated user available to server-side application logic.
* Do not trust user-supplied user IDs for authorization decisions.

Where possible, derive the current user from the authenticated Supabase session.

---

# 12. FIRST ADMIN / OWNER SETUP

We need a safe way to create the first application owner.

Do NOT create a public "make me admin" mechanism.

Do NOT allow a client-side user to choose their own role.

Use a safe development/bootstrap strategy appropriate for Supabase.

If a manual SQL/bootstrap step is required to establish the first owner, document it clearly.

Never use a client-side hidden field such as:

```text
role = "admin"
```

as an authorization mechanism.

---

# 13. SUPABASE RLS

Enable Row Level Security for all application tables created in this milestone.

RLS is mandatory.

Do not rely only on frontend route protection.

The database itself must enforce authorization.

---

# 14. RLS DESIGN

Policies should be based on the authenticated Supabase user:

```text
auth.uid()
```

Users must not be able to access another organization's private data simply by changing an ID in a request.

For organization-scoped data:

* Organization members may access appropriate organization data.
* Organization owners/admins may manage appropriate organization data.
* Users outside the organization must not access it.

For profiles:

* A user may read/update their own profile.
* A user must not arbitrarily modify another user's profile.

For memberships:

* Users must not be able to promote themselves to owner/admin.
* Membership changes should be restricted to authorized organization administrators/owners.

For hackathons:

* Access must respect organization membership.
* Users outside the organization must not read private hackathon data.

Design policies carefully.

Do not create overly permissive policies such as:

```text
authenticated users can do everything
```

---

# 15. RLS SECURITY REVIEW

After creating policies, reason through these attack scenarios:

### Scenario 1

User A belongs to Organization A.

Can User A access Organization B's records?

Expected:

```text
NO
```

### Scenario 2

User A modifies an organization ID in a request.

Can they access another organization's data?

Expected:

```text
NO
```

### Scenario 3

Normal organization member attempts to make themselves an admin.

Expected:

```text
NO
```

### Scenario 4

User attempts to update another user's profile.

Expected:

```text
NO
```

### Scenario 5

Unauthenticated user attempts to access protected organization data.

Expected:

```text
NO
```

Test or reason through each case.

---

# 16. DATABASE MIGRATIONS

Do not make schema changes only through undocumented dashboard clicks.

Create reproducible SQL migration files in the repository using the project's Supabase migration structure.

The database should be reproducible from the repository.

For example:

```text
supabase/
  migrations/
```

Use timestamped migration filenames following Supabase conventions.

Document what each migration does.

Do not commit secrets.

---

# 17. DATABASE TYPES

If practical with the current Supabase setup, generate or establish a TypeScript database type structure so application code can eventually use strongly typed Supabase queries.

Do not manually duplicate the entire schema in multiple unrelated type files.

Prefer a single source of truth or a clearly documented generation process.

---

# 18. AUTH UI

Create a clean initial authentication UI using the existing HackOps design system.

At minimum:

### Login page

Include:

* Email
* Password
* Sign in button
* Loading state
* Error state
* Link/place for future password recovery if not implementing recovery yet

Do not build registration unless required by the chosen onboarding architecture.

For an organizer platform, account creation may later be handled through invitations/admin onboarding.

Do not expose an unrestricted public admin registration flow.

---

# 19. AUTHENTICATION ERROR HANDLING

Handle common cases gracefully:

* Invalid credentials
* Missing fields
* Expired session
* Network failure
* Supabase errors
* Unauthorized access

Do not expose sensitive backend details to users.

Display useful user-friendly messages.

Log useful diagnostic information only where appropriate.

---

# 20. ROUTE STRUCTURE

Establish a clean route structure.

A reasonable pattern may be:

```text
/login

/(protected)
    /dashboard
```

You may choose a better structure based on the existing project.

The important requirement is:

* Public authentication routes remain accessible.
* Protected application routes require authentication.
* Future modules can live under the protected application area.

Do not build the complete dashboard yet.

---

# 21. AUTHORIZATION HELPERS

Create reusable server-side authorization helpers where appropriate.

For example, future code should be able to express concepts like:

```text
requireAuthenticatedUser()
requireOrganizationMember()
requireOrganizationAdmin()
requireHackathonAccess()
```

Do not create dozens of speculative helpers.

Create only foundational helpers that are actually useful now.

Never rely solely on UI hiding to enforce permissions.

---

# 22. SECURITY REQUIREMENTS

Do not:

* expose service-role keys
* put service-role keys in client code
* trust client-provided role values
* trust client-provided organization ownership
* trust client-provided user IDs for authorization
* disable RLS for convenience
* use unrestricted database policies
* store passwords in application tables
* create fake authentication

Supabase Auth should handle credentials.

PostgreSQL/RLS should enforce data access.

Server-side logic should enforce sensitive operations.

---

# 23. AUDITABILITY FOUNDATION

If appropriate for the architecture, prepare the foundation for future audit logging.

Hackathon operations will eventually include sensitive actions such as:

* changing seats
* modifying attendance
* changing phases
* changing scores
* changing permissions

Do not build the complete audit system yet.

But avoid architecture decisions that would make future auditing difficult.

---

# 24. DO NOT IMPLEMENT YET

Do NOT implement the following business modules in this milestone:

* Hackathon management UI
* Participant management
* Team management
* Phase management
* Round management
* Venue management
* Hall management
* Seating
* Attendance
* QR scanning
* Judges
* Evaluations
* Leaderboards
* Announcements
* Notifications
* Analytics
* Reports
* Public live display

Those belong to later milestones.

---

# 25. TESTING

Test the authentication flow.

At minimum verify:

### Authentication

* Login works.
* Logout works.
* Session survives refresh.
* Unauthenticated users cannot access protected pages.

### Database

Verify:

* Profile relationship works.
* Organization relationship works.
* Membership relationship works.
* Hackathon relationship works.

### RLS

Verify that:

* users cannot access another organization's private records
* users cannot modify their own role to admin/owner
* users cannot modify another user's profile
* organization members can access allowed organization data
* unauthorized users are denied

If possible, use Supabase SQL/editor/testing tools or automated tests appropriate to the project.

---

# 26. MIGRATION SAFETY

Before applying destructive database changes:

* inspect existing Supabase schema
* do not drop unrelated tables
* do not overwrite existing production data
* do not reset the Supabase project

If the Supabase project is currently empty, establish the initial migrations cleanly.

If something already exists, preserve it unless it is clearly part of the new application and safe to modify.

---

# 27. VERIFICATION

Run:

```text id="5c7p3v"
npm run lint
npm run build
```

Also verify:

* login page renders
* authentication works
* protected route works
* logout works
* Supabase connection works
* migrations are valid
* TypeScript has no errors
* no secrets are exposed
* no obvious browser console errors exist

Fix issues introduced by your implementation.

Do not suppress errors just to get a passing build.

---

# 28. GIT

At the end of this milestone:

Check Git status.

Create a meaningful commit if Git operations are available.

Suggested commit:

```text id="6k8s3r"
feat: add supabase auth database and security foundation
```

Do NOT push to the remote repository unless explicitly instructed.

If you cannot commit, report that the changes are ready for me to commit.

---

# 29. FINAL REPORT

After implementation, report:

## Database

List the tables created.

For each table briefly explain:

* purpose
* important relationships
* important constraints

## Authentication

Explain:

* login
* logout
* session handling
* protected routes

## Authorization

Explain the role/membership model.

## RLS

Summarize the important policies.

Mention any limitations or policies that require future refinement.

## Migrations

List migration files created.

## Files

List important application files created/modified.

## Dependencies

List new dependencies and why they were added.

## Verification

Report:

* Lint: PASS/FAIL
* Build: PASS/FAIL
* Authentication: PASS/FAIL
* RLS testing: PASS/FAIL
* Protected routes: PASS/FAIL

## Git

Report:

* Git status
* Commit created?
* Commit hash, if available

Do not push.

## Manual setup

Clearly state any manual Supabase configuration or bootstrap steps I need to perform.

---

# SUCCESS CRITERIA

Prompt 02/15 is complete only when:

* [ ] Supabase database foundation exists
* [ ] Profiles exist
* [ ] Organizations exist
* [ ] Organization memberships exist
* [ ] Hackathon foundation exists
* [ ] Relationships are properly constrained
* [ ] Supabase Auth is integrated
* [ ] Login works
* [ ] Logout works
* [ ] Sessions persist correctly
* [ ] Protected routes work
* [ ] User profile is associated with auth user
* [ ] Initial role/owner bootstrap is secure
* [ ] RLS is enabled
* [ ] RLS policies prevent cross-organization access
* [ ] Users cannot promote themselves
* [ ] Users cannot modify other users' profiles
* [ ] Migrations are stored in Git
* [ ] TypeScript remains strongly typed
* [ ] No secrets are committed
* [ ] Lint passes
* [ ] Build passes
* [ ] Git changes are identifiable as Milestone 02

This is **Prompt 02 of 15**.

Do not automatically continue to Prompt 03.

Stop after completing this milestone and provide the requested report.
