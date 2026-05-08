'use client'

import { createContext, useContext, useState, useCallback } from 'react'

interface RefreshContextType {
  requestRefresh: () => void
  onRefreshRequested: (callback: () => void) => void
}

const RefreshContext = createContext<RefreshContextType | undefined>(undefined)

export function RefreshProvider({ children }: { children: React.ReactNode }) {
  const [refreshCallbacks, setRefreshCallbacks] = useState<Array<() => void>>([])

  const requestRefresh = useCallback(() => {
    refreshCallbacks.forEach((callback) => callback())
  }, [refreshCallbacks])

  const onRefreshRequested = useCallback((callback: () => void) => {
    setRefreshCallbacks((prev) => [...prev, callback])
    return () => {
      setRefreshCallbacks((prev) => prev.filter((cb) => cb !== callback))
    }
  }, [])

  return (
    <RefreshContext.Provider value={{ requestRefresh, onRefreshRequested }}>
      {children}
    </RefreshContext.Provider>
  )
}

export function useRefresh() {
  const context = useContext(RefreshContext)
  if (!context) {
    throw new Error('useRefresh must be used within a RefreshProvider')
  }
  return context
}
