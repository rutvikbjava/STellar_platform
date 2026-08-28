# HackOps Database Setup

This directory contains database migrations for the HackOps application.

## Setup Instructions

### 1. Apply the Migration

You have two options to apply the migration:

#### Option A: Using Supabase Dashboard (Recommended for existing projects)

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Open the migration file: `migrations/20260828000001_initial_schema.sql`
4. Copy the entire contents
5. Paste into the SQL Editor
6. Click "Run" to execute the migration

#### Option B: Using Supabase CLI (For local development)

```bash
# Link to your Supabase project
npx supabase link --project-ref your-project-ref

# Push migrations
npx supabase db push
```

### 2. Create Your First Admin User

After applying the migration, you need to create your first user and organization:

1. **Create a user account** via Supabase Authentication:
   - Go to Supabase Dashboard → Authentication → Users
   - Click "Add User" → "Create new user"
   - Enter email and password
   - Copy the user's UUID

2. **Create a profile** (automatic on first login, or manually):
   ```sql
   -- Run in SQL Editor if needed
   INSERT INTO public.profiles (id, full_name)
   VALUES ('your-user-uuid-here', 'Your Name');
   ```

3. **Create an organization** (will automatically make you owner):
   - The first time you create an organization through the app (Milestone 03), you'll automatically become the owner
   - Or manually via SQL:
   ```sql
   -- Run as the authenticated user
   INSERT INTO public.organizations (name, slug)
   VALUES ('Your Organization', 'your-org');
   ```

### 3. Verify the Setup

Run these queries in the SQL Editor to verify:

```sql
-- Check tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';

-- Check your profile
SELECT * FROM public.profiles;

-- Check your organizations
SELECT * FROM public.organizations;

-- Check your memberships
SELECT * FROM public.organization_memberships;
```

## Database Schema

### Tables

- `profiles` - User profiles linked to Supabase Auth
- `organizations` - Organizations that manage hackathons
- `organization_memberships` - User-organization relationships with roles
- `hackathons` - Hackathon events

### Row Level Security (RLS)

All tables have RLS enabled with policies that:
- Prevent cross-organization data access
- Prevent users from promoting themselves to admin/owner
- Require appropriate permissions for data modification
- Allow users to manage their own profiles

### Functions

- `is_organization_member(org_id)` - Check if user is organization member
- `is_organization_admin(org_id)` - Check if user is admin or owner
- `is_organization_owner(org_id)` - Check if user is owner

## Security Notes

- Never disable RLS in production
- Never expose service-role keys to the client
- Test RLS policies thoroughly before deploying
- User IDs for authorization should always come from `auth.uid()`

## Troubleshooting

### RLS Blocking Access

If you can't access data after migration:
1. Verify you're authenticated (`SELECT auth.uid()` should return your user ID)
2. Check you have appropriate memberships
3. Review the RLS policies in the migration file

### First User Setup

If you need to manually make yourself an owner:
```sql
-- As a database admin, create the membership
INSERT INTO public.organization_memberships (organization_id, user_id, role)
VALUES ('org-uuid', 'user-uuid', 'owner');
```

## Next Steps

After database setup:
1. Add your Supabase URL and anon key to `.env.local`
2. Start the development server: `npm run dev`
3. Navigate to `/login` to sign in
4. You'll be redirected to `/dashboard`
