export type NodeType = 'trigger' | 'ai' | 'condition' | 'action' | 'memory'

export type Intent =
  | 'faq'
  | 'complaint'
  | 'booking'
  | 'pricing'
  | 'general'
  | 'lead'
  | 'email_inquiry'
  | 'email_complaint'
  | 'email_partnership'
  | 'social_product'
  | 'social_promo'
  | 'social_education'
  | 'wa_new_user'
  | 'wa_order_status'
  | 'wa_product_inquiry'
  | 'wa_complaint'
  | 'wa_escalate'

export interface WorkflowNode {
  id: string
  type: NodeType
  label: string
  description?: string
  config?: Record<string, string>
}

export interface WorkflowEdge {
  id: string
  source: string
  target: string
  label?: string
}

export interface WorkflowTemplate {
  id: string
  name: string
  moduleId: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

export interface ExecutionStep {
  nodeId: string
  nodeLabel: string
  nodeType: NodeType
  message: string
  explanation?: string
  timestamp: number
}

export interface ExecutionResult {
  steps: ExecutionStep[]
  output: string
  intent: Intent
  metadata?: Record<string, unknown>
}

export interface LessonSlide {
  title: string
  content: string
  example?: string
  tip?: string
}

export interface ModuleDefinition {
  id: string
  title: string
  subtitle: string
  description: string
  icon: string
  businessExample: string
  lessons: LessonSlide[]
  sampleInputs: string[]
  workflowTemplateId: string
}

export interface ModuleProgress {
  lessonCompleted: boolean
  simulatorCompleted: boolean
  templateViewed: boolean
  quizPassed: boolean
}

export type ProgressState = Record<string, ModuleProgress>

export function getModuleProgressPercent(progress: ModuleProgress): number {
  let count = 0
  if (progress.lessonCompleted) count++
  if (progress.simulatorCompleted) count++
  if (progress.templateViewed) count++
  if (progress.quizPassed) count++
  return Math.round((count / 4) * 100)
}

export function isModuleComplete(progress: ModuleProgress): boolean {
  return (
    progress.lessonCompleted &&
    progress.simulatorCompleted &&
    progress.templateViewed &&
    progress.quizPassed
  )
}

// ============================================================
// GAMIFICATION TYPES
// ============================================================

export type LevelName = 'Pemula' | 'Penjelajah' | 'Praktisi' | 'Ahli' | 'Master'

export interface LevelDefinition {
  name: LevelName
  minXP: number
  maxXP: number
  color: string
  bgClass: string
  textClass: string
}

export type BadgeId =
  | 'first-module'
  | 'chatbot-faq-done'
  | 'email-auto-done'
  | 'lead-capture-done'
  | 'scheduling-done'
  | 'social-content-done'
  | 'whatsapp-bot-done'
  | 'wizard-done'
  | 'playground-used'
  | 'all-modules-done'
  | 'all-quizzes-done'

export interface BadgeDefinition {
  id: BadgeId
  title: string
  description: string
  icon: string
}

export interface EarnedBadge {
  badgeId: BadgeId
  earnedAt: number
}

// ============================================================
// QUIZ TYPES
// ============================================================

export interface QuizOption {
  id: 'A' | 'B' | 'C' | 'D'
  text: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: QuizOption[]
  correctId: 'A' | 'B' | 'C' | 'D'
  explanation: string
}

export interface ModuleQuiz {
  moduleId: string
  questions: QuizQuestion[]
}
