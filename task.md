# HackOps — Prompt 03/15: Hackathon Management

We are continuing development of **HackOps**, a production-quality Hackathon Management and Operations Platform.

This is **Milestone 03 of 15**.

Milestone 01 established the project foundation.

Milestone 02 established Supabase authentication, database foundations, organization membership, authorization, and RLS.

Now implement the first major business module:

# HACKATHON MANAGEMENT

This milestone should allow an authorized organizer to create, configure, view, edit, publish, archive, and manage hackathons belonging to their organization.

Build this as a production-quality module, not a basic demo CRUD screen.

---

# 1. BEFORE STARTING

Inspect the existing project thoroughly.

Review:

* existing Next.js structure
* Supabase setup
* database migrations
* existing authentication
* organization/membership implementation
* existing RLS policies
* UI components
* validation utilities
* route structure
* existing dashboard shell

Do NOT recreate anything that already exists.

Do NOT replace working authentication.

Do NOT weaken existing RLS.

Do NOT create a second implementation of organization access.

Build on top of Milestones 01 and 02.

---

# 2. CORE OBJECTIVE

An authorized organization user should be able to manage their organization's hackathons.

The basic lifecycle is:

```text id="4k0v7p"
Create
  ↓
Draft
  ↓
Configure
  ↓
Publish
  ↓
Live
  ↓
Completed
  ↓
Archived
```

Also support cancellation where appropriate.

The system must prevent invalid state transitions where practical.

---

# 3. HACKATHON DATA MODEL

Review the existing `hackathons` table from Milestone 02.

If necessary, improve it through a new migration.

Do not destroy existing data.

The Hackathon entity should support at least:

```text id="d5ak6p"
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

You may add additional fields that are clearly useful for the Hackathon Management module.

Potential fields include:

```text id="1t75nm"
short_description
location_name
website_url
registration_start_at
registration_end_at
max_participants
max_team_size
timezone
```

Only add fields that have a clear product purpose.

Do not over-design the schema.

---

# 4. STATUS MODEL

Use a controlled status model.

At minimum:

```text id="j2a7sq"
draft
published
live
completed
cancelled
archived
```

Define sensible transitions.

For example:

```text id="jqg5j4"
draft
  → published
  → cancelled

published
  → live
  → cancelled

live
  → completed
  → cancelled

completed
  → archived

cancelled
  → archived
```

Do not allow arbitrary status manipulation from the client.

Status changes must be validated server-side.

If the existing implementation uses a database enum or another constrained approach, preserve consistency.

---

# 5. ORGANIZATION SCOPING

Every hackathon must belong to an organization.

An authenticated user must only be able to manage hackathons for organizations where they have sufficient membership permissions.

Respect the authorization architecture established in Prompt 02.

Do NOT trust:

```text id="txyyqu"
organization_id
```

provided by the browser as proof of authorization.

Always verify access using the authenticated user and organization membership.

RLS must continue to protect the database.

---

# 6. PERMISSIONS

Use the role system from Milestone 02.

At minimum:

### Owner

Full organization hackathon control.

### Admin

Full hackathon management within the organization.

### Manager

Allow appropriate operational management according to the existing authorization model.

Do not invent a completely separate permission system.

If the current role implementation needs a small extension for hackathon management, make it cleanly and document it.

---

# 7. HACKATHON ROUTES

Create a logical route structure.

A reasonable structure is:

```text id="h9r7zq"
/dashboard

/hackathons

/hackathons/new

/hackathons/[hackathonId]

/hackathons/[hackathonId]/settings
```

You may use route groups or another clean structure if better suited to the existing architecture.

The important requirement is clear separation between:

* Hackathon list
* Create
* Overview
* Settings

Do not create all future module routes yet.

---

# 8. HACKATHON LIST PAGE

Create a professional Hackathon Management page.

The page should show:

* Page title
* Description
* Create Hackathon button
* Search
* Status filter
* Useful sorting
* Hackathon cards or table
* Empty state

Example information:

```text id="d2e2s1"
CodeForge 2026
AI Innovation Hackathon

24 Aug 2026 — 26 Aug 2026

● LIVE

Organization: Acme Innovation Lab
```

Do not hardcode this data.

Read it from Supabase.

---

# 9. SEARCH

Implement server-backed or appropriately optimized search.

Allow users to search by:

* Hackathon name
* Slug
* Relevant identifying information

Do not load an unlimited number of records into the browser just to perform filtering.

Use database querying where appropriate.

---

# 10. FILTERING

Provide useful status filtering:

```text id="r6r8yq"
All
Draft
Published
Live
Completed
Cancelled
Archived
```

Filtering must respect organization scope.

A user must never see another organization's private hackathons.

---

# 11. SORTING

Provide sensible sorting options such as:

* Recently created
* Recently updated
* Start date
* Name

Choose a sensible default.

Avoid adding unnecessary complexity.

---

# 12. CREATE HACKATHON

Create a polished creation form.

At minimum:

### Basic Information

* Hackathon name
* Description
* Logo
* Location
* Website if applicable

### Schedule

* Start date/time
* End date/time
* Timezone

### Registration Configuration

* Registration start
* Registration end
* Maximum participants
* Maximum team size

Validate logical relationships.

For example:

```text id="x9r6fl"
registration_start < registration_end
registration_end <= start_at
start_at < end_at
max_team_size >= 1
max_participants >= 1
```

Do not allow invalid schedules.

---

# 13. TIMEZONE HANDLING

Time is critical for hackathons.

Do not casually treat all timestamps as local browser strings.

Store timestamps consistently in the database.

Make the hackathon timezone explicit.

The UI should display dates/times in the hackathon's configured timezone where appropriate.

Use a reliable approach for timezone handling rather than manual string manipulation.

Document the chosen approach.

---

# 14. SLUG

Generate a sensible slug from the hackathon name.

Example:

```text id="i4qk31"
AI Innovation Hackathon
        ↓
