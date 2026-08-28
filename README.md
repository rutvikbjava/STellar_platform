# HackOps - Hackathon Management Platform

Production-quality hackathon management and operations platform.

**Current Status:** Milestone 01/15 - Foundation

## Technology Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** Supabase (PostgreSQL, Auth, RLS)
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 20 or higher
- npm or yarn
- Supabase account and project

### Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file with your Supabase credentials:

```bash
cp .env.example .env.local
```

3. Update `.env.local` with your actual Supabase URL and anon key

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

```
app/              # Next.js app router pages
components/       # React components
  ui/             # shadcn/ui components
  layout/         # Layout components
lib/              # Utilities and shared logic
  supabase/       # Supabase client configuration
  utils/          # Utility functions
  validations/    # Zod validation schemas
types/            # TypeScript type definitions
hooks/            # React hooks (future)
public/           # Static assets
```

## Architecture Principles

- **Server-first:** Use Server Components by default
- **Type safety:** Strict TypeScript throughout
- **Separation of concerns:** Clear separation of UI, data, and business logic
- **Maintainability:** Clear naming, predictable organization

## Milestones

- [x] **01/15** - Foundation (current)
- [ ] **02/15** - Authentication & Database Schema
- [ ] **03-15/15** - Feature modules (upcoming)

## Supabase Integration

The application is configured to connect to Supabase using:

- Browser client for client-side operations
- Server client for Server Components and Server Actions
- Middleware for session management

**Note:** Authentication, database schema, and RLS policies will be implemented in Milestone 02.

## Theme Support

The application supports light/dark mode with system preference detection.

## License

Proprietary
