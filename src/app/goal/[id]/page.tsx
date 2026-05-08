'use client'

import { useRouter, useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import type { Database } from '@/types/database'

type Goal = Database['public']['Tables']['goals']['Row']
type Task = Database['public']['Tables']['tasks']['Row']

function GoalDetailContent() {
  const params = useParams()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  
  const router = useRouter()
  const { user, signOut } = useAuth()
  const [goal, setGoal] = useState<Goal | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [groupedTasks, setGroupedTasks] = useState<Record<string, Task[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [goalsResponse, tasksResponse] = await Promise.all([
        fetch('/api/goals'),
        fetch('/api/tasks'),
      ])

      if (!goalsResponse.ok || !tasksResponse.ok) {
        throw new Error('Failed to fetch data')
      }

      const goalsData = await goalsResponse.json()
      const tasksData = await tasksResponse.json()

      const goals = goalsData.goals || []
      const allTasks = tasksData.tasks || []

      // Find the goal by ID
      const foundGoal = goals.find((g: Goal) => g.id === id)
      if (!foundGoal) {
        throw new Error('Goal not found')
      }

      setGoal(foundGoal)
      // Filter tasks for this goal and group by day
      const goalTasks = allTasks.filter((task: Task) => task.goal_id === id)
      
      // GROUP BY DAY (separate unscheduled tasks)
      const grouped: Record<string, Task[]> = {}
      const unscheduledTasks: Task[] = []
      
      goalTasks.forEach((task: Task) => {
        if (task.due_day === null || task.due_day === undefined) {
          unscheduledTasks.push(task)
        } else {
          const day = String(task.due_day)
          if (!grouped[day]) grouped[day] = []
          grouped[day].push(task)
        }
      })
      
      if (unscheduledTasks.length > 0) {
        grouped['unscheduled'] = unscheduledTasks
      }
      
      setTasks(goalTasks)
      setGroupedTasks(grouped)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [id])

  const handleTaskClick = async (task: Task) => {
    // Optimistic update: update local state immediately
    const newCompletedStatus = !task.completed
    setTasks((prevTasks) => {
      const updated = prevTasks.map((t: Task) =>
        t.id === task.id ? { ...t, completed: newCompletedStatus } : t
      )
      // Sort: incomplete first, then completed
      return [
        ...updated.filter((t: Task) => !t.completed),
        ...updated.filter((t: Task) => t.completed),
      ]
    })

    // Update in database
    setUpdatingTaskId(task.id)
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: task.id, completed: newCompletedStatus }),
      })

      if (!response.ok) {
        throw new Error('Failed to update task')
      }
    } catch (err) {
      console.error('Error updating task:', err)
      // Revert optimistic update on error
      setTasks((prevTasks) => {
        const reverted = prevTasks.map((t: Task) =>
          t.id === task.id ? { ...t, completed: task.completed } : t
        )
        return [
          ...reverted.filter((t: Task) => !t.completed),
          ...reverted.filter((t: Task) => t.completed),
        ]
      })
    } finally {
      setUpdatingTaskId(null)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div>
        <nav className="nav">
          <h1>Execution OS</h1>
          <button onClick={handleSignOut}>Sign Out</button>
        </nav>
        <div className="container">
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (error || !goal) {
    return (
      <div>
        <nav className="nav">
          <h1>Execution OS</h1>
          <button onClick={handleSignOut}>Sign Out</button>
        </nav>
        <div className="container">
          <p style={{ color: 'red' }}>{error || 'Goal not found'}</p>
          <button onClick={() => router.push('/dashboard')} style={{ marginTop: '12px' }}>
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <nav className="nav">
        <h1>Execution OS</h1>
        <button onClick={handleSignOut}>Sign Out</button>
      </nav>
      <div className="container">
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            marginBottom: '20px',
            padding: '8px 12px',
            backgroundColor: '#f0f0f0',
            border: '1px solid #ddd',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          ← Back to Dashboard
        </button>

        <div style={{ marginBottom: '30px' }}>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '28px' }}>{goal.title}</h1>
          {goal.description && (
            <p style={{ margin: 0, fontSize: '16px', color: '#666', lineHeight: '1.6' }}>
              {goal.description}
            </p>
          )}
        </div>

        {/* Tasks by Day Section */}
        <div>
          {Object.keys(groupedTasks)
            .sort((a, b) => {
              // Sort numerically, with 'unscheduled' always at the end
              if (a === 'unscheduled') return 1
              if (b === 'unscheduled') return -1
              return Number(a) - Number(b)
            })
            .map((day) => (
              <div key={day} style={{ marginBottom: '30px' }}>
                <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>
                  {day === 'unscheduled' ? 'Unscheduled' : `Day ${day}`}
                </h2>

                {groupedTasks[day].length === 0 ? (
                  <p style={{ color: '#999' }}>No tasks for this day.</p>
                ) : (
                  <div>
                    {groupedTasks[day].map((task) => (
                      <div
                        key={task.id}
                        onClick={() => handleTaskClick(task)}
                        style={{
                          padding: '12px',
                          marginBottom: '8px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          backgroundColor: task.completed ? '#f5f5f5' : '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          opacity: updatingTaskId === task.id ? 0.6 : 1,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = task.completed ? '#efefef' : '#f9f9f9'
                          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = task.completed ? '#f5f5f5' : '#fff'
                          e.currentTarget.style.boxShadow = 'none'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={task.completed}
                          readOnly
                          style={{
                            width: '18px',
                            height: '18px',
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
                        />
                        <span
                          style={{
                            flex: 1,
                            fontSize: '15px',
                            textDecoration: task.completed ? 'line-through' : 'none',
                            color: task.completed ? '#999' : '#333',
                          }}
                        >
                          {task.title}
                        </span>
                        {task.overdue_count && task.overdue_count > 0 && (
                          <span style={{ marginLeft: '10px', color: 'red', fontSize: '12px' }}>
                            (Overdue {task.overdue_count})
                          </span>
                        )}
                        {task.completed && <span style={{ fontSize: '12px', color: '#ccc' }}>✓</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}

export default function GoalDetailPage() {
  return (
    <ProtectedRoute>
      <GoalDetailContent />
    </ProtectedRoute>
  )
}
