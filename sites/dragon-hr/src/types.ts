import type { LeaveType } from './data'
import type { Ruling, Submission } from './rulings'

export type PageKey = 'overview' | 'leave' | 'hoard' | 'review' | 'complaints' | 'org' | 'inbox'

export interface Req {
  id: string
  sub: Submission
  summary: string
  submittedAt: number
  /** 0..3 while in the approval flow, 4 once the Council has ruled. */
  stage: number
  ruling?: Ruling
  notified?: boolean
  read?: boolean
}

export interface PortalProps {
  balances: Record<LeaveType, number>
  requests: Req[]
  onSubmit: (sub: Submission) => void
  go: (page: PageKey) => void
}
