import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { IndividualGoal, GOMYCODEModule, Book, ProjectTask, ProjectStatus, Habit } from '../types';
import { initialGOMYCODEModules } from '../constants';

interface TrackingState {
  individualGoals: IndividualGoal[];
  gomycodeModules: GOMYCODEModule[];
  books: Book[];
  projectTasks: ProjectTask[];
  habits: Habit[];
  addIndividualGoal: (goal: Omit<IndividualGoal, 'id' | 'completed'>) => void;
  updateIndividualGoal: (updatedGoal: IndividualGoal) => void;
  deleteIndividualGoal: (id: string) => void;
  toggleGomycodeModule: (id: string) => void;
  addBook: (book: Omit<Book, 'id'>) => void;
  updateBook: (updatedBook: Book) => void;
  deleteBook: (id: string) => void;
  addProjectTask: (description: string, status: ProjectStatus) => void;
  updateProjectTask: (updatedTask: ProjectTask) => void;
  deleteProjectTask: (id: string) => void;
  clearAllProjectTasks: () => void;
  addHabit: (name: string) => void;
  toggleHabitDay: (habitId: string, date: string) => void;
  deleteHabit: (id: string) => void;
  resetTracking: () => void;
}

const emptyIndividualGoals: IndividualGoal[] = [];
const emptyBooks: Book[] = [];
const emptyProjectTasks: ProjectTask[] = [];
const emptyHabits: Habit[] = [];

export const useTrackingStore = create<TrackingState>()(
  persist(
    (set) => ({
      individualGoals: emptyIndividualGoals,
      gomycodeModules: initialGOMYCODEModules,
      books: emptyBooks,
      projectTasks: emptyProjectTasks,
      habits: emptyHabits,
      addIndividualGoal: (goal) =>
        set((state) => ({
          individualGoals: [...state.individualGoals, { ...goal, id: `goal-${Date.now()}`, completed: false }],
        })),
      updateIndividualGoal: (updatedGoal) =>
        set((state) => ({
          individualGoals: state.individualGoals.map((g) => (g.id === updatedGoal.id ? updatedGoal : g)),
        })),
      deleteIndividualGoal: (id) =>
        set((state) => ({
          individualGoals: state.individualGoals.filter((g) => g.id !== id),
        })),
      toggleGomycodeModule: (id) =>
        set((state) => ({
          gomycodeModules: state.gomycodeModules.map(module =>
            module.id === id
              ? { ...module, progress: module.progress === 100 ? 0 : 100 }
              : module
          ),
        })),
      addBook: (book) =>
        set((state) => ({
          books: [...state.books, { ...book, id: `book-${Date.now()}` }],
        })),
      updateBook: (updatedBook) =>
        set((state) => ({
          books: state.books.map(book => (book.id === updatedBook.id ? updatedBook : book)),
        })),
      deleteBook: (id) =>
        set((state) => ({
          books: state.books.filter(book => book.id !== id),
        })),
      addProjectTask: (description, status) =>
        set((state) => ({
          projectTasks: [...state.projectTasks, { id: `task-${Date.now()}`, description, status, createdAt: new Date().toISOString() }],
        })),
      updateProjectTask: (updatedTask) =>
        set((state) => ({
          projectTasks: state.projectTasks.map(task => (task.id === updatedTask.id ? updatedTask : task)),
        })),
      deleteProjectTask: (id) =>
        set((state) => ({
          projectTasks: state.projectTasks.filter(task => task.id !== id),
        })),
      clearAllProjectTasks: () => set({ projectTasks: [] }),
      addHabit: (name) =>
        set((state) => ({
          habits: [...state.habits, { id: `habit-${Date.now()}`, name, completionDates: [] }],
        })),
      toggleHabitDay: (habitId, date) =>
        set((state) => ({
          habits: state.habits.map(habit => {
            if (habit.id === habitId) {
              const updatedCompletionDates = habit.completionDates.includes(date)
                ? habit.completionDates.filter((d: string) => d !== date)
                : [...habit.completionDates, date].sort();
              return { ...habit, completionDates: updatedCompletionDates };
            }
            return habit;
          }),
        })),
      deleteHabit: (id) =>
        set((state) => ({
          habits: state.habits.filter(habit => habit.id !== id),
        })),
      resetTracking: () =>
        set({
          individualGoals: emptyIndividualGoals,
          gomycodeModules: initialGOMYCODEModules,
          books: emptyBooks,
          projectTasks: emptyProjectTasks,
          habits: emptyHabits,
        }),
    }),
    {
      name: 'pwst-tracking-storage',
    }
  )
);