ai-innovation-hackathon
```

The slug should be unique within the appropriate scope.

If the user edits the slug, validate it.

Do not silently create duplicate slugs.

---

# 15. CREATE AS DRAFT

New hackathons should normally start as:

```text id="h7v5u1"
draft
```

Creating a hackathon should not automatically make it live.

The organizer should explicitly publish it.

---

# 16. HACKATHON OVERVIEW PAGE

Create a detailed overview page.

It should provide a useful summary without attempting to build every future module.

Show:

### Header

* Hackathon name
* Status
* Date range
* Organization
* Actions

### Overview cards

Initially useful cards include:

* Status
* Start date
* End date
* Maximum participants
* Maximum team size

Since participants/teams have not been built yet, do not invent statistics.

Use placeholders only where the architecture genuinely requires them, or simply omit future metrics until those modules exist.

---

# 17. HACKATHON ACTIONS

Provide appropriate actions based on status and permissions.

For example:

Draft:

```text
Edit
Publish
Delete
```

Published:

```text
Edit
Start/mark live
Cancel
```

Live:

```text
Edit appropriate settings
Mark completed
Cancel
```

Completed:

```text
View
Archive
```

Archived:

```text
View
```

Do not allow dangerous actions without confirmation.

---

# 18. DELETE VS ARCHIVE

Be careful with deletion.

Because future entities will depend on hackathons:

* participants
* teams
* phases
* attendance
* evaluations
* etc.

Hard deletion should be restricted.

For a draft with no dependent data, deletion may be appropriate.

For published/live/completed hackathons, prefer archive/cancel behavior.

If implementing deletion, enforce the rules server-side.

Do not rely only on hiding a Delete button.

---

# 19. SETTINGS PAGE

Create:

```text
/hackathons/[hackathonId]/settings
```

Organize settings logically.

For this milestone include:

### General

* Name
* Description
* Logo
* Location
* Website

### Schedule

* Start
* End
* Timezone

### Registration

* Registration start
* Registration end
* Maximum participants
* Maximum team size

### Danger Zone

Potentially:

* Cancel hackathon
* Archive hackathon

Use appropriate confirmation dialogs.

Do not put unrelated future settings here yet.

---

# 20. FORM UX

Forms should support:

* clear labels
* helpful descriptions
* validation
* loading state
* success feedback
* error feedback
* disabled submit while saving
* preservation of user input when validation fails

Use shadcn/ui form components where appropriate.

Do not make forms unnecessarily complicated.

---

# 21. SERVER-SIDE VALIDATION

All important Hackathon validation must happen server-side.

Client-side validation is for UX.

It is NOT the security boundary.

Validate:

* permissions
* organization membership
* required fields
* dates
* limits
* slug
* status transitions

Do not trust client-side validation alone.

Use the validation architecture established earlier.

---

# 22. SERVER ACTIONS / DATA ACCESS

Follow the existing application architecture.

Do not put all Supabase calls directly inside large UI components.

Use an appropriate data-access pattern.

Keep authorization checks close to the operation that requires them.

A useful conceptual separation is:

```text id="5d4l91"
UI
 ↓
Action / Server Operation
 ↓
Authorization
 ↓
Validation
 ↓
