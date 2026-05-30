export type SortOrder = 'newest' | 'oldest';

export interface Preferences {
  userId: string;
  sortOrder: SortOrder;
  filterTeam: string[];
  filterMoods: string[];
  filterTags: string[];
  savedOnly: boolean;
  likedOnly: boolean;
}