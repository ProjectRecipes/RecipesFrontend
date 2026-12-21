/** What can be reported (same values as the backend enum). */
export type ReportTargetType = 'RECIPE' | 'COMMENT' | 'IMAGE';

export type ReportStatus = 'NEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

/** A report of inappropriate content, as returned by the backend (US-9). */
export interface Report {
  id: number;
  reporterUsername: string;
  targetType: ReportTargetType;
  targetId: number;
  /** Recipe title for reported recipes; empty for comments and images. */
  targetTitle: string | null;
  reason: string;
  status: ReportStatus;
  rejectionReason: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

/** Data the user sends when reporting content. */
export interface NewReport {
  targetType: ReportTargetType;
  targetId: number;
  reason: string;
}

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  NEW: 'New',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
};

export const REPORT_TARGET_LABELS: Record<ReportTargetType, string> = {
  RECIPE: 'Recipe',
  COMMENT: 'Comment',
  IMAGE: 'Image',
};
