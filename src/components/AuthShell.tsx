import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ThemeToggle } from './ThemeToggle'

interface AuthShellProps {
  title: string
  subtitle: string
  footerLabel: string
  footerAction: string
  footerPath: string
  children: ReactNode
}

export function AuthShell({
  title,
  subtitle,
  footerLabel,
  footerAction,
  footerPath,
  children,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 dark:bg-slate-900 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <header className="mb-6 space-y-1 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
          </header>
          {children}
          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
            {footerLabel}{' '}
            <Link
              to={footerPath}
              className="font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300"
            >
              {footerAction}
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
