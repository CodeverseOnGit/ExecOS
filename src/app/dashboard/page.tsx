'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { useRefresh } from '@/components/RefreshProvider'
import type { Database } from '@/types/database'

type Goal = Database['public']['Tables']['goals']['Row']
type Task = Database['public']['Tables']['tasks']['Row']

function DashboardContent() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const { onRefreshRequested } = useRefresh()
  const [goals, setGoals] = useState<Goal[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null)

  const fetchData = async () => {
    try {
      setError(null)

      const [goalsResponse, tasksResponse] = await Promise.all([
        fetch('/api/goals'),
        fetch('/api/tasks'),
      ])

      if (!goalsResponse.ok) {
        throw new Error('Failed to fetch goals')
      }
      if (!tasksResponse.ok) {
        throw new Error('Failed to fetch tasks')
      }

      const goalsData = await goalsResponse.json()
      const tasksData = await tasksResponse.json()

      setGoals(goalsData.goals || [])
      setTasks(tasksData.tasks || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setLoading(true)
    fetchData()
  }, [])

  useEffect(() => {
    const unsubscribe = onRefreshRequested(fetchData)
    return unsubscribe
  }, [onRefreshRequested])

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  // Get goal by ID
  const getGoalById = (goalId: string) => {
    return goals.find((g) => g.id === goalId)
  }

  // Get tasks by day
  const todaysTasks = tasks.filter((task: Task) => !task.completed && task.due_day === 1)
  const tomorrowsTasks = tasks.filter((task: Task) => !task.completed && task.due_day === 2)

  const handleTaskClick = async (task: Task) => {
    // Optimistic update: update local state immediately
    const newCompletedStatus = !task.completed
    setTasks((prevTasks) => {
      const updated = prevTasks.map((t) =>
        t.id === task.id ? { ...t, completed: newCompletedStatus } : t
      )
      // Sort: incomplete first, then completed
      return [
        ...updated.filter((t) => !t.completed),
        ...updated.filter((t) => t.completed),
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
        const reverted = prevTasks.map((t) =>
          t.id === task.id ? { ...t, completed: task.completed } : t
        )
        return [
          ...reverted.filter((t) => !t.completed),
          ...reverted.filter((t) => t.completed),
        ]
      })
    } finally {
      setUpdatingTaskId(null)
    }
  }

  return (
    <div>
      <nav className="nav">
        <h1>Execution OS</h1>
        <button onClick={handleSignOut}>Sign Out</button>
      </nav>
      <div className="container">
        <div style={{ marginBottom: '20px' }}>
          <h2>Welcome, {user?.email}</h2>
        </div>

        {loading && <p>Loading your data...</p>}

        {error && (
          <p style={{ color: 'red' }}>Error: {error}</p>
        )}

        {!loading && !error && (
          <>
            <div style={{ marginBottom: '20px' }}>
              <button
                onClick={() => router.push('/goals/new')}
                style={{ padding: '10px 16px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                + Create Goal
              </button>
            </div>

            {/* Today's Tasks Section */}
            <div style={{ marginBottom: '40px' }}>
              <h2 style={{ marginBottom: '16px' }}>Today's Tasks ({todaysTasks.length})</h2>
              {todaysTasks.length === 0 ? (
                <p style={{ color: '#999' }}>No tasks for today. Great work!</p>
              ) : (
                <div>
                  {todaysTasks.map((task) => {
                    const goal = getGoalById(task.goal_id)
                    return (
                      <div
                        key={task.id}
                        onClick={() => handleTaskClick(task)}
                        style={{
                          padding: '12px',
                          marginBottom: '8px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          backgroundColor: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          opacity: updatingTaskId === task.id ? 0.6 : 1,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f9f9f9'
                          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#fff'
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
                          aria-label={`Mark "${task.title}" as complete`}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '15px', color: '#333', textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                          {goal && (
                            <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                              Goal: {goal.title}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Tomorrow's Tasks Section */}
            <div style={{ marginBottom: '40px' }}>
              <h2 style={{ marginBottom: '16px' }}>Tomorrow's Tasks ({tomorrowsTasks.length})</h2>
              {tomorrowsTasks.length === 0 ? (
                <p style={{ color: '#999' }}>No tasks for tomorrow.</p>
              ) : (
                <div>
                  {tomorrowsTasks.map((task) => {
                    const goal = getGoalById(task.goal_id)
                    return (
                      <div
                        key={task.id}
                        onClick={() => handleTaskClick(task)}
                        style={{
                          padding: '12px',
                          marginBottom: '8px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          backgroundColor: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          opacity: updatingTaskId === task.id ? 0.6 : 1,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#f9f9f9'
                          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#fff'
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
                          aria-label={`Mark "${task.title}" as complete`}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '15px', color: '#333', textDecoration: task.completed ? 'line-through' : 'none' }}>{task.title}</div>
                          {goal && (
                            <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>
                              Goal: {goal.title}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Goals Section */}
            <div>
              <h2 style={{ marginBottom: '16px' }}>Your Goals ({goals.length})</h2>
              {goals.length === 0 ? (
                <p>No goals yet. Create your first goal to get started!</p>
              ) : (
                <div>
                  {goals.map((goal) => (
                    <div
                      key={goal.id}
                      onClick={() => router.push(`/goal/${goal.id}`)}
                      style={{
                        marginBottom: '12px',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        backgroundColor: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                        padding: '16px',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)'
                        e.currentTarget.style.transform = 'translateY(-2px)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)'
                        e.currentTarget.style.transform = 'translateY(0)'
                      }}
                    >
                      <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>{goal.title}</h3>
                      {goal.description && (
                        <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
                          {goal.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
