import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/auth-helpers-nextjs'
import { Database } from '@/types/database'
import { generateTasksFromGoal } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const { goalId, goalTitle } = await request.json()

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value
          },
          set(name: string, value: string, options: any) {
            // Cookies are handled by middleware
          },
          remove(name: string, options: any) {
            // Cookies are handled by middleware
          },
        },
      }
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Generate tasks using OpenAI
    const taskPlan = await generateTasksFromGoal(goalTitle)

    // Flatten tasks from days structure
    const tasksToInsert = taskPlan.flatMap((day: any) =>
  day.tasks.map((task: string) => ({
    goal_id: goalId,
    user_id: user.id,
    title: task,
    due_day: day.day,
    overdue_count: 0,
    completed: false,
  }))
)

    const { data: tasks, error: tasksError } = await supabase
      .from('tasks')
      .insert(tasksToInsert)
      .select()

    if (tasksError) {
      throw tasksError
    }

    return NextResponse.json({ tasks })
  } catch (error: any) {
    console.error('Error generating tasks:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate tasks' },
      { status: 500 }
    )
  }
}
