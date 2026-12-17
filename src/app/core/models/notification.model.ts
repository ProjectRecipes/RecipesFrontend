export type NotificationType =
  | 'REPORT_CREATED'
  | 'REPORT_RESOLVED'
  | 'CATEGORY_PROPOSAL_CREATED'
  | 'CATEGORY_PROPOSAL_RESOLVED'
  | 'PANTRY_ITEM_EXPIRING'
  | 'SHOPPING_REMINDER';

export type NotificationTargetType =
  | 'RECIPE'
  | 'COMMENT'
  | 'REPORT'
  | 'CATEGORY_PROPOSAL'
  | 'SHOPPING_LIST'
  | 'PANTRY_ITEM';

/** Notification of the logged-in user, as returned by the backend (US-14). */
export interface AppNotification {
  id: number;
  type: NotificationType;
  message: string;
  read: boolean;
  targetType: NotificationTargetType | null;
  targetId: number | null;
  createdAt: string;
}
