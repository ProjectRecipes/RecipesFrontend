import { Report, ReportStatus } from '../../../core/models/report.model';

/** Preview of the reported content; `available` is false when it was removed. */
export interface ReportedContent {
  available: boolean;
  /** Recipe title (for a comment: the recipe it belongs to). */
  title: string | null;
  /** Comment text. */
  text: string | null;
  authorUsername: string | null;
  imageUrl: string | null;
  recipeId: number | null;
}

/** A report together with the reported content (US-9.1). */
export interface ReportDetails {
  report: Report;
  content: ReportedContent;
}

/** What the administrator decided in the review dialog. */
export type ReportDecision =
  | { type: 'accept'; removeContent: boolean }
  | { type: 'reject'; rejectionReason: string };

/** Filter in the reports table: active reports wait for a decision, processed ones were accepted or rejected. */
export type ReportView = 'active' | 'processed' | 'all';

export const REPORT_VIEW_STATUSES: Record<ReportView, ReportStatus[]> = {
  active: ['NEW'],
  processed: ['ACCEPTED', 'REJECTED'],
  all: [],
};
