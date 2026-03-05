import { useMemo, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AuthShell } from '../components/AuthShell'
import { PasswordField } from '../components/PasswordField'
import { useAuth } from '../contexts/AuthContext'

interface LocationState {
  from?: {
    pathname: string
  }
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const redirectPath = useMemo(() => {
    const state = location.state as LocationState | null
    return state?.from?.pathname ?? '/products'
  }, [location.state])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim() || !password.trim()) {
      toast.error('Email and password are required')
      return
    }

    const result = login({ email, password })
    if (!result.ok) {
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    navigate(redirectPath, { replace: true })
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Access your e-commerce dashboard"
      footerLabel="New here?"
      footerAction="Create account"
      footerPath="/register"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/40 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            placeholder="you@example.com"
          />
        </div>
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="Enter password"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          Login
        </button>
      </form>
    </AuthShell>
  )
}
