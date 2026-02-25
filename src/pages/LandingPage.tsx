import { useNavigate } from 'react-router-dom'
import { Code2, Video, BarChart3 } from 'lucide-react'

const features = [
  {
    title: 'Practice Problems',
    description: 'Sharpen your coding skills with curated questions.',
    icon: Code2,
  },
  {
    title: 'Mock Interviews',
    description: 'Simulate real interviews and get structured feedback.',
    icon: Video,
  },
  {
    title: 'Track Progress',
    description: 'Visualize your readiness with clear milestones.',
    icon: BarChart3,
  },
]

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight text-primary">
          Placement Readiness Platform
        </span>
        <button
          onClick={() => navigate('/app')}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-800"
        >
          Dashboard
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 pb-16 pt-10">
        <section className="grid gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center">
          <div className="space-y-6">
            <p className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Structured prep for serious candidates
            </p>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight text-slate-50 md:text-5xl">
                Ace Your Placement
              </h1>
              <p className="max-w-xl text-base text-slate-300 md:text-lg">
                Practice, assess, and prepare for your dream job with a focused
                workspace that keeps your progress visible and your effort
                intentional.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => navigate('/app')}
                className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-none transition-colors hover:bg-primary-dark"
              >
                Get Started
              </button>
              <p className="text-sm text-slate-400">
                No noise. Just the tools you need to get ready.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
            <div className="space-y-4">
              <p className="text-sm font-medium text-slate-200">
                Your readiness snapshot
              </p>
              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex items-center justify-between">
                  <span>Coding practice</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-200">
                    In focus
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Mock interviews</span>
                  <span className="text-xs text-slate-400">Scheduled by you</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Placement timeline</span>
                  <span className="text-xs text-slate-400">Bring your own</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-50">
            Everything you need to prepare
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="flex h-full flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-5"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-50">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-300">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-950/80">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Placement Readiness Platform</span>
          <span>Built with focus on your next role</span>
        </div>
      </footer>
    </div>
  )
}

