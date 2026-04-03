export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string;
  columns: Column[];
  createdAt: string;
}

export interface Column {
  id: string;
  title: 'todo' | 'inprogress' | 'done';
  cardIds: string[];
}

export type ColumnTitle = Column['title'];
