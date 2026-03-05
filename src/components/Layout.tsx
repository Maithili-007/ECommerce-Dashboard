import { LogOut, Menu, ShoppingCart, Store, User, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { SessionCountdown } from './SessionCountdown'
import { ThemeToggle } from './ThemeToggle'

const navItems = [
  { to: '/products', label: 'Products', icon: Store },
  { to: '/cart', label: 'Cart', icon: ShoppingCart },
  { to: '/profile', label: 'Profile', icon: User },
]

export function Layout() {
  const { logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout('Logged out successfully')
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-800/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Store size={20} className="text-sky-600 dark:text-sky-400" />
            <span className="text-base font-semibold tracking-tight sm:text-lg">
              CommerceHub
            </span>
          </div>

          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`
                }
              >
                <Icon size={15} />
                {label}
                {label === 'Cart' && itemCount > 0 ? (
                  <span className="rounded-full bg-sky-600 px-1.5 py-0.5 text-xs text-white">
                    {itemCount}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <SessionCountdown />
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-300 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-900/30"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>

          <button
            type="button"
            className="rounded-lg border border-slate-300 p-2 text-slate-700 transition hover:bg-slate-100 md:hidden dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuOpen ? (
          <div className="border-t border-slate-200 px-4 py-3 md:hidden dark:border-slate-700">
            <nav className="space-y-2">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-200'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon size={15} />
                    {label}
                  </span>
                  {label === 'Cart' && itemCount > 0 ? (
                    <span className="rounded-full bg-sky-600 px-1.5 py-0.5 text-xs text-white">
                      {itemCount}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <SessionCountdown />
              <ThemeToggle />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  handleLogout()
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-300 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-900/30"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          </div>
        ) : null}
      </header>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <main className="w-full">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
