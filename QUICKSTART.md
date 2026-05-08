# Quick Start Guide

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Supabase Project
1. Go to https://supabase.com and create a free account
2. Create a new project (takes ~2 minutes)
3. Wait for the project to finish setting up

### 3. Set Up Database
1. In your Supabase dashboard, click **SQL Editor** in the sidebar
2. Click **New Query**
3. Copy ALL the SQL from `supabase/migrations/20240101000000_initial_schema.sql`
4. Paste it into the query editor
5. Click **Run** (green play button)
6. You should see "Success. No rows returned"

### 4. Get Your Credentials
1. In Supabase, go to **Settings** (gear icon) > **API**
2. Copy these two values:
   - **Project URL** (looks like: https://xxxxx.supabase.co)
   - **anon public** key (long string starting with "eyJ...")

### 5. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and paste your values:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-key-here
OPENAI_API_KEY=sk-placeholder  # Can leave as-is for MVP
```

### 6. Run the App
```bash
npm run dev
```

Open http://localhost:3000

### 7. Test It Out
1. Click "Sign up"
2. Use any email/password (e.g., test@example.com / password123)
3. **IMPORTANT**: You'll see "Check your email to confirm"
   - For testing, disable this requirement:
   - Supabase Dashboard > Authentication > Email Auth > **Turn OFF "Confirm email"**
   - Try signing up again with a different email
4. You should land on the dashboard
5. Click "Create Goal"
6. Enter a goal like "Launch my app"
7. Submit and see it created!

## Troubleshooting

**"Unauthorized" error when creating goal?**
- Make sure you ran the SQL migration
- Try logging out and back in
- Clear browser cookies

**Email confirmation stuck?**
- Disable it in Supabase > Authentication > Email Auth

**Can't sign up?**
- Check your `.env` file has correct URL and key
- Make sure no extra spaces in the values

## What's Working

✅ User signup/login
✅ Session persistence
✅ Goal creation
✅ Task generation (mocked - 3 placeholder tasks)
✅ Database storage
✅ Row-level security

## What's NOT Built Yet (By Design)

- Task list display on dashboard
- Goal editing/deletion
- Task completion toggle
- Real OpenAI integration (it's mocked)
- Styling/design polish

This is intentionally minimal - a clean foundation to build on!

## Next Development Steps

See README.md for:
- How to enable real AI task generation
- API documentation
- Deployment guide
- Feature expansion ideas
