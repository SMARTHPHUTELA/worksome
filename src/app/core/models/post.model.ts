export type Mood = 'funny' | 'relatable' | 'savage' | 'wholesome' | 'cursed';
export type Team = 'Engineering' | 'Design' | 'Product' | 'QA' | 'DevOps' | 'Marketing';

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  team: Team;
  title?: string;
  body: string;
  tags: string[];
  mood: Mood;
  createdAt: string;   // ISO string
  updatedAt: string;   // ISO string
  likeCount: number;
  isDeleted: boolean;
}