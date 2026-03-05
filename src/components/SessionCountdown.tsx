import { useSessionTimer } from '../contexts/SessionContext'
import { formatTimeLeft } from '../utils/format'

export function SessionCountdown() {
  const { remainingSeconds } = useSessionTimer()

  return (
    <p className="rounded-lg bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
      Session: {formatTimeLeft(remainingSeconds)}
    </p>
  )
}
