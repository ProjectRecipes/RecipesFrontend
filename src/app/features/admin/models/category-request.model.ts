export type CategoryRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'ALTERNATIVE_SUGGESTED';

/** Request for a new ingredient category, as returned by the backend (US-3.3). */
export interface CategoryRequest {
  id: number;
  proposerUsername: string;
  itemName: string;
  proposedCategoryName: string;
  explanation: string | null;
  status: CategoryRequestStatus;
  suggestedCategoryName: string | null;
  adminResponse: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

/** Administrator's decision sent to the backend. */
export interface CategoryRequestDecision {
  adminResponse: string | null;
  categoryId?: number;
}

export type DecisionType = 'accept' | 'reject' | 'alternative';

export const STATUS_LABELS: Record<CategoryRequestStatus, string> = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  ALTERNATIVE_SUGGESTED: 'Alternative suggested',
};
