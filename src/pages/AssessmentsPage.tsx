import { type FormEvent, useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAnalysis } from '../context/AnalysisContext'

export function AssessmentsPage() {
  const { analyze, selected, selectById, updateSkillConfidence } = useAnalysis()
  const [searchParams] = useSearchParams()

  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')

  const selectedIdFromParams = searchParams.get('id')

  if (selectedIdFromParams) {
    selectById(selectedIdFromParams)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!jdText.trim()) {
      return
    }
    analyze({
      company,
      role,
      jdText,
    })
  }

  const currentId = selected?.id

  const getConfidenceForSkill = useCallback(
    (skill: string): 'know' | 'practice' => {
      if (!selected) return 'practice'
      const value = selected.skillConfidenceMap?.[skill]
      return value === 'know' ? 'know' : 'practice'
    },
    [selected],
  )

  const handleToggleSkill = (skill: string) => {
    if (!currentId) return
    const current = getConfidenceForSkill(skill)
    const next = current === 'know' ? 'practice' : 'know'
    updateSkillConfidence(currentId, skill, next)
  }

  const weakSkills = useMemo(() => {
    if (!selected) return []
    const skills: string[] = []
    for (const group of selected.extractedSkills.groups) {
      for (const skill of group.skills) {
        if (getConfidenceForSkill(skill) === 'practice' && !skills.includes(skill)) {
          skills.push(skill)
        }
      }
    }
    return skills.slice(0, 3)
  }, [selected, getConfidenceForSkill])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold text-slate-50">JD-based readiness analysis</h2>
        <p className="text-sm text-slate-400">
          Paste a job description and we&apos;ll extract skills, generate a preparation plan, and estimate a readiness
          score.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
        <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-semibold text-slate-100">Job description</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
                  Company (optional)
                </label>
                <input
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="e.g., Acme Corp"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
                  Role (optional)
                </label>
                <input
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="e.g., SDE Intern"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wide text-slate-400">
                Job description text
              </label>
              <textarea
                value={jdText}
                onChange={(event) => setJdText(event.target.value)}
                className="min-h-[200px] w-full resize-y rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                placeholder="Paste the full JD here..."
              />
              <p className="text-xs text-slate-500">
                We only process this locally in your browser. Nothing is sent to any server.
              </p>
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white shadow-none transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-slate-700"
                disabled={!jdText.trim()}
              >
                Analyze
              </button>
              {selected && (
                <div className="flex items-baseline gap-2 text-sm text-slate-300">
                  <span className="text-xs uppercase tracking-wide text-slate-500">Readiness score</span>
                  <span className="text-lg font-semibold text-primary">{selected.readinessScore}</span>
                  <span className="text-xs text-slate-500">/ 100</span>
                </div>
              )}
            </div>
          </form>
        </section>

        <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          {!selected ? (
            <div className="space-y-3 text-sm text-slate-400">
              <p className="font-medium text-slate-200">No analysis yet</p>
              <p>Paste a job description on the left and run an analysis to see skills, plan, and questions here.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {selected.companyIntel && (
                <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-100">
                        Company intel · {selected.companyIntel.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        Industry: <span className="text-slate-200">{selected.companyIntel.industry}</span> · Size:{' '}
                        <span className="text-slate-200">{selected.companyIntel.sizeLabel}</span>
                      </p>
                    </div>
                    <p className="max-w-[180px] text-right text-[10px] text-slate-500">
                      {selected.companyIntel.demoNote}
                    </p>
                  </div>
                  <div className="space-y-1 text-xs text-slate-300">
                    <p className="font-medium text-slate-200">Typical hiring focus</p>
                    <p>{selected.companyIntel.hiringFocus}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-slate-100">Key skills extracted</h3>
                <p className="text-xs text-slate-500">
                  Toggle each skill to mark whether you already know it or still need practice. The readiness score
                  will update live.
                </p>
                <div className="space-y-3 text-xs">
                  {selected.extractedSkills.groups.map((group) => (
                    <div key={group.id} className="space-y-1.5">
                      <p className="font-medium text-slate-300">{group.label}</p>
                      {group.skills.length === 0 ? (
                        <p className="text-slate-500">General fresher stack focus.</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {group.skills.map((skill) => (
                            <button
                              type="button"
                              key={skill}
                              onClick={() => handleToggleSkill(skill)}
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition-colors ${
                                getConfidenceForSkill(skill) === 'know'
                                  ? 'border-emerald-500/70 bg-emerald-500/10 text-emerald-200'
                                  : 'border-slate-700 bg-slate-950 text-slate-200 hover:border-slate-500'
                              }`}
                            >
                              <span>{skill}</span>
                              <span className="text-[10px] uppercase tracking-wide text-slate-400">
                                {getConfidenceForSkill(skill) === 'know' ? 'I know this' : 'Need practice'}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {selected.roundMapping && selected.roundMapping.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-100">Company-specific round mapping</h3>
                  <p className="text-xs text-slate-500">
                    This is a heuristic view of how rounds might be structured for this company and stack.
                  </p>
                  <ol className="relative space-y-3 border-l border-slate-700 pl-3 text-xs text-slate-300">
                    {selected.roundMapping.map((round, index) => (
                      <li key={round.label} className="relative pl-3">
                        <div className="absolute -left-[0.475rem] top-1.5 h-2 w-2 rounded-full bg-primary" />
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Round {index + 1}
                        </p>
                        <p className="text-sm font-medium text-slate-100">{round.label}</p>
                        <p className="mt-0.5 text-xs text-slate-300">{round.description}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          <span className="font-semibold text-slate-300">Why this round matters:</span>{' '}
                          {round.whyItMatters}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-100">Round-wise preparation checklist</h3>
                <div className="space-y-3 text-xs text-slate-300">
                  {selected.checklist.map((round) => (
                    <div key={round.round} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <p className="font-medium text-slate-200">{round.round}</p>
                      <ul className="list-disc space-y-1 pl-4">
                        {round.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-100">7-day plan</h3>
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        if (!selected) return
                        const text = selected.plan
                          .map((day) => `${day.day} – ${day.focus}\n${day.details}`)
                          .join('\n\n')
                        void navigator.clipboard.writeText(text)
                      }}
                      className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
                    >
                      Copy 7-day plan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!selected) return
                        const text = selected.checklist
                          .map((round) => `${round.round}\n- ${round.items.join('\n- ')}`)
                          .join('\n\n')
                        void navigator.clipboard.writeText(text)
                      }}
                      className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
                    >
                      Copy round checklist
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!selected) return
                        const text = selected.questions.map((q, index) => `${index + 1}. ${q}`).join('\n')
                        void navigator.clipboard.writeText(text)
                      }}
                      className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
                    >
                      Copy 10 questions
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!selected) return
                        const lines: string[] = []
                        lines.push('Placement Readiness Analysis')
                        lines.push(
                          `Company: ${selected.company ?? '-'} | Role: ${selected.role ?? '-'} | Score: ${
                            selected.readinessScore
                          }/100`,
                        )
                        lines.push('')
                        lines.push('Key skills extracted:')
                        for (const group of selected.extractedSkills.groups) {
                          const skillsText =
                            group.skills.length > 0 ? group.skills.join(', ') : 'General fresher stack focus'
                          lines.push(`- ${group.label}: ${skillsText}`)
                        }
                        lines.push('')
                        lines.push('Round-wise preparation checklist:')
                        for (const round of selected.checklist) {
                          lines.push(round.round)
                          lines.push(`- ${round.items.join('\n- ')}`)
                          lines.push('')
                        }
                        lines.push('7-day plan:')
                        for (const day of selected.plan) {
                          lines.push(`${day.day} – ${day.focus}`)
                          lines.push(day.details)
                          lines.push('')
                        }
                        lines.push('Likely interview questions:')
                        selected.questions.forEach((q, index) => {
                          lines.push(`${index + 1}. ${q}`)
                        })

                        const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
                        const url = URL.createObjectURL(blob)
                        const link = document.createElement('a')
                        link.href = url
                        link.download = 'placement-readiness-analysis.txt'
                        document.body.appendChild(link)
                        link.click()
                        document.body.removeChild(link)
                        URL.revokeObjectURL(url)
                      }}
                      className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800"
                    >
                      Download as TXT
                    </button>
                  </div>
                </div>
                <div className="space-y-2 text-xs text-slate-300">
                  {selected.plan.map((day) => (
                    <div key={day.day} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        {day.day} · {day.focus}
                      </p>
                      <p className="mt-1">{day.details}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-100">Likely interview questions</h3>
                <ol className="space-y-1.5 text-xs text-slate-300">
                  {selected.questions.map((q, index) => (
                    <li key={q}>
                      <span className="mr-1 text-slate-500">{index + 1}.</span>
                      {q}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                <h3 className="text-sm font-semibold text-slate-100">Action next</h3>
                {weakSkills.length > 0 ? (
                  <div className="space-y-1 text-xs text-slate-300">
                    <p>Top skills you&apos;re still practicing:</p>
                    <ul className="list-disc pl-4">
                      {weakSkills.map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-xs text-slate-300">
                    You&apos;ve marked all detected skills as &quot;I know this&quot;. Use the plan to keep your edge.
                  </p>
                )}
                <p className="text-xs font-medium text-slate-200">Suggested action: Start Day 1 plan now.</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

