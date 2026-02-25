import { useNavigate } from 'react-router-dom'
import { useAnalysis } from '../context/AnalysisContext'

export function ResourcesPage() {
  const { history } = useAnalysis()
  const navigate = useNavigate()

  const handleOpen = (id: string) => {
    navigate(`/app/assessments?id=${encodeURIComponent(id)}`)
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-slate-50">History</h2>
        <p className="text-sm text-slate-400">
          Every analysis is stored locally in your browser so you can revisit past JDs and compare readiness.
        </p>
      </header>

      {history.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-5 py-6 text-sm text-slate-400">
          No analyses yet. Run an analysis from the Assessments page to see it appear here.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60">
          <div className="grid grid-cols-[2fr,2fr,1fr,1.2fr] border-b border-slate-800 bg-slate-950/60 px-4 py-2 text-xs font-medium text-slate-400">
            <span>Date</span>
            <span>Company · Role</span>
            <span className="text-right">Score</span>
            <span className="text-right">Open</span>
          </div>
          <div className="divide-y divide-slate-800 text-sm">
            {history.map((entry) => {
              const date = new Date(entry.createdAt)
              const label =
                entry.company || entry.role
                  ? [entry.company, entry.role].filter(Boolean).join(' · ')
                  : 'Untitled analysis'

              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => handleOpen(entry.id)}
                  className="grid w-full grid-cols-[2fr,2fr,1fr,1.2fr] items-center gap-2 px-4 py-3 text-left text-slate-200 transition-colors hover:bg-slate-800/70"
                >
                  <span className="text-xs text-slate-400">
                    {date.toLocaleDateString()} · {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="truncate text-sm">{label}</span>
                  <span className="text-right text-sm text-primary">{entry.readinessScore}</span>
                  <span className="text-right text-xs text-slate-300 underline underline-offset-2">View details</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

