import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/auth-helpers-nextjs'
import { Database } from '@/types/database'

export async function POST(request: NextRequest) {
  try {
    const { title, description } = await request.json()

    // Create supabase client with cookies from request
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

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      console.error('Auth error:', authError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Create goal
    const { data: goal, error: goalError } = await supabase
      .from('goals')
      .insert({
        user_id: user.id,
        title,
        description,
      })
      .select()
      .single()

    if (goalError) {
      throw goalError
    }

    // Generate tasks for this goal
    const tasksResponse = await fetch(
      `${request.nextUrl.origin}/api/tasks/generate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': request.headers.get('cookie') || '',
        },
        body: JSON.stringify({
          goalId: goal.id,
          goalTitle: title,
        }),
      }
    )

    if (!tasksResponse.ok) {
      console.error('Failed to generate tasks')
    }

    return NextResponse.json({ goal })
  } catch (error: any) {
    console.error('Error creating goal:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create goal' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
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

    const { data: goals, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      throw error
    }

    return NextResponse.json({ goals })
  } catch (error: any) {
    console.error('Error fetching goals:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch goals' },
      { status: 500 }
    )
  }
}
