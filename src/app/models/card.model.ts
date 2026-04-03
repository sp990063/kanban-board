export interface Card {
  id: string;
  projectId: string;
  columnId: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  comments: Comment[];
  createdAt: string;
}

export interface Comment {
  id: string;
  cardId: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export type Priority = Card['priority'];
