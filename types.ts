export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  savedAmount: number;
  isAchieved: boolean;
}

export interface SavingsRecord {
  id: string;
  amount: number;
  date: string; // ISO string
}

export interface CustomCountdown {
  name: string;
  targetDate: string; // YYYY-MM-DD
}

export interface TimeBlock {
  startTime: string;
  endTime: string;
  activity: string;
}

export interface IndividualGoal {
  date: string; // ISO string
  amount: number;
}

export interface AggregatedWeeklyGoal {
  id: string;
  description: string;
  target: number;
  unit: string;
  category: string;
  currentProgress: number;
  individualGoals: IndividualGoal[];
  createdAt: string; // ISO string
}

export interface ModuleProgressRecord {
  date: string; // ISO string
  progressAdded: number; // The amount of progress added in this record
  newTotalProgress: number; // The new total progress after this update
}

export interface GOMYCODEModule {
  id: string;
  name: string;
  progress: number; // 0-100
  progressHistory: ModuleProgressRecord[]; // To track individual progress updates
}

export interface Book {
  id: string;
  title: string;
  author: string;
  pagesRead: number;
  totalPages: number;
  isCompleted: boolean;
}

export type ProjectStatus = 'pending' | 'in-progress' | 'completed';

export interface ProjectTask {
  id: string;
  description: string;
  status: ProjectStatus;
  createdAt: string; // ISO string
}

export interface Habit {
  id: string;
  name: string;
  frequency: string; // e.g., "Daily", "Weekly"
  streak: number;
  lastCompleted: string | null; // ISO string
}

export interface Category {
  id: string;
  name: string;
  color: string; // Hex color code
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO string
  category: string; // Category name
}
