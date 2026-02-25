export type SkillCategoryId =
  | 'core-cs'
  | 'languages'
  | 'web'
  | 'data'
  | 'cloud-devops'
  | 'testing'
  | 'general'

export interface SkillGroup {
  id: SkillCategoryId
  label: string
  skills: string[]
}

export interface ExtractedSkills {
  groups: SkillGroup[]
  matchedCategoryCount: number
}

export type SkillConfidence = 'know' | 'practice'

export type SkillConfidenceMap = Record<string, SkillConfidence>

export type CompanySizeId = 'startup' | 'mid' | 'enterprise'

export interface CompanyIntel {
  name: string
  industry: string
  sizeId: CompanySizeId
  sizeLabel: string
  hiringFocus: string
  demoNote: string
}

export interface RoundMappingRound {
  label: string
  description: string
  whyItMatters: string
}

const SKILL_DEFINITIONS: { id: SkillCategoryId; label: string; skills: string[] }[] = [
  {
    id: 'core-cs',
    label: 'Core CS',
    skills: ['DSA', 'OOP', 'DBMS', 'OS', 'Networks'],
  },
  {
    id: 'languages',
    label: 'Languages',
    skills: ['Java', 'Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'C#', 'Go'],
  },
  {
    id: 'web',
    label: 'Web',
    skills: ['React', 'Next.js', 'Node.js', 'Express', 'REST', 'GraphQL'],
  },
  {
    id: 'data',
    label: 'Data',
    skills: ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
  },
  {
    id: 'cloud-devops',
    label: 'Cloud / DevOps',
    skills: ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Linux'],
  },
  {
    id: 'testing',
    label: 'Testing',
    skills: ['Selenium', 'Cypress', 'Playwright', 'JUnit', 'PyTest'],
  },
]

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function matchesKeyword(text: string, keyword: string): boolean {
  const pattern = new RegExp(`\\b${escapeRegex(keyword)}\\b`, 'i')
  return pattern.test(text)
}

export function extractSkills(jdText: string): ExtractedSkills {
  const text = jdText.toLowerCase()

  const groups: SkillGroup[] = []

  for (const def of SKILL_DEFINITIONS) {
    const found: string[] = []
    for (const skill of def.skills) {
      if (matchesKeyword(text, skill.toLowerCase())) {
        found.push(skill)
      }
    }
    if (found.length > 0) {
      groups.push({
        id: def.id,
        label: def.label,
        skills: found,
      })
    }
  }

  const matchedCategoryCount = groups.length

  if (groups.length === 0) {
    groups.push({
      id: 'general',
      label: 'General fresher stack',
      skills: [],
    })
  }

  return {
    groups,
    matchedCategoryCount,
  }
}

export interface RoundChecklistItem {
  round: string
  items: string[]
}

export interface DayPlanItem {
  day: string
  focus: string
  details: string
}

export interface AnalysisInput {
  company?: string
  role?: string
  jdText: string
}

export interface AnalysisResult {
  id: string
  createdAt: string
  company?: string
  role?: string
  jdText: string
  extractedSkills: ExtractedSkills
  checklist: RoundChecklistItem[]
  plan: DayPlanItem[]
  questions: string[]
  /**
   * Score based only on the JD and metadata (company, role, length).
   */
  baseReadinessScore: number
  /**
   * Score after applying interactive skill confidence adjustments.
   */
  readinessScore: number
  /**
   * Per-skill confidence selected by the user.
   * Keys are exact skill labels from extractedSkills.groups[*].skills.
   */
  skillConfidenceMap: SkillConfidenceMap
  companyIntel?: CompanyIntel | null
  roundMapping?: RoundMappingRound[] | null
}

function formatList(items: string[]): string {
  if (items.length === 0) return ''
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function buildRoundChecklist(skills: ExtractedSkills): RoundChecklistItem[] {
  const byId = new Map(skills.groups.map((g) => [g.id, g] as const))

  const languageGroup = byId.get('languages')
  const webGroup = byId.get('web')
  const dataGroup = byId.get('data')
  const coreGroup = byId.get('core-cs')
  const testingGroup = byId.get('testing')
  const cloudGroup = byId.get('cloud-devops')

  const languageList = languageGroup?.skills ?? []
  const webList = webGroup?.skills ?? []
  const dataList = dataGroup?.skills ?? []
  const coreList = coreGroup?.skills ?? []
  const testingList = testingGroup?.skills ?? []
  const cloudList = cloudGroup?.skills ?? []

  const round1: string[] = [
    'Read the job description slowly and highlight every technical keyword.',
    'Note down company, role, and location in one place.',
    'Review undergraduate CS fundamentals at a high level.',
  ]

  if (languageList.length) {
    round1.push(`Refresh basic syntax and standard libraries for ${formatList(languageList)}.`)
  }

  const round2: string[] = [
    'Revisit core data structures (arrays, linked lists, stacks, queues, trees, graphs).',
    'Practice time/space complexity analysis on common problems.',
  ]

  if (coreList.includes('OS') || coreList.includes('Networks') || coreList.includes('DBMS')) {
    round2.push(
      'Prepare 3–5 crisp explanations each from OS, DBMS, and Networks (e.g., transactions, indexing, TCP vs UDP).',
    )
  }
  if (coreList.includes('DSA')) {
    round2.push('Solve 8–10 DSA problems focusing on patterns mentioned in the JD.')
  }

  const round3: string[] = [
    'Prepare a 3–4 minute story for each major project you have built.',
    'Connect each project to at least one skill mentioned in the JD.',
  ]

  if (webList.length) {
    round3.push(`Revise key frontend/backend concepts used with ${formatList(webList)}.`)
  }
  if (dataList.length) {
    round3.push(`Practice writing SQL queries involving joins, aggregation, and indexing for ${formatList(dataList)}.`)
  }
  if (cloudList.length) {
    round3.push(`List how you would deploy a simple app using ${formatList(cloudList)}.`)
  }

  const round4: string[] = [
    'Prepare concise answers for “Tell me about yourself” and “Why this company / role?”.',
    'List 3 strengths and 2 genuine improvement areas with examples.',
    'Prepare 3–4 questions to ask the interviewer about team, work, and expectations.',
  ]

  if (testingList.length) {
    round4.push('Prepare examples where you debugged or tested a tricky issue end-to-end.')
  }

  const ensureLength = (items: string[]): string[] => {
    const base = [...items]
    const genericFallbacks = [
      'Write down a short summary of the JD in your own words.',
      'Capture notes for each round so you can refine before the next attempt.',
    ]
    while (base.length < 5 && genericFallbacks.length > 0) {
      base.push(genericFallbacks.shift()!)
    }
    return base.slice(0, 8)
  }

  return [
    { round: 'Round 1: Aptitude / Basics', items: ensureLength(round1) },
    { round: 'Round 2: DSA + Core CS', items: ensureLength(round2) },
    { round: 'Round 3: Tech interview (projects + stack)', items: ensureLength(round3) },
    { round: 'Round 4: Managerial / HR', items: ensureLength(round4) },
  ]
}

export function buildSevenDayPlan(skills: ExtractedSkills): DayPlanItem[] {
  const byId = new Map(skills.groups.map((g) => [g.id, g] as const))
  const webList = byId.get('web')?.skills ?? []
  const dataList = byId.get('data')?.skills ?? []
  const coreList = byId.get('core-cs')?.skills ?? []

  const webFocus =
    webList.length > 0 ? `Include UI and API revision for ${formatList(webList)}.` : 'Focus on your strongest technical area.'
  const dataFocus =
    dataList.length > 0
      ? `Spend extra time on SQL and data questions around ${formatList(dataList)}.`
      : 'Include at least 1–2 sessions on databases and data modelling.'
  const coreFocus =
    coreList.length > 0
      ? `Revise ${formatList(coreList)} from your class notes and trusted references.`
      : 'Cover OS, DBMS, and Networks from a fresher-friendly resource.'

  return [
    {
      day: 'Day 1',
      focus: 'Understand JD + Core foundations',
      details:
        'Read the JD line by line, highlight skills, and write a 5-line summary. Start revising CS fundamentals and maths/aptitude basics.',
    },
    {
      day: 'Day 2',
      focus: 'Core CS deep dive',
      details: `${coreFocus} Capture quick-reference notes you can reuse during revision.`,
    },
    {
      day: 'Day 3',
      focus: 'DSA patterns + coding practice',
      details:
        'Pick 3–4 DSA patterns (two pointers, sliding window, recursion, DP basics) and solve timed problems on each. Review solutions critically.',
    },
    {
      day: 'Day 4',
      focus: 'Language + stack focus',
      details: `${webFocus} Fix weak areas you found during earlier practice.`,
    },
    {
      day: 'Day 5',
      focus: 'Project + resume alignment',
      details:
        'Align each project bullet on your resume with 1–2 JD skills. Prepare stories that highlight impact, not just tools used.',
    },
    {
      day: 'Day 6',
      focus: 'Mock interviews',
      details:
        'Run at least one mock tech and one mock HR/managerial interview. Note down questions you struggled with and create follow-up tasks.',
    },
    {
      day: 'Day 7',
      focus: 'Revision + weak areas',
      details: `Revisit difficult topics, redo 8–10 earlier problems without looking at solutions, and refresh JD highlights. ${dataFocus}`,
    },
  ]
}

export function generateQuestions(skills: ExtractedSkills): string[] {
  const byId = new Map(skills.groups.map((g) => [g.id, g] as const))
  const questions: string[] = []

  const add = (qs: string[]) => {
    for (const q of qs) {
      if (!questions.includes(q)) {
        questions.push(q)
      }
    }
  }

  const core = byId.get('core-cs')
  const languages = byId.get('languages')
  const web = byId.get('web')
  const data = byId.get('data')
  const cloud = byId.get('cloud-devops')
  const testing = byId.get('testing')

  if (core?.skills.includes('DSA')) {
    add([
      'How would you choose the right data structure for a problem where reads are frequent but writes are rare?',
      'How would you optimize search in sorted data beyond a simple linear scan?',
    ])
  }
  if (core?.skills.includes('OS')) {
    add(['Explain the difference between a process and a thread with a concrete example.'])
  }
  if (core?.skills.includes('DBMS')) {
    add(['What is normalization, and when would you deliberately denormalize a schema?'])
  }
  if (core?.skills.includes('Networks')) {
    add(['Explain the difference between TCP and UDP and when you would choose each.'])
  }

  if (languages) {
    add([
      `What features of ${formatList(languages.skills)} do you rely on most when solving interview problems?`,
      'Can you walk through how memory management works for your primary programming language?',
    ])
  }

  if (web?.skills.includes('React')) {
    add([
      'Explain different state management options in React and when you would use each.',
      'How do you optimize rendering performance in a React application with many interactive components?',
    ])
  }
  if (web?.skills.includes('Next.js')) {
    add(['What are the differences between client-side, server-side, and static rendering in Next.js?'])
  }
  if (web?.skills.includes('Node.js')) {
    add(['Explain the event loop in Node.js and how it handles concurrent requests.'])
  }
  if (web?.skills.includes('REST')) {
    add(['What makes a REST API truly RESTful, and how would you design one for a basic CRUD resource?'])
  }
  if (web?.skills.includes('GraphQL')) {
    add(['Compare REST and GraphQL and explain when you would choose one over the other.'])
  }

  if (data?.skills.includes('SQL')) {
    add(['Explain indexing in SQL, when it helps, and when it can hurt performance.'])
  }
  if (data && data.skills.length > 0) {
    add(['How would you design a relational schema for tracking student attempts across mock assessments?'])
  }

  if (cloud?.skills.length) {
    add(['Describe how you would deploy a small web application end-to-end on a cloud provider you know.'])
  }
  if (cloud?.skills.includes('Docker')) {
    add(['What problems does Docker solve, and how does it differ from a virtual machine?'])
  }
  if (cloud?.skills.includes('Kubernetes')) {
    add(['Explain the role of pods, services, and deployments in Kubernetes.'])
  }

  if (testing?.skills.length) {
    add(['Tell me about a bug you found and how you used tests or tools to isolate it.'])
  }
  if (testing?.skills.includes('Selenium') || testing?.skills.includes('Cypress') || testing?.skills.includes('Playwright')) {
    add(['How would you design a basic end-to-end test suite for a login flow?'])
  }

  const genericFallbacks = [
    'Walk through a recent technical challenge you faced and how you approached it.',
    'How do you make sure you are learning effectively between interviews?',
    'Tell me about a time you had to learn a new technology quickly for a project.',
  ]

  let i = 0
  while (questions.length < 10 && i < genericFallbacks.length) {
    add([genericFallbacks[i]])
    i += 1
  }

  return questions.slice(0, 10)
}

export function computeReadinessScore(
  jdText: string,
  company?: string,
  role?: string,
  matchedCategoryCount?: number,
): number {
  let score = 35

  const categories = Math.min(6, Math.max(0, matchedCategoryCount ?? 0))
  score += Math.min(30, categories * 5)

  if (company && company.trim().length > 0) {
    score += 10
  }
  if (role && role.trim().length > 0) {
    score += 10
  }
  if (jdText && jdText.length > 800) {
    score += 10
  }

  return Math.min(100, score)
}

function allDetectedSkills(skills: ExtractedSkills): string[] {
  const list: string[] = []
  for (const group of skills.groups) {
    for (const skill of group.skills) {
      if (!list.includes(skill)) {
        list.push(skill)
      }
    }
  }
  return list
}

export function initializeSkillConfidence(skills: ExtractedSkills): SkillConfidenceMap {
  const map: SkillConfidenceMap = {}
  for (const skill of allDetectedSkills(skills)) {
    map[skill] = 'practice'
  }
  return map
}

export function calculateScoreWithConfidence(
  baseScore: number,
  skills: ExtractedSkills,
  confidenceMap: SkillConfidenceMap,
): number {
  let score = baseScore
  const allSkills = allDetectedSkills(skills)

  for (const skill of allSkills) {
    const confidence = confidenceMap[skill] ?? 'practice'
    if (confidence === 'know') {
      score += 2
    } else {
      score -= 2
    }
  }

  if (Number.isNaN(score)) return baseScore
  return Math.max(0, Math.min(100, score))
}

function inferIndustry(companyName: string | undefined, jdText: string | undefined): string {
  const combined = `${companyName ?? ''} ${jdText ?? ''}`.toLowerCase()
  if (combined.includes('bank') || combined.includes('fintech') || combined.includes('finance')) {
    return 'Financial Services'
  }
  if (combined.includes('e-commerce') || combined.includes('retail')) {
    return 'E-commerce / Retail'
  }
  if (combined.includes('consulting')) {
    return 'Consulting'
  }
  if (combined.includes('health') || combined.includes('medtech')) {
    return 'Healthcare / MedTech'
  }
  return 'Technology Services'
}

function inferCompanySize(companyName: string | undefined): CompanySizeId {
  if (!companyName) return 'startup'
  const name = companyName.toLowerCase()
  const enterpriseNames = [
    'amazon',
    'google',
    'microsoft',
    'meta',
    'facebook',
    'apple',
    'tcs',
    'infosys',
    'wipro',
    'accenture',
    'cognizant',
    'ibm',
    'oracle',
    'capgemini',
  ]

  if (enterpriseNames.some((label) => name.includes(label))) {
    return 'enterprise'
  }

  const midHints = ['labs', 'solutions', 'systems', 'technologies', 'services']
  if (midHints.some((hint) => name.endsWith(hint))) {
    return 'mid'
  }

  return 'startup'
}

function sizeLabelFromId(id: CompanySizeId): string {
  if (id === 'startup') return 'Startup (< 200 employees)'
  if (id === 'mid') return 'Mid-size (200–2000 employees)'
  return 'Enterprise (2000+ employees)'
}

export function buildCompanyIntel(
  companyName: string | undefined,
  jdText: string | undefined,
  skills: ExtractedSkills | undefined,
): CompanyIntel | null {
  if (!companyName || !companyName.trim()) {
    return null
  }

  const cleanedName = companyName.trim()
  const industry = inferIndustry(cleanedName, jdText)
  const sizeId = inferCompanySize(cleanedName)
  const sizeLabel = sizeLabelFromId(sizeId)

  const hasDSA = !!skills?.groups.find((g) => g.id === 'core-cs' && g.skills.includes('DSA'))
  const hasWeb = !!skills?.groups.find((g) => g.id === 'web' && g.skills.length > 0)

  let hiringFocus: string
  if (sizeId === 'enterprise') {
    hiringFocus =
      'Structured hiring with emphasis on DSA, core CS fundamentals, and consistency across multiple rounds. Expect standardized online tests and rubric-driven interviews.'
  } else if (sizeId === 'startup') {
    hiringFocus =
      'Practical problem solving, ability to ship features end-to-end, and depth in the primary stack. Expect hands-on coding and project-style discussions.'
  } else {
    hiringFocus =
      'Balanced focus on fundamentals and day-to-day engineering skills. Expect a mix of problem solving, project walkthroughs, and culture alignment.'
  }

  if (hasWeb && sizeId !== 'enterprise') {
    hiringFocus += ' Frontend and backend ownership for your feature area will likely be important.'
  }
  if (hasDSA && sizeId !== 'startup') {
    hiringFocus += ' Strong performance on timed DSA questions can significantly de-risk the early rounds.'
  }

  return {
    name: cleanedName,
    industry,
    sizeId,
    sizeLabel,
    hiringFocus,
    demoNote: 'Demo Mode: Company intel generated heuristically.',
  }
}

export function buildRoundMapping(
  intel: CompanyIntel | null,
  skills: ExtractedSkills,
): RoundMappingRound[] {
  const size = intel?.sizeId ?? 'startup'
  const hasDSA = !!skills.groups.find((g) => g.id === 'core-cs' && g.skills.includes('DSA'))
  const hasWeb = !!skills.groups.find((g) => g.id === 'web' && g.skills.length > 0)

  if (size === 'enterprise') {
    const rounds: RoundMappingRound[] = []
    if (hasDSA) {
      rounds.push({
        label: 'Round 1: Online Test (Aptitude + DSA)',
        description: 'Timed coding questions plus basic aptitude or logical reasoning.',
        whyItMatters: 'This round filters for speed and accuracy under pressure before the interview panel invests time.',
      })
    } else {
      rounds.push({
        label: 'Round 1: Online Test / Screening',
        description: 'Mixture of objective questions on core CS, basic coding, and aptitude.',
        whyItMatters: 'Ensures a minimum bar on fundamentals before moving to deeper conversations.',
      })
    }
    rounds.push({
      label: 'Round 2: Technical (DSA + Core CS)',
      description: 'Problem solving using data structures and algorithms, plus questions on OS, DBMS, and Networks.',
      whyItMatters:
        'Checks whether you can apply textbook concepts to practical problems in an interview environment.',
    })
    rounds.push({
      label: 'Round 3: Tech + Projects discussion',
      description: 'Walkthrough of your projects, design decisions, and ownership areas.',
      whyItMatters:
        'Demonstrates how you work in real systems, not just on isolated problems, and how you communicate trade-offs.',
    })
    rounds.push({
      label: 'Round 4: HR / Managerial',
      description: 'Behavioral questions, alignment with company values, and basic logistics.',
      whyItMatters:
        'Ensures you can collaborate well with the team and are a long-term fit for the organization.',
    })
    return rounds
  }

  if (size === 'startup') {
    const rounds: RoundMappingRound[] = []
    if (hasWeb) {
      rounds.push({
        label: 'Round 1: Practical coding on stack',
        description: 'Implement a feature or small module using the technologies mentioned in the JD.',
        whyItMatters:
          'Shows that you can be productive quickly in a codebase that looks similar to their real product.',
      })
      rounds.push({
        label: 'Round 2: System and project discussion',
        description: 'Discuss architecture choices, trade-offs, and how you debug and ship features.',
        whyItMatters:
          'Checks whether you can reason about systems, not just write code, and handle ambiguity in requirements.',
      })
    } else {
      rounds.push({
        label: 'Round 1: Problem solving interview',
        description: 'Hands-on coding or whiteboard problem solving with a focus on clarity and reasoning.',
        whyItMatters:
          'Gives the team a quick signal on how you think, communicate, and approach unfamiliar problems.',
      })
      rounds.push({
        label: 'Round 2: Technical deep dive',
        description: 'Conversation around your strongest skills and recent projects.',
        whyItMatters:
          'Shows whether you can take ownership of an area, understand details, and still keep the bigger picture in mind.',
      })
    }
    rounds.push({
      label: 'Round 3: Culture / founder conversation',
      description: 'Informal discussion about expectations, working style, and long-term goals.',
      whyItMatters:
        'Startups optimize heavily for trust and culture fit because teams are small and collaboration is tight.',
    })
    return rounds
  }

  // mid-size default
  return [
    {
      label: 'Round 1: Online assessment',
      description: 'Combination of MCQs and coding questions on core topics from the JD.',
      whyItMatters: 'Acts as a scalable filter before scheduling live interview time with engineers.',
    },
    {
      label: 'Round 2: Technical interview',
      description: 'DSA, core CS, and applied questions aligned to the team you are being considered for.',
      whyItMatters: 'Confirms that your skills match the expectations of the immediate team.',
    },
    {
      label: 'Round 3: Project / team fit',
      description: 'Discussion around projects, collaboration style, and how you handle feedback.',
      whyItMatters: 'Checks both your technical depth and how you operate as part of a team.',
    },
  ]
}



