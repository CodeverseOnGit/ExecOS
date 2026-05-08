'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/AuthProvider'
import { useRefresh } from '@/components/RefreshProvider'
import { ProtectedRoute } from '@/components/ProtectedRoute'

function NewGoalContent() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user } = useAuth()
  const router = useRouter()
  const { requestRefresh } = useRefresh()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title, description }),
      })

      if (!response.ok) {
        throw new Error('Failed to create goal')
      }

      const data = await response.json()
      
      // Clear form
      setTitle('')
      setDescription('')
      
      // Show success message
      setSuccess('Goal created successfully!')
      
      // Request dashboard to refresh data
      requestRefresh()
      
      // Redirect back to dashboard after a short delay
      setTimeout(() => {
        router.push('/dashboard')
      }, 1000)
    } catch (err: any) {
      setError(err.message || 'Failed to create goal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <nav className="nav">
        <h1>Execution OS</h1>
        <button onClick={() => router.push('/dashboard')}>Back to Dashboard</button>
      </nav>
      <div className="container">
        <div className="card">
          <h2>Create New Goal</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">Goal Title</label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Launch my SaaS product"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">Description (optional)</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add more details about your goal..."
              />
            </div>
            {error && <div className="error">{error}</div>}
            {success && <div style={{ color: 'green', marginBottom: '12px' }}>{success}</div>}
            <button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Goal'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function NewGoalPage() {
  return (
    <ProtectedRoute>
      <NewGoalContent />
    </ProtectedRoute>
  )
}
