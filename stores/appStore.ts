import { create } from 'zustand';
import { persist, StateStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import { CustomCountdown } from '../types';
import { Reminder } from '../components/ReminderModal';

type Page = 'home' | 'wishlist' | 'scheduler' | 'tracking' | 'gomycode' | 'books' | 'projects' | 'habits' | 'reminders' | 'settings';
type TrackingSubTab = 'gomycode' | 'books' | 'projects' | 'habits';

// Custom storage object
const indexedDBStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await get(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await set(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await del(name);
  },
}

interface AppState {
  currentPage: Page;
  trackingSubTab: TrackingSubTab;
  customCountdowns: CustomCountdown[];
  reminders: Reminder[];
  mainCountdownTargetDate: string;
  notificationPermission: NotificationPermission;
  isAudioContextStarted: boolean;
  isHistoryModalOpen: boolean;
  isFormModalOpen: boolean;
  isGoalSettingModalOpen: boolean;
  isCustomCountdownModalOpen: boolean;
  isAllNotesModalOpen: boolean;
  isCalendarModalOpen: boolean;
  isCalculatorModalOpen: boolean;
  isReminderModalOpen: boolean;
  reminderToEdit: Reminder | null;
  setCurrentPage: (page: Page, subTab?: TrackingSubTab) => void;
  addCustomCountdown: (name: string, targetDate: string) => void;
  deleteCustomCountdown: (id: number) => void;
  addReminder: (reminder: Reminder) => void;
  updateReminder: (reminder: Reminder) => void;
  deleteReminder: (id: string) => void;
  toggleReminderActive: (id: string) => void;
  setMainCountdownTargetDate: (date: string) => void;
  setNotificationPermission: (permission: NotificationPermission) => void;
  setIsAudioContextStarted: (started: boolean) => void;
  openModal: (modal: keyof AppState) => void;
  closeModals: () => void;
  setReminderToEdit: (reminder: Reminder | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentPage: 'home',
      trackingSubTab: 'gomycode',
      customCountdowns: [],
      reminders: [],
      mainCountdownTargetDate: "2025-10-31T00:00:00",
      notificationPermission: 'default',
      isAudioContextStarted: false,
      isHistoryModalOpen: false,
      isFormModalOpen: false,
      isGoalSettingModalOpen: false,
      isCustomCountdownModalOpen: false,
      isAllNotesModalOpen: false,
      isCalendarModalOpen: false,
      isCalculatorModalOpen: false,
      isReminderModalOpen: false,
      reminderToEdit: null,
      setCurrentPage: (page, subTab) =>
        set((state) => {
          if (['gomycode', 'books', 'projects', 'habits'].includes(page)) {
            return { currentPage: page, trackingSubTab: page as TrackingSubTab };
          }
          if (page === 'tracking' && subTab) {
            return { currentPage: page, trackingSubTab: subTab };
          }
          return { currentPage: page };
        }),
      addCustomCountdown: (name, targetDate) =>
        set((state) => {
          const newCountdown: CustomCountdown = {
            id: Date.now(),
            name,
            targetDate,
          };
          return { customCountdowns: [...state.customCountdowns, newCountdown] };
        }),
      deleteCustomCountdown: (id) =>
        set((state) => ({
          customCountdowns: state.customCountdowns.filter(c => c.id !== id),
        })),
      addReminder: (reminder) =>
        set((state) => ({
          reminders: [...state.reminders, reminder],
        })),
      updateReminder: (reminder) =>
        set((state) => ({
          reminders: state.reminders.map(r => r.id === reminder.id ? reminder : r),
        })),
      deleteReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.filter(r => r.id !== id),
        })),
      toggleReminderActive: (id) =>
        set((state) => ({
          reminders: state.reminders.map(r =>
            r.id === id ? { ...r, isActive: !r.isActive } : r
          ),
        })),
      setMainCountdownTargetDate: (date) => set({ mainCountdownTargetDate: date }),
      setNotificationPermission: (permission) => set({ notificationPermission: permission }),
      setIsAudioContextStarted: (started) => set({ isAudioContextStarted: started }),
      openModal: (modal) => set({ [modal]: true } as any),
      closeModals: () =>
        set({
          isHistoryModalOpen: false,
          isFormModalOpen: false,
          isGoalSettingModalOpen: false,
          isCustomCountdownModalOpen: false,
          isAllNotesModalOpen: false,
          isCalendarModalOpen: false,
          isCalculatorModalOpen: false,
          isReminderModalOpen: false,
          reminderToEdit: null,
        }),
      setReminderToEdit: (reminder) => set({ reminderToEdit: reminder }),
    }),
    {
      name: 'pwst-app-storage',
      storage: indexedDBStorage,
    }
  )
);
