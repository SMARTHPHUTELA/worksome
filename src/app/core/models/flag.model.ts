export type FlagReason = 'spam' | 'offensive' | 'irrelevant' | 'other';
export type FlagStatus = 'pending' | 'reviewed' | 'dismissed';

export interface Flag {
  id: string;
  userId: string;
  postId: string;
  reason: FlagReason;
  status: FlagStatus;
  createdAt: string;
}