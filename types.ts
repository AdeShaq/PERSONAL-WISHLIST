// A new, specific type for notes attached to wishlist items
export interface WishlistItemNote {
  id: number;
  text: string;
  color: string;
}

// A specific type for the status of a wishlist item
export type WishlistItemStatus = 'active' | 'ticked_off' | 'deleted' | 'hidden';

// Corrected WishlistItem to match the data in constant.ts and component usage
export interface WishlistItem {
  id: number;
  name: string;
  price: string; // The formatted price string, e.g., "₦1,400,000"
  priceNgn: number;
  priceUsd: number;
  jijiUrl: string;
  resellerUrl: string;
  resellerName: string;
  image: string;
  description: string;
  status: WishlistItemStatus;
  notes: WishlistItemNote[];
}

// Corrected SavingsRecord to include details for the history modal
export interface SavingsRecord {
  id: number;
  date: string; // ISO string
  type: 'add' | 'remove';
  originalAmount: number;
  originalCurrency: 'NGN' | 'USD';
  amount: number; // The NGN-equivalent amount
  exchangeRateUsed?: number; // Optional for backward compatibility
}


export interface CustomCountdown {
  id: number;
  name: string;
  targetDate: string; // YYYY-MM-DD
}

// A specific type for schedule categories
export type ScheduleCategory = 'Routine' | 'Personal Growth' | 'Fitness' | 'Coding' | 'Creative';

// Corrected TimeBlock to match scheduler components and constant.ts
export interface TimeBlock {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  category: ScheduleCategory;
  isCompleted?: boolean;
  description?: string;
}

// Corrected IndividualGoal to match the tracker component
export interface IndividualGoal {
  id: string;
  name: string;
  progress: number;
  target: number;
  unit: string;
  completed: boolean;
  // date and amount from the old type are not used
}

// Corrected AggregatedWeeklyGoal to match the data structure from calculateWeeklyTargets
export interface AggregatedWeeklyGoal {
  id:string;
  title: string;
  category: ScheduleCategory;
  currentProgress: number;
  targetProgress: number;
  unit: string;
}

export interface ModuleProgressRecord {
  date: string; // ISO string
  progressAdded: number; // The amount of progress added in this record
  newTotalProgress: number; // The new total progress after this update
}

// Corrected GOMYCODEModule to make progressHistory optional as it's added dynamically
export interface GOMYCODEModule {
  id: string;
  name: string;
  progress: number; // 0-100
  progressHistory?: ModuleProgressRecord[]; // To track individual progress updates
}

// Corrected Book to match the BookTracker component
export interface Book {
  id: string;
  title: string;
  author: string;
  currentPage: number; // Was 'pagesRead'
  totalPages: number;
  coverImage?: string; // Added optional coverImage
  // 'isCompleted' is derived from currentPage and totalPages, not stored
}

export type ProjectStatus = 'pending' | 'in-progress' | 'completed';

export interface ProjectTask {
  id: string;
  description: string;
  status: ProjectStatus;
  createdAt: string; // ISO string
}

// Corrected Habit to match the HabitTracker component's logic
export interface Habit {
  id: string;
  name: string;
  completionDates: string[]; // Stores completion history instead of streak/lastCompleted
}

// This is a generic Category type, potentially for future use.
// Schedule-related components use the 'ScheduleCategory' type above.
export interface Category {
  id: string;
  name: string;
  color: string; // Hex color code
}

// This is a generic Note type, potentially for future use.
// Wishlist items use the 'WishlistItemNote' type above.
export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO string
  category: string; // Category name
}