import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'
import { SESSION_DURATION_MS, STORAGE_KEYS } from '../constants/storage'
import type { Session, User } from '../types'
import {
  readLocalStorage,
  removeLocalStorage,
  writeLocalStorage,
} from '../utils/storage'

interface AuthContextValue {
  user: User | null
  session: Session | null
  isAuthenticated: boolean
  register: (payload: {
    name: string
    email: string
    password: string
  }) => { ok: boolean; message: string }
  login: (payload: {
    email: string
    password: string
  }) => { ok: boolean; message: string }
  logout: (message?: string) => void
  updateProfile: (payload: {
    name: string
    email: string
    password: string
  }) => { ok: boolean; message: string }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function sanitizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function createSession(userId: string): Session {
  return {
    userId,
    expiresAt: Date.now() + SESSION_DURATION_MS,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isBootstrapped, setIsBootstrapped] = useState(false)

  const logout = useCallback((message = 'Logged out successfully') => {
    setUser(null)
    setSession(null)
    removeLocalStorage(STORAGE_KEYS.session)
    toast.success(message)
  }, [])

  useEffect(() => {
    const users = readLocalStorage<User[]>(STORAGE_KEYS.users, [])
    const storedSession = readLocalStorage<Session | null>(
      STORAGE_KEYS.session,
      null,
    )

    if (!storedSession) {
      setIsBootstrapped(true)
      return
    }

    if (storedSession.expiresAt <= Date.now()) {
      removeLocalStorage(STORAGE_KEYS.session)
      toast.error('Session expired')
      setIsBootstrapped(true)
      return
    }

    const existingUser = users.find((item) => item.id === storedSession.userId)
    if (!existingUser) {
      removeLocalStorage(STORAGE_KEYS.session)
      setIsBootstrapped(true)
      return
    }

    setUser(existingUser)
    setSession(storedSession)
    setIsBootstrapped(true)
  }, [])

  useEffect(() => {
    if (!session) {
      return
    }

    const timeout = window.setTimeout(() => {
      setUser(null)
      setSession(null)
      removeLocalStorage(STORAGE_KEYS.session)
      toast.error('Session expired')
    }, Math.max(session.expiresAt - Date.now(), 0))

    return () => window.clearTimeout(timeout)
  }, [session])

  const register = useCallback(
    ({
      name,
      email,
      password,
    }: {
      name: string
      email: string
      password: string
    }) => {
      const trimmedName = name.trim()
      const sanitizedEmail = sanitizeEmail(email)
      const trimmedPassword = password.trim()

      if (!trimmedName || !sanitizedEmail || !trimmedPassword) {
        return { ok: false, message: 'All fields are required' }
      }

      const users = readLocalStorage<User[]>(STORAGE_KEYS.users, [])
      const emailExists = users.some(
        (item) => sanitizeEmail(item.email) === sanitizedEmail,
      )

      if (emailExists) {
        return { ok: false, message: 'Email is already registered' }
      }

      const nextUser: User = {
        id: crypto.randomUUID(),
        name: trimmedName,
        email: sanitizedEmail,
        password: trimmedPassword,
      }
      writeLocalStorage(STORAGE_KEYS.users, [...users, nextUser])
      return { ok: true, message: 'Registration successful' }
    },
    [],
  )

  const login = useCallback(
    ({ email, password }: { email: string; password: string }) => {
      const sanitizedEmail = sanitizeEmail(email)
      const users = readLocalStorage<User[]>(STORAGE_KEYS.users, [])
      const foundUser = users.find(
        (item) =>
          sanitizeEmail(item.email) === sanitizedEmail &&
          item.password === password,
      )

      if (!foundUser) {
        return { ok: false, message: 'Invalid email or password' }
      }

      const nextSession = createSession(foundUser.id)
      writeLocalStorage(STORAGE_KEYS.session, nextSession)
      setUser(foundUser)
      setSession(nextSession)
      return { ok: true, message: 'Login successful' }
    },
    [],
  )

  const updateProfile = useCallback(
    ({
      name,
      email,
      password,
    }: {
      name: string
      email: string
      password: string
    }) => {
      if (!user) {
        return { ok: false, message: 'No active user' }
      }

      const trimmedName = name.trim()
      const sanitizedEmail = sanitizeEmail(email)
      const trimmedPassword = password.trim()

      if (!trimmedName || !sanitizedEmail || !trimmedPassword) {
        return { ok: false, message: 'All fields are required' }
      }

      const users = readLocalStorage<User[]>(STORAGE_KEYS.users, [])
      const emailExists = users.some(
        (item) =>
          sanitizeEmail(item.email) === sanitizedEmail && item.id !== user.id,
      )

      if (emailExists) {
        return { ok: false, message: 'Email is already in use' }
      }

      const updatedUser: User = {
        ...user,
        name: trimmedName,
        email: sanitizedEmail,
        password: trimmedPassword,
      }

      const updatedUsers = users.map((item) =>
        item.id === user.id ? updatedUser : item,
      )

      writeLocalStorage(STORAGE_KEYS.users, updatedUsers)
      setUser(updatedUser)
      return { ok: true, message: 'Profile updated successfully' }
    },
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isAuthenticated: Boolean(user && session),
      register,
      login,
      logout,
      updateProfile,
    }),
    [user, session, register, login, logout, updateProfile],
  )

  if (!isBootstrapped) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm dark:border-slate-700 dark:bg-slate-800">
          Loading session...
        </div>
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
