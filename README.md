# Execution OS - MVP Starter

A production-ready MVP for turning goals into daily tasks, built with Next.js, Supabase, and OpenAI.

## Tech Stack

- **Frontend**: Next.js 14 (React, TypeScript)
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **AI**: OpenAI API (modular, mocked in MVP)

## Features

- ✅ User authentication (signup/login)
- ✅ Protected routes
- ✅ Goal creation and storage
- ✅ Automated task generation (mocked, ready for AI)
- ✅ Clean, scalable folder structure
- ✅ TypeScript throughout
- ✅ Row-level security policies

## Project Structure

```
execution-os-mvp/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── goals/          # Goal CRUD operations
│   │   │   └── tasks/          # Task operations + generation
│   │   ├── dashboard/          # Main dashboard
│   │   ├── goals/
│   │   │   └── new/            # Goal creation page
│   │   ├── login/              # Login page
│   │   ├── signup/             # Signup page
│   │   └── layout.tsx          # Root layout with AuthProvider
│   ├── components/
│   │   ├── AuthProvider.tsx   # Auth context
│   │   └── ProtectedRoute.tsx # Route protection
│   ├── lib/
│   │   ├── supabase.ts        # Supabase client
│   │   └── openai.ts          # OpenAI integration (mocked)
│   └── types/
│       └── database.ts        # Database type definitions
├── supabase/
│   └── migrations/            # Database schema
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** in your Supabase dashboard
3. Copy the contents of `supabase/migrations/20240101000000_initial_schema.sql`
4. Paste and run it in the SQL Editor
5. Get your project URL and anon key from **Settings > API**

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
OPENAI_API_KEY=sk-your-openai-key  # Optional for MVP
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Usage Flow

1. **Sign up** at `/signup` with email/password
2. **Confirm email** (check Supabase inbox settings if needed)
3. **Sign in** at `/login`
4. **Create a goal** from the dashboard
5. **View generated tasks** (currently mocked as 3 placeholder tasks)

## Database Schema

### Goals Table
- `id` - UUID (primary key)
- `user_id` - UUID (foreign key to auth.users)
- `title` - Text
- `description` - Text (optional)
- `created_at` - Timestamp
- `updated_at` - Timestamp

### Tasks Table
- `id` - UUID (primary key)
- `goal_id` - UUID (foreign key to goals)
- `user_id` - UUID (foreign key to auth.users)
- `title` - Text
- `completed` - Boolean
- `created_at` - Timestamp
- `updated_at` - Timestamp

## API Routes

### POST `/api/goals`
Create a new goal and auto-generate tasks

**Body:**
```json
{
  "title": "Launch my SaaS product",
  "description": "Optional description"
}
```

### GET `/api/goals`
Fetch all goals for authenticated user

### POST `/api/tasks/generate`
Generate tasks for a goal (currently mocked)

**Body:**
```json
{
  "goalId": "uuid",
  "goalTitle": "Goal title"
}
```

### GET `/api/tasks`
Fetch all tasks for authenticated user

## Enabling Real AI Task Generation

To replace the mocked task generation with actual OpenAI:

1. Add your OpenAI API key to `.env`
2. Edit `src/lib/openai.ts`:

```typescript
export async function generateTasksFromGoal(goal: string): Promise<string[]> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'You are a task breakdown expert. Given a goal, generate 3-5 concrete, actionable daily tasks.',
      },
      {
        role: 'user',
        content: `Goal: ${goal}\n\nGenerate specific tasks:`,
      },
    ],
  })

  const tasks = completion.choices[0].message.content
    ?.split('\n')
    .filter(line => line.trim().length > 0)
    .map(line => line.replace(/^\d+\.\s*/, '').trim()) || []

  return tasks
}
```

## Authentication Notes

- Email confirmation is required by default in Supabase
- To disable for testing: **Supabase Dashboard > Authentication > Email Auth > Disable "Confirm email"**
- Production apps should keep email confirmation enabled

## Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own goals and tasks
- API routes validate authentication on every request

## Next Steps

- [ ] Add task completion toggle
- [ ] Add goal editing/deletion
- [ ] Build task list view on dashboard
- [ ] Add real OpenAI integration
- [ ] Deploy to Vercel
- [ ] Set up production Supabase instance

## Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add environment variables in Vercel dashboard.

## Troubleshooting

**"Failed to create goal"**
- Verify Supabase credentials in `.env`
- Check that migration SQL ran successfully
- Ensure RLS policies are enabled

**"Unauthorized" errors**
- Clear browser cookies and re-login
- Check Supabase project is active
- Verify anon key matches your project

**Email confirmation not working**
- Check Supabase email settings
- For development, disable email confirmation

## License

MIT

---

Built with ❤️ as a production-ready MVP starter
