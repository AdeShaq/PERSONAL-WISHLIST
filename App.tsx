import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { wishlistItems as initialWishlistItems, NGN_TO_USD_RATE, bootcampDaySchedule, focusDaySchedule, calculateWeeklyTargets, initialGOMYCODEModules } from './constants';
import { WishlistItem, SavingsRecord, CustomCountdown, TimeBlock, AggregatedWeeklyGoal, IndividualGoal, GOMYCODEModule, Book, ProjectTask, ProjectStatus, Habit, Category } from './types';
import WishlistItemCard from './components/WishlistItemCard';
import ItemDetailsModal from './components/ItemDetailsModal';
import SavingsTracker from './components/SavingsTracker';
import Countdown from './components/Countdown';
import SavingsHistoryModal from './components/SavingsHistoryModal';
import ItemFormModal from './components/AddItemModal';
import RealTimeClock from './components/RealTimeClock';
import QuickNavigation from './components/QuickNavigation';
import ArchiveList from './components/ArchiveList';
import GoalSettingModal from './components/GoalSettingModal';
import CustomCountdownModal from './components/CustomCountdownModal';
import AllNotesModal from './components/AllNotesModal';
import CalendarModal from './components/CalendarModal';
import LoadingScreen from './components/LoadingScreen';
import Dashboard from './components/Dashboard';
import Scheduler from './components/Scheduler';
import GOMYCODETracker from './components/GOMYCODETracker';
import BookTracker from './components/BookTracker';
import ProjectTracker from './components/ProjectTracker';
import HabitTracker from './components/HabitTracker';
import Settings from './components/Settings'; // Import the new Settings component
import CurrentBlockModal from './components/CurrentBlockModal'; // Import the new CurrentBlockModal
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import * as Tone from 'tone'; // Import Tone.js

gsap.registerPlugin(ScrollToPlugin);

