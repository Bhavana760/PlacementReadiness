import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  type AnalysisInput,
  type AnalysisResult,
  type CompanyIntel,
  type SkillConfidence,
  buildRoundChecklist,
  buildSevenDayPlan,
  calculateScoreWithConfidence,
  computeReadinessScore,
  extractSkills,
  generateQuestions,
  initializeSkillConfidence,
  buildCompanyIntel,
  buildRoundMapping,
} from '../lib/analysis'

interface AnalysisContextValue {
  history: AnalysisResult[]
  latest: AnalysisResult | null
  selected: AnalysisResult | null
  analyze(input: AnalysisInput): AnalysisResult
  selectById(id: string | null): void
  updateSkillConfidence(entryId: string, skill: string, value: SkillConfidence): void
}

const AnalysisContext = createContext<AnalysisContextValue | undefined>(undefined)

const STORAGE_KEY = 'placement_analysis_history_v1'

function loadHistory(): AnalysisResult[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as AnalysisResult[]
    if (!Array.isArray(parsed)) return []

    return parsed.map((entry) => {
      const base =
        typeof entry.baseReadinessScore === 'number'
          ? entry.baseReadinessScore
          : typeof entry.readinessScore === 'number'
            ? entry.readinessScore
            : computeReadinessScore(entry.jdText ?? '', entry.company, entry.role, entry.extractedSkills?.matchedCategoryCount)

      const skills = entry.extractedSkills
      const confidence =
        entry.skillConfidenceMap && typeof entry.skillConfidenceMap === 'object'
          ? entry.skillConfidenceMap
          : skills
            ? initializeSkillConfidence(skills)
            : {}

      const adjusted =
        typeof entry.readinessScore === 'number' && entry.baseReadinessScore
          ? entry.readinessScore
          : skills
            ? calculateScoreWithConfidence(base, skills, confidence)
            : base

      const companyIntel: CompanyIntel | null =
        entry.companyIntel ??
        buildCompanyIntel(entry.company, entry.jdText, skills)

      const roundMapping =
        entry.roundMapping && Array.isArray(entry.roundMapping)
          ? entry.roundMapping
          : skills
            ? buildRoundMapping(companyIntel, skills)
            : null

      return {
        ...entry,
        baseReadinessScore: base,
        readinessScore: adjusted,
        skillConfidenceMap: confidence,
        companyIntel,
        roundMapping,
      } as AnalysisResult
    })
  } catch {
    return []
  }
}

function persistHistory(history: AnalysisResult[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
  } catch {
    // ignore storage errors (quota, etc.)
  }
}

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<AnalysisResult[]>([])
  const [latest, setLatest] = useState<AnalysisResult | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadHistory()
    setHistory(stored)
    if (stored.length > 0) {
      setLatest(stored[0])
    }
  }, [])

  useEffect(() => {
    if (history.length > 0) {
      persistHistory(history)
    }
  }, [history])

  const analyze = useCallback((input: AnalysisInput): AnalysisResult => {
    const extractedSkills = extractSkills(input.jdText)
    const checklist = buildRoundChecklist(extractedSkills)
    const plan = buildSevenDayPlan(extractedSkills)
    const questions = generateQuestions(extractedSkills)
    const baseReadinessScore = computeReadinessScore(
      input.jdText,
      input.company,
      input.role,
      extractedSkills.matchedCategoryCount,
    )

    const skillConfidenceMap = initializeSkillConfidence(extractedSkills)
    const readinessScore = calculateScoreWithConfidence(baseReadinessScore, extractedSkills, skillConfidenceMap)

    const companyIntel = buildCompanyIntel(input.company, input.jdText, extractedSkills)
    const roundMapping = buildRoundMapping(companyIntel, extractedSkills)

    const result: AnalysisResult = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      createdAt: new Date().toISOString(),
      company: input.company?.trim() || undefined,
      role: input.role?.trim() || undefined,
      jdText: input.jdText,
      extractedSkills,
      checklist,
      plan,
      questions,
      baseReadinessScore,
      readinessScore,
      skillConfidenceMap,
      companyIntel,
      roundMapping,
    }

    setHistory((prev) => {
      const next = [result, ...prev]
      return next
    })
    setLatest(result)
    setSelectedId(result.id)

    return result
  }, [])

  const selectById = useCallback(
    (id: string | null) => {
      setSelectedId(id)
      if (!id) return
      const found = history.find((item) => item.id === id)
      if (found) {
        setLatest(found)
      }
    },
    [history],
  )

  const selected = useMemo(() => {
    if (!selectedId) return latest
    return history.find((item) => item.id === selectedId) ?? latest
  }, [history, latest, selectedId])

  const updateSkillConfidence = useCallback(
    (entryId: string, skill: string, value: SkillConfidence) => {
      setHistory((prev) => {
        const next = prev.map((entry) => {
          if (entry.id !== entryId) return entry
          const nextMap = {
            ...entry.skillConfidenceMap,
            [skill]: value,
          }
          const nextScore = calculateScoreWithConfidence(
            entry.baseReadinessScore ?? entry.readinessScore,
            entry.extractedSkills,
            nextMap,
          )
          const updated: AnalysisResult = {
            ...entry,
            skillConfidenceMap: nextMap,
            readinessScore: nextScore,
          }
          if (entryId === selectedId) {
            setLatest(updated)
          }
          return updated
        })
        return next
      })
    },
    [selectedId],
  )

  const value: AnalysisContextValue = {
    history,
    latest,
    selected,
    analyze,
    selectById,
    updateSkillConfidence,
  }

  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
}

export function useAnalysis() {
  const ctx = useContext(AnalysisContext)
  if (!ctx) {
    throw new Error('useAnalysis must be used within AnalysisProvider')
  }
  return ctx
}

