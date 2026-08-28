# HackOps Testing Guide - Milestone 02

This guide helps you test the authentication and security implementation.

## Prerequisites

1. **Apply the database migration** (see `supabase/README.md`)
2. **Set up environment variables** in `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. **Create a test user** in Supabase Dashboard:
   - Go to Authentication → Users
   - Click "Add User" → "Create new user"
   - Email: test@example.com
   - Password: Test123456!
   - Copy the user's UUID

## Manual Testing Checklist

### ✅ Build & Lint Verification
```bash
# Already verified - all passing ✓
npm run lint    # ✓ No ESLint warnings or errors
npm run build   # ✓ Compiled successfully
```

### 🚀 Development Server
```bash
npm run dev
```
Open http://localhost:3000

### 🔐 Authentication Flow Testing

#### Test 1: Unauthenticated Access
**Steps:**
1. Navigate to http://localhost:3000
2. Should redirect to `/login`
3. Try accessing http://localhost:3000/dashboard
4. Should redirect to `/login`

**Expected:** ✅ Unauthenticated users cannot access protected routes

#### Test 2: Login
**Steps:**
1. Go to `/login`
2. Enter test credentials:
   - Email: test@example.com
   - Password: Test123456!
3. Click "Sign in"

**Expected:** ✅ Redirect to `/dashboard`, profile created automatically

#### Test 3: Session Persistence
**Steps:**
1. After login, refresh the page
2. Navigate to different routes
3. Close browser and reopen

**Expected:** ✅ User remains authenticated

#### Test 4: Protected Route Access
**Steps:**
1. While logged in, access `/dashboard`
2. Check profile information displays
3. Verify organizations section shows

**Expected:** ✅ Dashboard displays user data correctly

#### Test 5: Logout
**Steps:**
1. Click "Sign out" button in dashboard
2. Should redirect to `/login`
3. Try accessing `/dashboard`

**Expected:** ✅ User is logged out, cannot access protected routes

### 🛡️ Security Testing (Database Level)

**Access Supabase SQL Editor and run these tests:**

#### Test 1: Profile Isolation
```sql
-- As authenticated user, try to read another user's profile
SELECT * FROM public.profiles WHERE id != auth.uid();
```
**Expected:** ✅ Returns empty (or only your profile if you're the only user)

#### Test 2: Cross-Organization Access
```sql
-- Create two organizations with different owners
-- Try to access Organization B as User A
SELECT * FROM public.organizations WHERE id = 'org-b-uuid';
```
**Expected:** ✅ Returns empty if you're not a member

#### Test 3: Self-Promotion Prevention
```sql
-- As a regular member, try to promote yourself
UPDATE public.organization_memberships 
SET role = 'owner' 
WHERE user_id = auth.uid();
```
**Expected:** ✅ Policy violation error

#### Test 4: Membership Verification
```sql
-- Verify you can only see memberships of your organizations
SELECT * FROM public.organization_memberships;
```
**Expected:** ✅ Only returns memberships of organizations you belong to

#### Test 5: Hackathon Access Control
```sql
-- Try to access hackathons from an organization you're not in
SELECT * FROM public.hackathons WHERE organization_id = 'other-org-uuid';
```
**Expected:** ✅ Returns empty

### 🧪 Authorization Helper Testing

After setting up and logging in, test these scenarios:

#### Test 1: Organization Creation
```sql
-- Create an organization (should automatically make you owner)
INSERT INTO public.organizations (name, slug)
VALUES ('Test Org', 'test-org')
RETURNING *;
```
**Expected:** ✅ Organization created, you become owner automatically

#### Test 2: Verify Ownership
```sql
-- Check your membership was created
SELECT * FROM public.organization_memberships 
WHERE organization_id = (SELECT id FROM public.organizations WHERE slug = 'test-org')
AND user_id = auth.uid();
```
**Expected:** ✅ Returns membership with role = 'owner'

#### Test 3: Create Hackathon
```sql
-- As owner/admin, create a hackathon
INSERT INTO public.hackathons (organization_id, name, slug, status)
VALUES (
  (SELECT id FROM public.organizations WHERE slug = 'test-org'),
  'Test Hackathon',
  'test-hack',
  'draft'
)
RETURNING *;
```
**Expected:** ✅ Hackathon created successfully

### 📊 UI Component Testing

#### Test 1: Login Form
- ✅ Email field accepts email input
- ✅ Password field masks input
- ✅ Submit button shows loading state
- ✅ Error messages display correctly
- ✅ Form is disabled during submission

#### Test 2: Dashboard
- ✅ Displays user's full name (or "User" if not set)
- ✅ Shows member since date
- ✅ Shows organization count
- ✅ Lists organizations with roles
- ✅ Shows empty state if no organizations

#### Test 3: Theme Toggle
- ✅ Click moon/sun icon to toggle theme
- ✅ Theme persists across page refreshes
- ✅ Respects system preference on first visit

### 🔍 TypeScript Type Checking

Already verified during build:
- ✅ No TypeScript errors
- ✅ Database types properly exported
- ✅ Supabase client properly typed
- ✅ Auth helpers return correct types

## Known Limitations (By Design)

1. **No password reset** - Deferred to future milestone (noted in UI)
2. **No user registration UI** - Admin/invitation-based onboarding planned
3. **No organization management UI** - Coming in Milestone 03
4. **Profile auto-created on first login** - Creates minimal profile

## Troubleshooting

### Issue: "Cannot connect to database"
**Solution:** Verify `.env.local` has correct Supabase URL and anon key

### Issue: "RLS policy violation"
**Solution:** Ensure migration was applied correctly, check Supabase logs

### Issue: "Profile not found"
**Solution:** Profile is auto-created on first dashboard access, try refreshing

### Issue: "Organization not showing"
**Solution:** Verify membership exists in `organization_memberships` table

## Next Steps After Testing

Once all tests pass:
1. ✅ Authentication is working
2. ✅ RLS is properly enforced
3. ✅ Protected routes are secure
4. ✅ Session management is reliable
5. ✅ Ready for Milestone 03 (Organization Management UI)

## Test Summary Checklist

- [ ] Build passes without errors
- [ ] Lint passes without warnings
- [ ] Login redirects to dashboard
- [ ] Logout redirects to login
- [ ] Protected routes require auth
- [ ] Session survives refresh
- [ ] Profile is created on first access
- [ ] RLS prevents cross-org access
- [ ] RLS prevents self-promotion
- [ ] RLS prevents profile snooping
- [ ] Theme toggle works
- [ ] UI components render correctly

**All tests passing?** → Ready for Milestone 03! 🎉