// Initial empty data for new features, will be populated by user or localStorage
const emptyIndividualGoals: IndividualGoal[] = [];
const emptyBooks: Book[] = [];
const emptyProjectTasks: ProjectTask[] = [];
const emptyHabits: Habit[] = [];

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'wishlist' | 'scheduler' | 'tracking' | 'settings'>('dashboard');
  const [trackingSubTab, setTrackingSubTab] = useState<'gomycode' | 'books' | 'projects' | 'habits'>('gomycode');

  // Existing states and their localStorage initialization
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    try {
      const savedWishlist = localStorage.getItem('wishlistItems');
      const parsedWishlist = savedWishlist ? JSON.parse(savedWishlist) : initialWishlistItems;
      return parsedWishlist.map((item: WishlistItem) => ({
        ...item,
        status: item.status || 'active',
        notes: item.notes || [],
      }));
    } catch (error) {
      console.error("Error parsing wishlist from localStorage", error);
      return initialWishlistItems.map(item => ({ ...item, status: 'active', notes: [] }));
    }
  });

  const [savedAmount, setSavedAmount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('savedAmount');
      return saved ? JSON.parse(saved) : 0;
    } catch (error) {
      console.error("Error parsing savedAmount from localStorage", error);
      return 0;
    }
  });

  const [savingsHistory, setSavingsHistory] = useState<SavingsRecord[]>(() => {
    try {
      const history = localStorage.getItem('savingsHistory');
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error("Error parsing savingsHistory from localStorage", error);
      return [];
    }
  });

  const [customCountdowns, setCustomCountdowns] = useState<CustomCountdown[]>(() => {
    try {
      const savedCountdowns = localStorage.getItem('customCountdowns');
      return savedCountdowns ? JSON.parse(savedCountdowns) : [];
    } catch (error) {
      console.error("Error parsing customCountdowns from localStorage", error);
      return [];
    }
  });

  // NEW FEATURE STATES: Initialize from localStorage or empty arrays
  // Scheduler Data Management
  const [selectedScheduleType, setSelectedScheduleType] = useState<'bootcamp' | 'focus'>(() => {
    const savedType = localStorage.getItem('selectedScheduleType');
    if (savedType === 'bootcamp' || savedType === 'focus') {
      return savedType;
    }
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    return (dayOfWeek >= 1 && dayOfWeek <= 3) ? 'bootcamp' : 'focus';
  });

  const [bootcampTimeBlocks, setBootcampTimeBlocks] = useState<TimeBlock[]>(() => {
    try {
      const savedBlocks = localStorage.getItem('bootcampTimeBlocks');
      return savedBlocks ? JSON.parse(savedBlocks) : bootcampDaySchedule;
    } catch (error) {
      console.error("Error parsing bootcampTimeBlocks from localStorage", error);
      return bootcampDaySchedule;
    }
  });

  const [focusTimeBlocks, setFocusTimeBlocks] = useState<TimeBlock[]>(() => {
    try {
      const savedBlocks = localStorage.getItem('focusTimeBlocks');
      return savedBlocks ? JSON.parse(savedBlocks) : focusDaySchedule;
    } catch (error) {
      console.error("Error parsing focusTimeBlocks from localStorage", error);
      return focusDaySchedule;
    }
  });

  // Memoize the current set of time blocks being used by the scheduler
  const timeBlocks = useMemo(() => {
    return selectedScheduleType === 'bootcamp' ? bootcampTimeBlocks : focusTimeBlocks;
  }, [selectedScheduleType, bootcampTimeBlocks, focusTimeBlocks]);


  // Aggregated Weekly Goals (calculated from schedule)
  const [weeklyGoals, setWeeklyGoals] = useState<AggregatedWeeklyGoal[]>(() => {
    try {
      const savedWeeklyGoals = localStorage.getItem('weeklyGoals');
      const calculatedTargets = calculateWeeklyTargets();
      if (savedWeeklyGoals) {
        const parsedSavedGoals: AggregatedWeeklyGoal[] = JSON.parse(savedWeeklyGoals);
        // Merge saved progress with newly calculated targets
        return calculatedTargets.map(calcGoal => {
          const savedGoal = parsedSavedGoals.find(sg => sg.id === calcGoal.id);
          return {
            ...calcGoal,
            currentProgress: savedGoal ? savedGoal.currentProgress : 0
          };
        });
      } else {
        return calculatedTargets;
      }

    } catch (error) {
      console.error("Error parsing weeklyGoals from localStorage", error);
      return calculateWeeklyTargets();
    }
  });

  // Individual Goals
  const [individualGoals, setIndividualGoals] = useState<IndividualGoal[]>(() => {
    try {
      const savedIndividualGoals = localStorage.getItem('individualGoals');
      return savedIndividualGoals ? JSON.parse(savedIndividualGoals) : emptyIndividualGoals;
    } catch (error) {
      console.error("Error parsing individualGoals from localStorage", error);
      return emptyIndividualGoals;
    }
  });

  // GOMYCODE Modules State
  const [gomycodeModules, setGomycodeModules] = useState<GOMYCODEModule[]>(() => {
    const savedModules = localStorage.getItem('gomycodeModules');
    return savedModules ? JSON.parse(savedModules) : initialGOMYCODEModules;
  });

  // GOMYCODE Toggle Handler
  const handleToggleGomycodeModule = useCallback((id: string) => {
    setGomycodeModules(prevModules => {
      const updatedModules = prevModules.map(module => {
        if (module.id === id) {
          return { ...module, progress: module.progress === 100 ? 0 : 100 };
        }
        return module;
      });
      localStorage.setItem('gomycodeModules', JSON.stringify(updatedModules));
      return updatedModules;
    });
  }, []);

  const [books, setBooks] = useState<Book[]>(() => {
    try {
      const savedBooks = localStorage.getItem('books');
      return savedBooks ? JSON.parse(savedBooks) : emptyBooks;
    } catch (error) {
      console.error("Error parsing books from localStorage", error);
      return emptyBooks;
    }
  });

  // Project Tasks State
  const [projectTasks, setProjectTasks] = useState<ProjectTask[]>(() => {
    try {
      const savedTasks = localStorage.getItem('projectTasks');
      return savedTasks ? JSON.parse(savedTasks) : emptyProjectTasks;
    } catch (error) {
      console.error("Error parsing projectTasks from localStorage", error);
      return emptyProjectTasks;
    }
  });

  // Project Task Handlers
  const handleAddProjectTask = useCallback((description: string, status: ProjectStatus) => {
    setProjectTasks(prev => [...prev, { id: `task-${Date.now()}`, description, status, createdAt: new Date().toISOString() }]);
  }, []);

  const handleUpdateProjectTask = useCallback((updatedTask: ProjectTask) => {
    setProjectTasks(prev =>
      prev.map(task => (task.id === updatedTask.id ? updatedTask : task))
    );
  }, []);

  const handleDeleteProjectTask = useCallback((id: string) => {
    setProjectTasks(prev => prev.filter(task => task.id !== id));
  }, []);

  const handleClearAllProjectTasks = useCallback(() => {
    setProjectTasks([]);
    localStorage.removeItem('projectTasks');
  }, []);

  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const savedHabits = localStorage.getItem('habits');
      const parsedHabits = savedHabits ? JSON.parse(savedHabits) : emptyHabits;
      return parsedHabits.map((habit: Habit) => ({
        ...habit,
        completionDates: (habit as any).completionDates || [],
      }));
    } catch (error) {
      console.error("Error parsing habits from localStorage", error);
      return emptyHabits;
    }
  });

  const [selectedItem, setSelectedItem] = useState<WishlistItem | null>(null);
  const [itemToEdit, setItemToEdit] = useState<WishlistItem | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isGoalSettingModalOpen, setIsGoalSettingModalOpen] = useState(false);
  const [isCustomCountdownModalOpen, setIsCustomCountdownModalOpen] = useState(false);
  const [isAllNotesModalOpen, setIsAllNotesModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  // State for the Current Block Modal
  const [showCurrentBlockModal, setShowCurrentBlockModal] = useState(false);
  const [currentBlockDetails, setCurrentBlockDetails] = useState<TimeBlock | null>(null);


  // Main countdown target date (now explicitly managed)
  const [mainCountdownTargetDate, setMainCountdownTargetDate] = useState("2025-10-31T00:00:00");

  // Alarm states
  const [enableAlarms, setEnableAlarms] = useState<boolean>(() => {
    const saved = localStorage.getItem('enableAlarms');
    return saved ? JSON.parse(saved) : true; // Default to true
  });
  const [hardStopAlarmSound, setHardStopAlarmSound] = useState<string>(() => {
    return localStorage.getItem('hardStopAlarmSound') || 'default';
  });
  const [transitionAlarmSound, setTransitionAlarmSound] = useState<string>(() => {
    return localStorage.getItem('transitionAlarmSound') || 'default';
  });
  const [transitionAlarmMinutes, setTransitionAlarmMinutes] = useState<number>(() => {
    const saved = localStorage.getItem('transitionAlarmMinutes');
    return saved ? parseInt(saved, 10) : 5; // Default to 5 minutes
  });

  // State to track if AudioContext has been started
  const [isAudioContextStarted, setIsAudioContextStarted] = useState(false);
  // State to track notification permission
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => {
    if ('Notification' in window) {
      return Notification.permission;
    }
    return 'denied'; // Default to denied if Notifications not supported
  });


  // Keep track of fired alarms to prevent repeated firing within the same block
  const firedAlarmsRef = useRef<Set<string>>(new Set());

  // Function to play sound using Tone.js
  const playSound = useCallback((soundType: 'hardStop' | 'transition' | 'blockStart') => {
    if (!enableAlarms) return;

    // Ensure Tone.js is started (required for audio to play in browsers after user interaction)
    if (Tone.context.state !== 'running') {
      Tone.start().then(() => {
        setIsAudioContextStarted(true); // Mark as started
        let synth: Tone.Synth | Tone.MembraneSynth | Tone.PolySynth | null = null;

        if (soundType === 'hardStop') {
          synth = new Tone.Synth().toDestination();
          synth.triggerAttackRelease("C4", "8n"); // A short, distinct note
        } else if (soundType === 'transition') {
          synth = new Tone.MembraneSynth().toDestination();
          synth.triggerAttackRelease("C2", "16n"); // A shorter, lower pitched note
        } else if (soundType === 'blockStart') {
          synth = new Tone.PolySynth(Tone.Synth).toDestination();
          const now = Tone.now();
          synth.triggerAttackRelease(["C3", "E3", "G3"], "8n", now); // A pleasant chord for starting
        }

        // Dispose of the synth after it plays to prevent memory leaks
        if (synth) {
          Tone.Transport.scheduleOnce(() => {
            synth?.dispose();
          }, Tone.Transport.currentTime + 1); // Dispose after 1 second
        }
      }).catch(e => console.error("Failed to start Tone.js AudioContext:", e));
    } else {
      // If context is already running, just play the sound
      let synth: Tone.Synth | Tone.MembraneSynth | Tone.PolySynth | null = null;

      if (soundType === 'hardStop') {
        synth = new Tone.Synth().toDestination();
        synth.triggerAttackRelease("C4", "8n");
      } else if (soundType === 'transition') {
        synth = new Tone.MembraneSynth().toDestination();
        synth.triggerAttackRelease("C2", "16n");
      } else if (soundType === 'blockStart') {
        synth = new Tone.PolySynth(Tone.Synth).toDestination();
        const now = Tone.now();
        synth.triggerAttackRelease(["C3", "E3", "G3"], "8n", now);
      }

      if (synth) {
        Tone.Transport.scheduleOnce(() => {
          synth?.dispose();
        }, Tone.Transport.currentTime + 1);
      }
    }
  }, [enableAlarms]);

  // Function to request notification permission
  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.warn("This browser does not support desktop notification");
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      console.log("Notification permission granted!");
      // Optionally show a test notification
      new Notification("Notifications Enabled", {
        body: "You'll receive schedule alerts!",
        icon: "/path/to/icon.png" // Consider adding a small icon for notifications
      });
    } else {
      console.warn("Notification permission denied or dismissed.");
    }
  }, []);


  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('savedAmount', JSON.stringify(savedAmount));
    localStorage.setItem('savingsHistory', JSON.stringify(savingsHistory));
  }, [savedAmount, savingsHistory]);

  useEffect(() => {
    localStorage.setItem('wishlistItems', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('customCountdowns', JSON.stringify(customCountdowns));
  }, [customCountdowns]);

  // Persistence for Scheduler data
  useEffect(() => {
    localStorage.setItem('selectedScheduleType', selectedScheduleType);
  }, [selectedScheduleType]);

  useEffect(() => {
    localStorage.setItem('bootcampTimeBlocks', JSON.stringify(bootcampTimeBlocks));
  }, [bootcampTimeBlocks]);

  useEffect(() => {
    localStorage.setItem('focusTimeBlocks', JSON.stringify(focusTimeBlocks));
  }, [focusTimeBlocks]);

  // Persistence for Goals
  useEffect(() => {
    localStorage.setItem('weeklyGoals', JSON.stringify(weeklyGoals));
  }, [weeklyGoals]);

  useEffect(() => {
    localStorage.setItem('individualGoals', JSON.stringify(individualGoals));
  }, [individualGoals]);


  useEffect(() => {
    localStorage.setItem('gomycodeModules', JSON.stringify(gomycodeModules));
  }, [gomycodeModules]);

  useEffect(() => {
    localStorage.setItem('books', JSON.stringify(books));
  }, [books]);

  // Persistence for Project Tasks
  useEffect(() => {
    localStorage.setItem('projectTasks', JSON.stringify(projectTasks));
  }, [projectTasks]);

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  // Persistence for Alarm Settings
  useEffect(() => {
    localStorage.setItem('enableAlarms', JSON.stringify(enableAlarms));
    localStorage.setItem('hardStopAlarmSound', hardStopAlarmSound);
    localStorage.setItem('transitionAlarmSound', transitionAlarmSound);
    localStorage.setItem('transitionAlarmMinutes', transitionAlarmMinutes.toString());
  }, [enableAlarms, hardStopAlarmSound, transitionAlarmSound, transitionAlarmMinutes]);


  // Centralized body overflow management
  useEffect(() => {
    const anyModalOpen = 
      selectedItem !== null ||
      isHistoryModalOpen ||
      isFormModalOpen ||
      isGoalSettingModalOpen ||
      isCustomCountdownModalOpen ||
      isAllNotesModalOpen ||
      isCalendarModalOpen ||
      showCurrentBlockModal; // Include CurrentBlockModal

    if (anyModalOpen || isLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [selectedItem, isHistoryModalOpen, isFormModalOpen, isGoalSettingModalOpen, isCustomCountdownModalOpen, isAllNotesModalOpen, isCalendarModalOpen, isLoading, showCurrentBlockModal]);


  // Scroll to Top button visibility
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const { totalCostNgn, totalCostUsd } = useMemo(() => {
    const activeWishlist = wishlist.filter(item => item.status === 'active');
    const totalNgn = activeWishlist.reduce((total, item) => total + item.priceNgn, 0);
    return {
      totalCostNgn: totalNgn,
      totalCostUsd: totalNgn / NGN_TO_USD_RATE,
    };
  }, [wishlist]);

  const handleOpenDetailsModal = useCallback((item: WishlistItem) => {
    setSelectedItem(item);
  }, []);
  
  const handleOpenFormModal = useCallback((item: WishlistItem | null) => {
    setItemToEdit(item);
    setIsFormModalOpen(true);
  }, []);

  const handleCloseModals = () => {
      setSelectedItem(null);
      setIsHistoryModalOpen(false);
      setIsFormModalOpen(false);
      setIsGoalSettingModalOpen(false);
      setIsCustomCountdownModalOpen(false);
      setIsAllNotesModalOpen(false);
      setIsCalendarModalOpen(false);
      setShowCurrentBlockModal(false); // Close CurrentBlockModal
  };

  const handleSave = (amountNgn: number, originalInputCurrency: 'NGN' | 'USD', originalInputAmount: number) => {
    if (amountNgn > 0) {
      setSavedAmount(prev => prev + amountNgn);
      const newRecord: SavingsRecord = {
        id: Date.now(),
        date: new Date().toISOString(),
        amount: amountNgn,
        type: 'add',
        originalAmount: originalInputAmount,
        originalCurrency: originalInputCurrency,
      };
      setSavingsHistory(prev => [newRecord, ...prev]);
    }
  };

  const handleDeleteRecord = (id: number) => {
    setSavingsHistory(prevHistory => {
      const recordToDelete = prevHistory.find(record => record.id === id);
      if (recordToDelete) {
        setSavedAmount(prev => {
          if (recordToDelete.type === 'add') {
            return prev - recordToDelete.amount;
          } else {
            return prev + recordToDelete.amount;
          }
        });
      }
      return prevHistory.filter(record => record.id !== id);
    });
  };
  
  const handleSaveItem = (itemData: Omit<WishlistItem, 'id' | 'priceUsd' | 'status' | 'notes'>, id?: number) => {
    if (id) {
      setWishlist(prev => prev.map(item =>
        item.id === id
          ? { ...item, ...itemData, priceUsd: itemData.priceNgn / NGN_TO_USD_RATE }
          : item
      ));
    } else {
      const newWishlistItem: WishlistItem = {
          ...itemData,
          id: Date.now(),
          priceUsd: itemData.priceNgn / NGN_TO_USD_RATE,
          status: 'active',
          notes: [],
      };
      setWishlist(prev => [...prev, newWishlistItem]);
    }
    handleCloseModals();
  };

  const handleDeleteItem = (id: number) => {
      setWishlist(prev => prev.map(item => 
        item.id === id ? { ...item, status: 'deleted' } : item
      ));
  };

  const handlePermanentDelete = useCallback((id: number) => {
    setWishlist(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleToggleItemStatus = (id: number, currentStatus: 'active' | 'ticked_off') => {
    setWishlist(prev => prev.map(item =>
      item.id === id
        ? { ...item, status: currentStatus === 'active' ? 'ticked_off' : 'active' }
        : item
    ));
  };
  
  const handleAddNote = (itemId: number, noteText: string, noteColor: string, noteId?: number) => {
    setWishlist(prev => prev.map(item => {
      if (item.id === itemId) {
        if (noteId) {
          return {
            ...item,
            notes: item.notes.map(note =>
              note.id === noteId ? { ...note, text: noteText, color: noteColor } : note
            ),
          };
        } else {
          return {
            ...item,
            notes: [...item.notes, { id: Date.now(), text: noteText, color: noteColor }],
          };
        }
      }
      return item;
    }));
  };

  const handleDeleteNote = (itemId: number, noteId: number) => {
    setWishlist(prev => prev.map(item =>
      item.id === itemId
        ? {
            ...item,
            notes: item.notes.filter(note => note.id !== noteId),
          }
        : item
    ));
  };

  const handleRemove = (amountNgn: number, originalInputCurrency: 'NGN' | 'USD', originalInputAmount: number) => {
    if (amountNgn > 0) {
        setSavedAmount(prev => Math.max(0, prev - amountNgn));
        const newRecord: SavingsRecord = {
            id: Date.now(),
            date: new Date().toISOString(),
            amount: amountNgn,
            type: 'remove',
            originalAmount: originalInputAmount,
            originalCurrency: originalInputCurrency,
        };
        setSavingsHistory(prev => [newRecord, ...prev]);
    }
  };

  const handleResetSavings = () => {
    setSavedAmount(0);
    setSavingsHistory([]);
  };

  const handleSetNewGoal = (newGoal: number) => {
    // This alert will be replaced by a custom modal or toast notification later
    alert(`New savings goal set to ₦${newGoal.toLocaleString()}. Note: This app's total goal is currently derived from active wishlist items.`);
    handleCloseModals();
  };

  const handleAddCustomCountdown = (name: string, targetDate: string) => {
    const newCountdown: CustomCountdown = {
      id: Date.now(),
      name,
      targetDate,
    };
    setCustomCountdowns(prev => [...prev, newCountdown]);
    handleCloseModals();
  };

  // Book Tracker specific handlers
  const handleAddBook = useCallback((book: Omit<Book, 'id'>) => {
    setBooks(prev => [...prev, { ...book, id: `book-${Date.now()}` }]);
  }, []);

  const handleUpdateBook = useCallback((updatedBook: Book) => {
    setBooks(prev =>
      prev.map(book => (book.id === updatedBook.id ? updatedBook : book))
    );
  }, []);

  const handleDeleteBook = useCallback((id: string) => {
    setBooks(prev => prev.filter(book => book.id !== id));
  }, []);

  // Habit Tracker specific handlers
  const handleAddHabit = useCallback((name: string) => {
    setHabits(prev => [...prev, { id: `habit-${Date.now()}`, name, completionDates: [] }]);
  }, []);

  const handleToggleHabitDay = useCallback((habitId: string, date: string) => {
    setHabits(prev =>
      prev.map(habit => {
        if (habit.id === habitId) {
          const updatedCompletionDates = (habit as any).completionDates.includes(date)
            ? (habit as any).completionDates.filter((d: string) => d !== date)
            : [...(habit as any).completionDates, date].sort();
          return { ...habit, completionDates: updatedCompletionDates };
        }
        return habit;
      })
    );
  }, []);

  const handleDeleteHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(habit => habit.id !== id));
  }, []);

  // Scheduler TimeBlock handlers
  const handleAddTimeBlock = useCallback((block: Omit<TimeBlock, 'id'>) => {
    const newBlock = { ...block, id: `tb-${Date.now()}` };
    if (selectedScheduleType === 'bootcamp') {
      setBootcampTimeBlocks(prev => [...prev, newBlock].sort((a, b) => a.startTime.localeCompare(b.startTime)));
    } else {
      setFocusTimeBlocks(prev => [...prev, newBlock].sort((a, b) => a.startTime.localeCompare(b.startTime)));
    }
  }, [selectedScheduleType]);

  const handleUpdateTimeBlock = useCallback((updatedBlock: TimeBlock) => {
    if (selectedScheduleType === 'bootcamp') {
      setBootcampTimeBlocks(prev =>
        prev.map(block => (block.id === updatedBlock.id ? updatedBlock : block)).sort((a, b) => a.startTime.localeCompare(b.startTime))
      );
    } else {
      setFocusTimeBlocks(prev =>
        prev.map(block => (block.id === updatedBlock.id ? updatedBlock : block)).sort((a, b) => a.startTime.localeCompare(b.startTime))
      );
    }
  }, [selectedScheduleType]);

  const handleDeleteTimeBlock = useCallback((id: string) => {
    if (selectedScheduleType === 'bootcamp') {
      setBootcampTimeBlocks(prev => prev.filter(block => block.id !== id));
    } else {
      setFocusTimeBlocks(prev => prev.filter(block => block.id !== id));
    }
  }, [selectedScheduleType]);

  // Handler for updating AggregatedWeeklyGoal progress
  const handleUpdateWeeklyGoalProgress = useCallback((goalId: string, progressChange: number) => {
    setWeeklyGoals(prevGoals =>
      prevGoals.map(goal =>
        goal.id === goalId
          ? { ...goal, currentProgress: Math.max(0, goal.currentProgress + progressChange) }
          : goal
      )
    );
  }, []);


  const activeWishlistItems = useMemo(() => wishlist.filter(item => item.status === 'active'), [wishlist]);
  const archiveWishlistItems = useMemo(() => wishlist.filter(item => item.status !== 'active'), [wishlist]);

  // Logic for Dashboard's "What's Next?" and main countdown
  const { currentBlock, nextBlock, timeToNextBlock } = useMemo(() => {
    const now = new Date();
    const currentTimeMinutes = now.getHours() * 60 + now.getMinutes();

    let current: TimeBlock | null = null;
    let next: TimeBlock | null = null;
    let timeToNext: number | null = null; // in milliseconds

    const sortedBlocks = [...timeBlocks].sort((a, b) => {
      const [aHour, aMin] = a.startTime.split(':').map(Number);
      const [bHour, bMin] = b.startTime.split(':').map(Number);
      return (aHour * 60 + aMin) - (bHour * 60 + bMin);
    });

    for (let i = 0; i < sortedBlocks.length; i++) {
      const block = sortedBlocks[i];
      const [startHour, startMin] = block.startTime.split(':').map(Number);
      const [endHour, endMin] = block.endTime.split(':').map(Number);
      const blockStartMinutes = startHour * 60 + startMin;
      const blockEndMinutes = endHour * 60 + endMin;

      if (currentTimeMinutes >= blockStartMinutes && currentTimeMinutes < blockEndMinutes) {
        current = block;
        for (let j = i + 1; j < sortedBlocks.length; j++) {
          const nextBlockStartMinutes = sortedBlocks[j].startTime.split(':').map(Number);
          const nextBlockStartTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), nextBlockStartMinutes[0], nextBlockStartMinutes[1]);
          
          if (nextBlockStartTime.getTime() > now.getTime()) {
            next = sortedBlocks[j];
            timeToNext = nextBlockStartTime.getTime() - now.getTime();
            break;
          }
        }
        break;
      } else if (currentTimeMinutes < blockStartMinutes) {
        if (!next) {
          const nextBlockStartMinutes = block.startTime.split(':').map(Number);
          const nextBlockStartTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), nextBlockStartMinutes[0], nextBlockStartMinutes[1]);
          
          if (nextBlockStartTime.getTime() > now.getTime()) {
            next = block;
            timeToNext = nextBlockStartTime.getTime() - now.getTime();
            break;
          }
        }
      }
    }

    if (!current && !next && sortedBlocks.length > 0) {
      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      const firstBlockTomorrow = sortedBlocks[0];
      const [startHour, startMin] = firstBlockTomorrow.startTime.split(':').map(Number);
      const nextBlockStartTime = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), startHour, startMin);
      
      next = firstBlockTomorrow;
      timeToNext = nextBlockStartTime.getTime() - now.getTime();
    }

    return { currentBlock: current, nextBlock: next, timeToNextBlock: timeToNext };
  }, [timeBlocks]);

  // Effect to update mainCountdownTargetDate based on nextBlock
  useEffect(() => {
    if (nextBlock) {
      const [nextHour, nextMin] = nextBlock.startTime.split(':').map(Number);
      const nextBlockDate = new Date();
      nextBlockDate.setHours(nextHour, nextMin, 0, 0);
      if (nextBlockDate.getTime() < new Date().getTime() && timeToNextBlock !== null && timeToNextBlock > 0) {
         nextBlockDate.setDate(nextBlockDate.getDate() + 1);
      }
      setMainCountdownTargetDate(nextBlockDate.toISOString());
    } else {
      setMainCountdownTargetDate("2025-10-31T00:00:00");
    }
  }, [nextBlock, timeToNextBlock]);

  // Alarm Logic for Scheduler: Triggers Hard Stop, Transition, and now Block Start Alarms
  const [currentDayOfWeek, setCurrentDayOfWeek] = useState(new Date().getDay()); // 0 = Sunday, 1 = Monday...
  const isSunday = currentDayOfWeek === 0;

  // Update current day of week every minute to ensure accurate schedule display
  useEffect(() => {
    const updateDay = () => {
      setCurrentDayOfWeek(new Date().getDay());
    };
    const interval = setInterval(updateDay, 60 * 1000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // Effect to automatically set schedule type based on day of week
  useEffect(() => {
    const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    if (today >= 1 && today <= 3) { // Monday, Tuesday, Wednesday
      setSelectedScheduleType('bootcamp');
    } else if (today >= 4 && today <= 6) { // Thursday, Friday, Saturday
      setSelectedScheduleType('focus');
    }
    // Sunday (0) will not trigger onSelectScheduleType, leaving it to display rest message
  }, [currentDayOfWeek]);


  useEffect(() => {
    const updateAlarms = () => {
      const now = new Date();
      if (enableAlarms && !isSunday) {
        timeBlocks.forEach(block => {
          const [startHour, startMin] = block.startTime.split(':').map(Number);
          const [endHour, endMin] = block.endTime.split(':').map(Number);

          const blockStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin, 0).getTime();
          let blockEndMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endHour, endMin, 0).getTime();

          // Handle midnight wrap-around for end time
          if (endHour === 0 && endMin === 0) {
            blockEndMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0).getTime();
          }

          const currentTimeMs = now.getTime();

          // Block Start Alarm: When current time is exactly the start time of a block
          const blockStartAlarmId = `${block.id}-block-start-${blockStartMs}`;
          if (
            currentTimeMs >= blockStartMs &&
            currentTimeMs < blockStartMs + 1000 && // Fire within 1 second of start time
            !firedAlarmsRef.current.has(blockStartAlarmId)
          ) {
            playSound('blockStart');
            console.log(`Block Start Alarm: "${block.title}" has begun!`);
            setCurrentBlockDetails(block); // Set the block details for the modal
            setShowCurrentBlockModal(true); // Show the modal

            // Send Web Notification for block start
            if (notificationPermission === 'granted') {
              new Notification(`New Block Started: ${block.title}`, {
                body: `Time for ${block.category} from ${block.startTime} to ${block.endTime}.`,
                icon: '/icon-192x192.png', // You might want to add a proper icon path
                silent: false // Play notification sound (browser default)
              });
            }

            firedAlarmsRef.current.add(blockStartAlarmId);
          }


          // Hard Stop Alarm: When current time is exactly the end time of a block
          const hardStopAlarmId = `${block.id}-hard-stop-${blockEndMs}`;
          if (
            currentTimeMs >= blockEndMs &&
            currentTimeMs < blockEndMs + 1000 && // Fire within 1 second of end time
            !firedAlarmsRef.current.has(hardStopAlarmId)
          ) {
            playSound('hardStop');
            console.log(`Hard Stop Alarm: Time for "${block.title}" is over!`);
            firedAlarmsRef.current.add(hardStopAlarmId);
          }

          // Transition Alarm: X minutes before the end of a block
          const transitionPointMs = blockEndMs - (transitionAlarmMinutes * 60 * 1000);
          const transitionAlarmId = `${block.id}-transition-${transitionPointMs}`;
          if (
            currentTimeMs >= transitionPointMs &&
            currentTimeMs < transitionPointMs + 1000 && // Fire within 1 second of transition point
            !firedAlarmsRef.current.has(transitionAlarmId)
          ) {
            playSound('transition');
            console.log(`Transition Alarm: "${block.title}" ends in ${transitionAlarmMinutes} minutes!`);
            firedAlarmsRef.current.add(transitionAlarmId);
          }
        });

        // Clean up fired alarms for blocks that have passed long ago (e.g., after an hour)
        const oneHourAgo = now.getTime() - (60 * 60 * 1000);
        firedAlarmsRef.current.forEach(alarmId => {
          const parts = alarmId.split('-');
          const timestamp = parseInt(parts[parts.length - 1], 10);
          if (timestamp < oneHourAgo) {
            firedAlarmsRef.current.delete(alarmId);
          }
        });
      }
    };

    const alarmInterval = setInterval(updateAlarms, 1000); // Check every second for alarms
    updateAlarms(); // Initial call
    return () => clearInterval(alarmInterval);
  }, [timeBlocks, enableAlarms, transitionAlarmMinutes, playSound, isSunday, notificationPermission]);


  // Scroll to top function
  const scrollToTop = () => {
    gsap.to(window, { duration: 1, scrollTo: { y: 0 }, ease: "power2.out" });
  };

  // Function to handle any user interaction to start AudioContext
  const handleUserGesture = useCallback(() => {
    if (!isAudioContextStarted && Tone.context.state !== 'running') {
      Tone.start().then(() => {
        setIsAudioContextStarted(true);
        console.log("AudioContext started by user gesture.");
      }).catch(e => console.error("Failed to start Tone.js AudioContext on user gesture:", e));
    }
  }, [isAudioContextStarted]);


  // Render LoadingScreen if isLoading is true
  if (isLoading) {
    return <LoadingScreen onComplete={() => setIsLoading(false)} />;
  }

  return (
    <div className="bg-gray-900 min-h-screen font-poppins text-white relative pb-16" onClick={handleUserGesture}>
      {/* Main Content Area - Conditionally render based on currentPage */}
      {currentPage === 'dashboard' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <RealTimeClock />
          <Dashboard
            timeBlocks={timeBlocks}
            weeklyGoals={weeklyGoals}
            individualGoals={individualGoals}
            currentBlock={currentBlock}
            nextBlock={nextBlock}
            timeToNextBlock={timeToNextBlock}
            onUpdateWeeklyGoalProgress={handleUpdateWeeklyGoalProgress}
          />
        </div>
      )}

      {currentPage === 'scheduler' && (
        <Scheduler
          timeBlocks={timeBlocks}
          selectedScheduleType={selectedScheduleType}
          onSelectScheduleType={setSelectedScheduleType}
          onAddTimeBlock={handleAddTimeBlock}
          onUpdateTimeBlock={handleUpdateTimeBlock}
          onDeleteTimeBlock={handleDeleteTimeBlock}
          // Pass alarm states and setters to Scheduler
          enableAlarms={enableAlarms}
          transitionAlarmMinutes={transitionAlarmMinutes}
          playSound={playSound} // Pass playSound to Scheduler
        />
      )}

      {currentPage === 'tracking' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
            Progress Tracking
          </h2>
          <div className="flex justify-center space-x-4 mb-8">
            <button
              onClick={() => setTrackingSubTab('gomycode')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                trackingSubTab === 'gomycode' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              GOMYCODE
            </button>
            <button
              onClick={() => setTrackingSubTab('books')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                trackingSubTab === 'books' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              Books
            </button>
            <button
              onClick={() => setTrackingSubTab('projects')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                trackingSubTab === 'projects' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              Projects
            </button>
            <button
              onClick={() => setTrackingSubTab('habits')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                trackingSubTab === 'habits' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              Habits
            </button>
          </div>

          {/* Render content based on trackingSubTab */}
          {trackingSubTab === 'gomycode' && (
            <GOMYCODETracker modules={gomycodeModules} onToggleModule={handleToggleGomycodeModule} />
          )}
          {trackingSubTab === 'books' && (
            <BookTracker
              books={books}
              onAddBook={handleAddBook}
              onUpdateBook={handleUpdateBook}
              onDeleteBook={handleDeleteBook}
            />
          )}
          {trackingSubTab === 'projects' && (
            <>
              <ProjectTracker
                tasks={projectTasks}
                onAddTask={handleAddProjectTask}
                onUpdateTask={handleUpdateProjectTask}
                onDeleteTask={handleDeleteProjectTask}
              />
              <div className="text-center mt-6">
                <button
                  onClick={handleClearAllProjectTasks}
                  className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors duration-300"
                >
                  Clear All Projects
                </button>
              </div>
            </>
          )}
          {trackingSubTab === 'habits' && (
            <HabitTracker
              habits={habits}
              onAddHabit={handleAddHabit}
              onToggleHabitDay={handleToggleHabitDay}
              onDeleteHabit={handleDeleteHabit}
            />
          )}
        </div>
      )}

      {currentPage === 'wishlist' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <header className="text-center mb-8 md:mb-12">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-teal-300">
              Personal Wishlist Savings Tracker
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
              Tracking my savings progress towards acquiring these awesome gadgets.
            </p>
          </header>

          {/* Main Countdown Timer - Now syncs with Scheduler */}
          <div onClick={() => setIsCalendarModalOpen(true)} className="cursor-pointer">
            <Countdown targetDate="2025-10-31T00:00:00" />
          </div>

          {/* Custom Countdowns Section */}
          {customCountdowns.length > 0 && (
            <section className="mt-8 p-6 bg-gray-800 border border-gray-700 rounded-2xl shadow-lg space-y-4">
              <h2 className="text-2xl font-bold text-white mb-4">My Custom Countdowns</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {customCountdowns.map(countdown => (
                  <div key={countdown.id} className="bg-gray-700/50 p-4 rounded-lg text-center">
                    <h3 className="text-lg font-semibold text-teal-300">{countdown.name}</h3>
                    <Countdown targetDate={countdown.targetDate} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Savings Tracker */}
          <SavingsTracker
              totalCostNgn={totalCostNgn}
              totalCostUsd={totalCostUsd}
              savedAmount={savedAmount}
              onSave={handleSave}
              onRemove={handleRemove}
              onShowHistory={() => setIsHistoryModalOpen(true)}
              onAddItem={() => handleOpenFormModal(null)}
              onResetSavings={handleResetSavings}
              onSetGoal={() => setIsGoalSettingModalOpen(true)}
              onAddCustomCountdown={() => setIsCustomCountdownModal(true)}
          />

          {/* Button to open All Notes Modal */}
          <div className="text-center mt-8">
            <button
              onClick={() => setIsAllNotesModalOpen(true)}
              className="px-6 py-3 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-600 transition-colors duration-300"
            >
              View All Notes
            </button>
          </div>

          {/* Items Quick Navigation Section */}
          {activeWishlistItems.length > 0 && (
            <QuickNavigation items={activeWishlistItems} />
          )}

          {/* Main Wishlist Items Grid */}
          <main id="wishlist-container" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 mt-12">
            {activeWishlistItems.map((item) => (
              <WishlistItemCard 
                  key={item.id} 
                  item={item} 
                  onCardClick={handleOpenDetailsModal}
                  onDelete={handleDeleteItem}
                  onEdit={handleOpenFormModal}
                  onToggleStatus={handleToggleItemStatus}
                  onAddNote={handleAddNote}
                  onDeleteNote={handleDeleteNote}
              />
            ))}
          </main>

          {/* Archive/History List Section */}
          {archiveWishlistItems.length > 0 && (
            <ArchiveList 
              items={archiveWishlistItems} 
              onReactivate={handleToggleItemStatus}
              onPermanentDelete={handlePermanentDelete}
            />
          )}
        </div>
      )}

      {currentPage === 'settings' && (
        <Settings
          enableAlarms={enableAlarms}
          setEnableAlarms={setEnableAlarms}
          transitionAlarmMinutes={transitionAlarmMinutes}
          setTransitionAlarmMinutes={setTransitionAlarmMinutes}
          hardStopAlarmSound={hardStopAlarmSound}
          setHardStopAlarmSound={setHardStopAlarmSound}
          transitionAlarmSound={transitionAlarmSound}
          setTransitionAlarmSound={setTransitionAlarmSound}
          playSound={playSound} // Pass playSound to Settings
          notificationPermission={notificationPermission} // Pass notification permission
          requestNotificationPermission={requestNotificationPermission} // Pass permission request function
        />
      )}

      {/* Modals */}
      {selectedItem && (
        <ItemDetailsModal
          item={selectedItem}
          onClose={handleCloseModals}
          onDoubleClick={handleCloseModals}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
        />
      )}

      {isHistoryModalOpen && (
          <SavingsHistoryModal 
            history={savingsHistory}
            onClose={handleCloseModals}
            onDelete={handleDeleteRecord}
          />
      )}

      {isFormModalOpen && (
          <ItemFormModal
            onClose={handleCloseModals}
            onSave={handleSaveItem}
            itemToEdit={itemToEdit}
          />
      )}

      {/* Goal Setting Modal */}
      {isGoalSettingModalOpen && (
        <GoalSettingModal
          isOpen={isGoalSettingModalOpen}
          onClose={handleCloseModals}
          onSetGoal={handleSetNewGoal}
          currentTotalCostNgn={totalCostNgn}
        />
      )}

      {/* Custom Countdown Modal */}
      {isCustomCountdownModalOpen && (
        <CustomCountdownModal
          isOpen={isCustomCountdownModalOpen}
          onClose={handleCloseModals}
          onAddCustomCountdown={handleAddCustomCountdown}
        />
      )}

      {/* All Notes Modal */}
      {isAllNotesModalOpen && (
        <AllNotesModal
          isOpen={isAllNotesModalOpen}
          onClose={handleCloseModals}
          wishlist={wishlist}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
        />
      )}

      {/* Calendar Modal */}
      {isCalendarModalOpen && (
        <CalendarModal
          isOpen={isCalendarModalOpen}
          onClose={handleCloseModals}
          wishlist={wishlist}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
        />
      )}

      {/* Current Block Modal */}
      <CurrentBlockModal
        isOpen={showCurrentBlockModal}
        onClose={() => setShowCurrentBlockModal(false)}
        block={currentBlockDetails}
      />

      {/* Sticky Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-20 right-8 bg-teal-500 text-white p-4 rounded-full shadow-lg hover:bg-teal-600 transition-colors duration-300 z-50 animate-bounce"
          aria-label="Back to top"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}

      {/* Navigation Bar - Moved to bottom and made sticky */}
      <nav className="bg-gray-900 p-4 shadow-md fixed bottom-0 left-0 w-full z-40">
        <div className="container mx-auto flex justify-center space-x-6">
          <button
            onClick={() => { setCurrentPage('dashboard'); handleUserGesture(); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              currentPage === 'dashboard' ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => { setCurrentPage('scheduler'); handleUserGesture(); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              currentPage === 'scheduler' ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            Scheduler
          </button>
          <button
            onClick={() => { setCurrentPage('tracking'); handleUserGesture(); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              trackingSubTab === 'gomycode' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            Tracking
          </button>
          <button
            onClick={() => { setCurrentPage('wishlist'); handleUserGesture(); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              currentPage === 'wishlist' ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            Wishlist
          </button>
          <button
            onClick={() => { setCurrentPage('settings'); handleUserGesture(); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
              currentPage === 'settings' ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            Settings
          </button>
        </div>
      </nav>
    </div>
  );
};

export default App;
