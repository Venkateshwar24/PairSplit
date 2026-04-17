'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Workspace, Profile, UserRole } from '@/types'

interface WorkspaceData {
  workspace: Workspace
  partner: Profile | null
  role: UserRole
}

export function useWorkspace() {
  const [data, setData] = useState<WorkspaceData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await window.fetch('/api/workspace', { credentials: 'include' })
      if (res.status === 404) {
        setData(null)
        return
      }
      if (!res.ok) throw new Error('Failed to fetch workspace')
      const json = await res.json()
      setData(json)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetch()
  }, [fetch])

  return { ...data, isLoading, error, mutate: fetch }
}
