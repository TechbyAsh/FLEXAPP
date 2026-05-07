export interface Habit {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  frequency: 'daily' | 'weekly' | 'custom';
  targetDays?: number[];
  reminderTime?: string;
  category: 'fitness' | 'nutrition' | 'wellness' | 'custom';
  createdAt: string;
  isActive: boolean;
}

export interface HabitCompletion {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  notes?: string;
  mood?: 'great' | 'good' | 'neutral' | 'poor';
}

export interface HabitStreak {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string;
}

export interface HabitStats {
  habitId: string;
  totalCompletions: number;
  completionRate: number;
  weeklyAverage: number;
  monthlyAverage: number;
}
