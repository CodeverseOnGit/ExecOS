import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/auth-helpers-nextjs'

export async function POST(request: NextRequest) {
  try {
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

    // Get all goals for the user with their creation date
    const { data: goals, error: goalsError } = await supabase
      .from('goals')
      .select('id, created_at')
      .eq('user_id', user.id)

    if (goalsError) {
      throw goalsError
    }

    // Get today's date at midnight
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    let processedCount = 0

    // Process each goal
    for (const goal of goals) {
      const goalCreatedDate = new Date(goal.created_at)
      const goalCreatedDay = new Date(
        goalCreatedDate.getFullYear(),
        goalCreatedDate.getMonth(),
        goalCreatedDate.getDate()
      )

      // Calculate days elapsed since goal creation (day 1 is creation day)
      const daysElapsed = Math.floor(
        (today.getTime() - goalCreatedDay.getTime()) / (1000 * 60 * 60 * 24)
      ) + 1

      // Get today's incomplete tasks for this goal
      const { data: todaysTasks, error: todaysTasksError } = await supabase
        .from('tasks')
        .select('*')
        .eq('goal_id', goal.id)
        .eq('due_day', daysElapsed)
        .eq('completed', false)

      if (todaysTasksError) {
        throw todaysTasksError
      }

      // If there are incomplete tasks from today, we need to shift tasks
      if (todaysTasks && todaysTasks.length > 0) {
        // Step 1: Get all tasks for this goal that need shifting
        const { data: allTasks } = await supabase
          .from('tasks')
          .select('*')
          .eq('goal_id', goal.id)
          .eq('completed', false)

        if (allTasks) {
          // Step 2: Update today's incomplete tasks to tomorrow with incremented overdue_count
          for (const task of todaysTasks) {
            const { error: updateError } = await supabase
              .from('tasks')
              .update({
                due_day: daysElapsed + 1,
                overdue_count: (task.overdue_count || 0) + 1,
              })
              .eq('id', task.id)

            if (updateError) {
              throw updateError
            }
          }

          // Step 3: Shift all other incomplete tasks by 1 day
          for (const task of allTasks) {
            // Skip if it's one of today's tasks (already moved)
            if (!todaysTasks.some(t => t.id === task.id)) {
              const { error: shiftError } = await supabase
                .from('tasks')
                .update({ due_day: (task.due_day || 1) + 1 })
                .eq('id', task.id)

              if (shiftError) {
                throw shiftError
              }
            }
          }

          processedCount++
        }
      }
    }

    return NextResponse.json({
      success: true,
      goalsProcessed: processedCount,
    })
  } catch (error: any) {
    console.error('Error processing overdue tasks:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to process overdue tasks' },
      { status: 500 }
    )
  }
}
