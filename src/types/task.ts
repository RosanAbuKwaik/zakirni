export type TaskPriority = 'urgent' | 'important' | 'later';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: Date;
  dueTime?: string;
  completed: boolean;
  createdAt: Date;
  points: number;
}

export interface UserStats {
  totalPoints: number;
  completedToday: number;
  streak: number;
  level: number;
}