Supabase
```

Do not create unnecessary abstraction layers.

---

# 23. DATABASE INDEXES

Review indexes required for common queries.

Useful query patterns may include:

* organization → hackathons
* organization + status
* organization + slug
* start date
* created date

Add indexes where justified.

Do not create indexes blindly.

---

# 24. RLS

Review existing Hackathon RLS policies.

Ensure:

* users cannot read private hackathons belonging to another organization
* users cannot create hackathons for organizations they do not belong to
* users cannot update another organization's hackathon
* users cannot delete another organization's hackathon
* role restrictions are respected

Do not weaken existing security to make UI operations easier.

If policies need changes, create a new migration.

---

# 25. AUDIT CONSIDERATION

Hackathon status changes are operationally important.

Prepare the architecture so actions such as:

```text
Created
Published
Started
Completed
Cancelled
Archived
```

can eventually be audited.

Do not build the complete audit log system in this milestone unless the existing architecture already supports it.

At minimum, avoid implementing status transitions in a way that prevents future auditing.

---

# 26. DASHBOARD INTEGRATION

Update the basic application shell/dashboard navigation from Milestone 01 so that Hackathons becomes a real navigation item.

For example:

```text id="s3h3s9"
Dashboard
Hackathons
```

Do not build the complete future navigation tree yet.

Do not create links to pages that do not exist.

---

# 27. EMPTY STATES

Handle:

### No hackathons

Show a useful empty state:

> No hackathons yet.

with:

**Create your first hackathon**

### Search returned nothing

Show:

> No hackathons match your search.

with a way to clear filters.

Do not show fake demo hackathons.

---

# 28. LOADING STATES

Provide proper loading states for:

* Hackathon list
* Hackathon creation
* Hackathon updates
* Status transitions
* Settings

Do not freeze the UI while requests are running.

---

# 29. ERROR HANDLING

Handle:

* unauthorized access
* forbidden access
* invalid hackathon ID
* not found
* validation failure
* database errors
* network failures

Do not expose raw SQL/database errors to users.

Provide useful user-facing messages.

---

# 30. RESPONSIVE DESIGN

The Hackathon Management module must work on:

* desktop
* tablet
* mobile

Desktop is the primary admin environment.

On smaller screens:

* tables may become cards
* actions may move into menus
* forms should stack
* navigation should remain usable

Do not create a separate mobile application.

---

# 31. ACCESSIBILITY

Follow accessible UI practices.

Ensure:

* labels are associated with inputs
* dialogs are keyboard accessible
* buttons have meaningful names
* focus states are visible
* status badges are not communicated only through color
* forms provide accessible validation feedback

---

# 32. NO FUTURE MODULE IMPLEMENTATION

Do NOT implement:

* Participants
* Teams
* Team members
* Phases
* Rounds
* Venues
* Halls
* Seating
* Attendance
* Judges
* Evaluation
* Announcements
* Notifications
* Analytics
* Reports
* Public display

Only create the Hackathon Management functionality required by this milestone.

---

# 33. TESTING

Test the following scenarios.

### Organization isolation

User belonging to Organization A must not see Organization B's hackathons.

### Create

Authorized user can create a hackathon.

### Update

Authorized user can update their organization's hackathon.

### Unauthorized update

A user without appropriate permission cannot update the hackathon.

### Status

Invalid status transitions must be rejected.

### Delete

Deletion rules must be enforced server-side.

### Search

Search returns only accessible hackathons.

### Filters

Status filters return only accessible records.

### Validation

Invalid dates and limits are rejected.

### Authentication

Unauthenticated users cannot access Hackathon Management pages.

---

# 34. BUILD QUALITY

After implementation run:

```text id="1g8m7p"
npm run lint
npm run build
```

Also verify the development server.

Fix errors introduced by this milestone.

Do not silence errors simply to make the build pass.

---

# 35. GIT

At the end of the milestone:

Check:

```text id="a2j3fy"
git status
```

Create a commit if appropriate.

Suggested commit:

```text id="x1g4g7"
feat: add hackathon management
```

Do NOT push to the remote repository unless explicitly instructed.

---

# 36. FINAL REPORT

When finished, report:

## Hackathon module

Explain what functionality was implemented.

## Database

List:

* migrations created
* schema changes
* constraints
* indexes

## Routes

List the routes created.

## Permissions

Explain who can:

* create
* view
* edit
* publish
* cancel
* complete
* archive
* delete

## RLS

Explain any RLS changes.

## UI

Explain:

* list
* search
* filtering
* create
* overview
* settings
* status actions

## Validation

Explain the important validation rules.

## Testing

Report:

* Lint: PASS/FAIL
* Build: PASS/FAIL
* Authentication: PASS/FAIL
* RLS: PASS/FAIL
* CRUD: PASS/FAIL
* Status transitions: PASS/FAIL

## Git

Report:

* Git status
* Commit created?
* Commit hash

Do not push.

## Known limitations

Clearly list anything intentionally deferred to later milestones.

---

# SUCCESS CRITERIA

Prompt 03/15 is complete when:

* [ ] Authorized users can view their organization's hackathons
* [ ] Users cannot access another organization's hackathons
* [ ] Users can create hackathons
* [ ] Users can edit hackathons
* [ ] Hackathon validation works
* [ ] Slugs are handled correctly
* [ ] Timezones are handled correctly
* [ ] Hackathon statuses are constrained
* [ ] Status transitions are validated
* [ ] Publish functionality works
* [ ] Cancel functionality works where appropriate
* [ ] Complete/archive functionality works where appropriate
* [ ] Delete rules are enforced
* [ ] Hackathon overview exists
* [ ] Hackathon settings exist
* [ ] Search works
* [ ] Filtering works
* [ ] Empty states exist
* [ ] Loading states exist
* [ ] Error states exist
* [ ] Responsive UI works
* [ ] Accessibility basics are respected
* [ ] RLS remains secure
* [ ] Database migrations are reproducible
* [ ] No future modules were prematurely implemented
* [ ] Lint passes
* [ ] Build passes
* [ ] Git changes are cleanly identifiable

This is **Prompt 03 of 15**.

Do not automatically continue to Prompt 04.

Stop after completing this milestone and provide the requested final report.
