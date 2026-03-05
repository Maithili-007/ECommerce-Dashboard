import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from './AuthContext'

interface SessionContextValue {
  remainingSeconds: number
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined)

export function SessionProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  useEffect(() => {
    if (!session) {
      setRemainingSeconds(0)
      return
    }

    const updateRemainingTime = () => {
      const nextValue = Math.floor((session.expiresAt - Date.now()) / 1000)
      setRemainingSeconds(Math.max(nextValue, 0))
    }

    updateRemainingTime()
    const interval = window.setInterval(updateRemainingTime, 1000)
    return () => window.clearInterval(interval)
  }, [session])

  const value = useMemo(() => ({ remainingSeconds }), [remainingSeconds])

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  )
}

export function useSessionTimer() {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error('useSessionTimer must be used within SessionProvider')
  }
  return context
}
