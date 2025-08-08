import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { wishlistItems as initialWishlistItems, NGN_TO_USD_RATE, bootcampDaySchedule, growthDaySchedule, restDaySchedule, calculateWeeklyTargets, initialGOMYCODEModules } from './constants';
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
import Settings from './components/Settings';
import CurrentBlockModal from './components/CurrentBlockModal';
import Navbar from './components/Navbar';
import MobileNavigation from './components/MobileNavigation';
import CalculatorModal from './components/CalculatorModal';
import OnboardingModal from './components/OnboardingModal';
import ReminderModal, { Reminder } from './components/ReminderModal';
import ReminderList from './components/ReminderList';
import { initializeBackupSystem } from './utils/dataBackup';
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import * as Tone from 'tone';

gsap.registerPlugin(ScrollToPlugin);

// Define Page and SubTab types
type Page = 'home' | 'wishlist' | 'scheduler' | 'tracking' | 'gomycode' | 'books' | 'projects' | 'habits' | 'reminders' | 'settings';
type TrackingSubTab = 'gomycode' | 'books' | 'projects' | 'habits';

// Initial empty data for new features, will be populated by user or localStorage
const emptyIndividualGoals: IndividualGoal[] = [];
const emptyBooks: Book[] = [];
const emptyProjectTasks: ProjectTask[] = [];
const emptyHabits: Habit[] = [];

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [trackingSubTab, setTrackingSubTab] = useState<TrackingSubTab>('gomycode');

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

  const [isCalculatorModalOpen, setIsCalculatorModalOpen] = useState(false);
  const [calculatorHistory, setCalculatorHistory] = useState<string[]>(() => {
    try {
      const savedHistory = localStorage.getItem('calculatorHistory');
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (error) {
      return [];
    }
  });
  
  const [enableTransitionAlarm, setEnableTransitionAlarm] = useState<boolean>(() => { const d = localStorage.getItem('enableTransitionAlarm'); return d ? JSON.parse(d) : true; });
  const [enableBlockStartAlarm, setEnableBlockStartAlarm] = useState<boolean>(() => { const d = localStorage.getItem('enableBlockStartAlarm'); return d ? JSON.parse(d) : true; });
  const [alarmVolume, setAlarmVolume] = useState<number>(() => { const d = localStorage.getItem('alarmVolume'); return d ? JSON.parse(d) : -10; }); // Stored as dB from -60 to 0, default to -10dB (audible)
  const [transitionAlarmMinutes, setTransitionAlarmMinutes] = useState<number>(() => { const d = localStorage.getItem('transitionAlarmMinutes'); return d ? parseInt(d, 10) : 5; });

  // New alarm customization states
  const [alarmType, setAlarmType] = useState<string>(() => {
    const saved = localStorage.getItem('alarmType');
    return saved ? saved : 'beep';
  });
  const [customAlarmFile, setCustomAlarmFile] = useState<string | null>(() => {
    const saved = localStorage.getItem('customAlarmFile');
    return saved ? saved : null;
  });

  // Currency Rate State
  const [ngnToUsdRate, setNgnToUsdRate] = useState<number>(() => {
    const savedRate = localStorage.getItem('ngnToUsdRate');
    return savedRate ? JSON.parse(savedRate) : 1500; // Default to 1500 if not set
  });

  // Custom Schedule Types State
  const [customScheduleTypes, setCustomScheduleTypes] = useState<{
    [key: string]: { name: string; description: string; days: string[]; timeBlocks: TimeBlock[] }
  }>(() => {
    try {
      const saved = localStorage.getItem('customScheduleTypes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Available currencies for wishlist
  const [availableCurrencies, setAvailableCurrencies] = useState<{
    [key: string]: { symbol: string; rate: number; name: string }
  }>(() => {
    try {
      const saved = localStorage.getItem('availableCurrencies');
      return saved ? JSON.parse(saved) : {
        'NGN': { symbol: '₦', rate: 1, name: 'Nigerian Naira' },
        'USD': { symbol: '$', rate: ngnToUsdRate, name: 'US Dollar' },
        'EUR': { symbol: '€', rate: ngnToUsdRate * 0.85, name: 'Euro' },
        'GBP': { symbol: '£', rate: ngnToUsdRate * 0.75, name: 'British Pound' }
      };
    } catch {
      return {
        'NGN': { symbol: '₦', rate: 1, name: 'Nigerian Naira' },
        'USD': { symbol: '$', rate: ngnToUsdRate, name: 'US Dollar' },
        'EUR': { symbol: '€', rate: ngnToUsdRate * 0.85, name: 'Euro' },
        'GBP': { symbol: '£', rate: ngnToUsdRate * 0.75, name: 'British Pound' }
      };
    }
  });

  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => {
    return localStorage.getItem('selectedCurrency') || 'NGN';
  });


  // NEW FEATURE STATES: Initialize from localStorage or empty arrays
  // Scheduler Data Management
  const [selectedScheduleType, setSelectedScheduleType] = useState<'bootcamp' | 'growth' | 'rest'>(() => {
    const savedType = localStorage.getItem('selectedScheduleType');
    if (savedType === 'bootcamp' || savedType === 'growth' || savedType === 'rest') {
      return savedType;
    }
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    if (dayOfWeek >= 1 && dayOfWeek <= 3) return 'bootcamp';
    if (dayOfWeek >= 4 && dayOfWeek <= 6) return 'growth';
    return 'rest';
  });

  const [bootcampTimeBlocks, setBootcampTimeBlocks] = useState<TimeBlock[]>(() => {
    try {
      const savedBlocks = localStorage.getItem('bootcampTimeBlocks');
      // NOTE: Ensure isCompleted property is present
      return savedBlocks 
        ? JSON.parse(savedBlocks).map((b: TimeBlock) => ({ ...b, isCompleted: b.isCompleted || false })) 
        : bootcampDaySchedule.map(b => ({ ...b, isCompleted: false }));
    } catch (error) {
      console.error("Error parsing bootcampTimeBlocks from localStorage", error);
      return bootcampDaySchedule.map(b => ({ ...b, isCompleted: false }));
    }
  });

  const [growthTimeBlocks, setGrowthTimeBlocks] = useState<TimeBlock[]>(() => {
    try {
      const savedBlocks = localStorage.getItem('growthTimeBlocks');
      // NOTE: Ensure isCompleted property is present
      return savedBlocks 
        ? JSON.parse(savedBlocks).map((b: TimeBlock) => ({ ...b, isCompleted: b.isCompleted || false })) 
        : growthDaySchedule.map(b => ({ ...b, isCompleted: false }));
    } catch (error) {
      console.error("Error parsing growthTimeBlocks from localStorage", error);
      return growthDaySchedule.map(b => ({ ...b, isCompleted: false }));
    }
  });

  const [restTimeBlocks, setRestTimeBlocks] = useState<TimeBlock[]>(() => {
    try {
      const savedBlocks = localStorage.getItem('restTimeBlocks');
      return savedBlocks 
        ? JSON.parse(savedBlocks).map((b: TimeBlock) => ({ ...b, isCompleted: b.isCompleted || false }))
        : restDaySchedule.map(b => ({ ...b, isCompleted: false }));
    } catch (error) {
      console.error("Error parsing restTimeBlocks from localStorage", error);
      return restDaySchedule.map(b => ({ ...b, isCompleted: false }));
    }
  });

  // Memoize the current set of time blocks being used by the scheduler
  const timeBlocks = useMemo(() => {
    if (selectedScheduleType === 'bootcamp') {
        return bootcampTimeBlocks;
    } else if (selectedScheduleType === 'growth') {
        return growthTimeBlocks;
    } else {
        return restTimeBlocks;
    }
  }, [selectedScheduleType, bootcampTimeBlocks, growthTimeBlocks, restTimeBlocks]);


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
      return savedBooks ? JSON.parse(savedBooks) : [];
    } catch (error) {
      console.error("Error parsing books from localStorage", error);
      return [];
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

  // State to track if AudioContext has been started
  const [isAudioContextStarted, setIsAudioContextStarted] = useState(false);
  // State to track notification permission
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(() => {
    if ('Notification' in window) {
      return Notification.permission;
    }
    return 'denied'; // Default to denied if Notifications not supported
  });
  // State for visual alarm indicator
  const [showVisualAlarm, setShowVisualAlarm] = useState(false);

  // Reminder System States
  const [reminders, setReminders] = useState<Reminder[]>(() => {
    try {
      const savedReminders = localStorage.getItem('reminders');
      return savedReminders ? JSON.parse(savedReminders) : [];
    } catch (error) {
      console.error("Error parsing reminders from localStorage", error);
      return [];
    }
  });
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [reminderToEdit, setReminderToEdit] = useState<Reminder | null>(null);


  // Keep track of fired alarms to prevent repeated firing within the same block
  const firedAlarmsRef = useRef<Set<string>>(new Set());

  const playSound = useCallback((soundType: 'hardStop' | 'transition' | 'blockStart') => {
    // Handle custom alarm file
    if (alarmType === 'custom' && customAlarmFile) {
      const audio = new Audio(customAlarmFile);
      audio.volume = Math.min(1, Math.max(0, (alarmVolume + 60) / 60)); // Convert dB to 0-1 range
      audio.play().catch(console.error);
      return;
    }

    const playAlarmByType = () => {
      if (Tone.context.state !== 'running') return;
      
      const volume = Math.max(-10, alarmVolume);
      
      // Different alarm implementations based on selected type
      switch (alarmType) {
        case 'beep':
          playBeepAlarm(volume, soundType);
          break;
        case 'chime':
          playChimeAlarm(volume, soundType);
          break;
        case 'bell':
          playBellAlarm(volume, soundType);
          break;
        case 'digital':
          playDigitalAlarm(volume, soundType);
          break;
        default:
          playBeepAlarm(volume, soundType); // Fallback to beep
      }
    };

    const playBeepAlarm = (volume: number, type: string) => {
      const synth = new Tone.Synth({
        oscillator: { type: "square" },
        envelope: { attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.1 }
      }).toDestination();
      synth.volume.value = volume;
      
      if (type === 'hardStop' || type === 'blockStart') {
        for (let i = 0; i < 6; i++) {
          synth.triggerAttackRelease("C6", "16n", Tone.now() + i * 0.15);
        }
      } else {
        for (let i = 0; i < 3; i++) {
          synth.triggerAttackRelease("A5", "8n", Tone.now() + i * 0.3);
        }
      }
      setTimeout(() => synth.dispose(), 2000);
    };

    const playChimeAlarm = (volume: number, type: string) => {
      const synth = new Tone.Synth({
        oscillator: { type: "sine" },
        envelope: { attack: 0.1, decay: 0.3, sustain: 0.5, release: 0.8 }
      }).toDestination();
      synth.volume.value = volume;
      
      const notes = type === 'hardStop' || type === 'blockStart' 
        ? ["C5", "E5", "G5", "C6"] 
        : ["C5", "E5", "G5"];
      
      notes.forEach((note, i) => {
        synth.triggerAttackRelease(note, "4n", Tone.now() + i * 0.2);
      });
      setTimeout(() => synth.dispose(), 2000);
    };

    const playBellAlarm = (volume: number, type: string) => {
      const synth = new Tone.MetalSynth().toDestination();
      synth.volume.value = volume;
      
      const count = type === 'hardStop' || type === 'blockStart' ? 5 : 3;
      for (let i = 0; i < count; i++) {
        synth.triggerAttackRelease("C4", "4n", Tone.now() + i * 0.5);
      }
      setTimeout(() => synth.dispose(), 3000);
    };

    const playDigitalAlarm = (volume: number, type: string) => {
      const synth1 = new Tone.Synth({
        oscillator: { type: "sawtooth" },
        envelope: { attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.1 }
      }).toDestination();
      
      const synth2 = new Tone.Synth({
        oscillator: { type: "square" },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.2 }
      }).toDestination();
      
      synth1.volume.value = volume;
      synth2.volume.value = volume;
      
      if (type === 'hardStop' || type === 'blockStart') {
        const now = Tone.now();
        for (let i = 0; i < 8; i++) {
          synth1.triggerAttackRelease("C6", "32n", now + i * 0.1);
          synth2.triggerAttackRelease("G5", "32n", now + i * 0.1 + 0.05);
        }
      } else {
        const now = Tone.now();
        synth1.triggerAttackRelease("A5", "8n", now);
        synth2.triggerAttackRelease("D4", "8n", now + 0.2);
        synth1.triggerAttackRelease("A5", "8n", now + 0.4);
        synth2.triggerAttackRelease("D4", "8n", now + 0.6);
      }
      
      setTimeout(() => {
        synth1.dispose();
        synth2.dispose();
      }, 2000);
    };
    
    const startAudio = () => {
      playAlarmByType();
      
      // Add visual alarm indicator
      setShowVisualAlarm(true);
      
      // Flash the visual alarm multiple times
      const flashDuration = soundType === 'hardStop' || soundType === 'blockStart' ? 4000 : 2400;
      setTimeout(() => setShowVisualAlarm(false), flashDuration);
    };

    if (Tone.context.state !== 'running') {
        Tone.start().then(() => {
            setIsAudioContextStarted(true);
            startAudio();
        }).catch(e => console.error("Failed to start AudioContext:", e));
    } else {
        startAudio();
    }
  }, [alarmVolume, alarmType, customAlarmFile]);

  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.warn("This browser does not support desktop notification");
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      console.log("Notification permission granted!");
      new Notification("Notifications Enabled", {
        body: "You'll receive schedule alerts!",
        icon: "/path/to/icon.png"
      });
    } else {
      console.warn("Notification permission denied or dismissed.");
    }
  }, []);

  // Data clearing function
  const handleClearData = useCallback((dataType: 'all' | 'wishlist' | 'schedules' | 'tracking' | 'reminders') => {
    switch (dataType) {
      case 'all':
        // Clear all localStorage data
        const keysToKeep = ['alarmType', 'customAlarmFile', 'alarmVolume', 'enableTransitionAlarm', 'enableBlockStartAlarm', 'transitionAlarmMinutes', 'ngnToUsdRate'];
        const allKeys = Object.keys(localStorage);
        allKeys.forEach(key => {
          if (!keysToKeep.includes(key)) {
            localStorage.removeItem(key);
          }
        });
        // Reset all state to initial values
        setWishlist([]);
        setSavedAmount(0);
        setSavingsHistory([]);
        setCustomCountdowns([]);
        setIndividualGoals([]);
        setBooks([]);
        setProjectTasks([]);
        setHabits([]);
        setReminders([]);
        setBootcampTimeBlocks(bootcampDaySchedule.map(b => ({ ...b, isCompleted: false })));
        setGrowthTimeBlocks(growthDaySchedule.map(b => ({ ...b, isCompleted: false })));
        setRestTimeBlocks(restDaySchedule.map(b => ({ ...b, isCompleted: false })));
        setGomycodeModules(initialGOMYCODEModules);
        setMainCountdownTargetDate("2025-10-31T00:00:00");
        break;
        
      case 'wishlist':
        localStorage.removeItem('wishlistItems');
        setWishlist([]);
        break;
        

      case 'schedules':
        localStorage.removeItem('bootcampTimeBlocks');
        localStorage.removeItem('growthTimeBlocks');
        localStorage.removeItem('restTimeBlocks');
        localStorage.removeItem('selectedScheduleType');
        localStorage.removeItem('weeklyGoals');
        setBootcampTimeBlocks(bootcampDaySchedule.map(b => ({ ...b, isCompleted: false })));
        setGrowthTimeBlocks(growthDaySchedule.map(b => ({ ...b, isCompleted: false })));
        setRestTimeBlocks(restDaySchedule.map(b => ({ ...b, isCompleted: false })));
        setWeeklyGoals(calculateWeeklyTargets());
        break;
        
      case 'tracking':
        localStorage.removeItem('individualGoals');
        localStorage.removeItem('gomycodeModules');
        localStorage.removeItem('books');
        localStorage.removeItem('projectTasks');
        localStorage.removeItem('habits');
        setIndividualGoals([]);
        setGomycodeModules(initialGOMYCODEModules);
        setBooks([]);
        setProjectTasks([]);
        setHabits([]);
        break;
        
      case 'reminders':
        localStorage.removeItem('reminders');
        setReminders([]);
        break;
    }
  }, []);

  // Data export function
  const handleExportData = useCallback(() => {
    const dataToExport = {
      wishlistItems: wishlist,
      savedAmount,
      savingsHistory,
      customCountdowns,
      enableTransitionAlarm,
      enableBlockStartAlarm,
      alarmVolume,
      transitionAlarmMinutes,
      alarmType,
      customAlarmFile,
      selectedScheduleType,
      bootcampTimeBlocks,
      growthTimeBlocks,
      restTimeBlocks,
      weeklyGoals,
      individualGoals,
      gomycodeModules,
      books,
      projectTasks,
      habits,
      reminders,
      customScheduleTypes,
      availableCurrencies,
      selectedCurrency,
      ngnToUsdRate,
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };

    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `pwst-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [
    wishlist, savedAmount, savingsHistory, customCountdowns, enableTransitionAlarm,
    enableBlockStartAlarm, alarmVolume, transitionAlarmMinutes, alarmType, customAlarmFile,
    selectedScheduleType, bootcampTimeBlocks, growthTimeBlocks, restTimeBlocks,
    weeklyGoals, individualGoals, gomycodeModules, books, projectTasks, habits,
    reminders, customScheduleTypes, availableCurrencies, selectedCurrency, ngnToUsdRate
  ]);

  // Data import function
  const handleImportData = useCallback((importedData: any) => {
    try {
      if (importedData.wishlistItems) setWishlist(importedData.wishlistItems);
      if (importedData.savedAmount !== undefined) setSavedAmount(importedData.savedAmount);
      if (importedData.savingsHistory) setSavingsHistory(importedData.savingsHistory);
      if (importedData.customCountdowns) setCustomCountdowns(importedData.customCountdowns);
      if (importedData.enableTransitionAlarm !== undefined) setEnableTransitionAlarm(importedData.enableTransitionAlarm);
      if (importedData.enableBlockStartAlarm !== undefined) setEnableBlockStartAlarm(importedData.enableBlockStartAlarm);
      if (importedData.alarmVolume !== undefined) setAlarmVolume(importedData.alarmVolume);
      if (importedData.transitionAlarmMinutes !== undefined) setTransitionAlarmMinutes(importedData.transitionAlarmMinutes);
      if (importedData.alarmType) setAlarmType(importedData.alarmType);
      if (importedData.customAlarmFile) setCustomAlarmFile(importedData.customAlarmFile);
      if (importedData.selectedScheduleType) setSelectedScheduleType(importedData.selectedScheduleType);
      if (importedData.bootcampTimeBlocks) setBootcampTimeBlocks(importedData.bootcampTimeBlocks);
      if (importedData.growthTimeBlocks) setGrowthTimeBlocks(importedData.growthTimeBlocks);
      if (importedData.restTimeBlocks) setRestTimeBlocks(importedData.restTimeBlocks);
      if (importedData.weeklyGoals) setWeeklyGoals(importedData.weeklyGoals);
      if (importedData.individualGoals) setIndividualGoals(importedData.individualGoals);
      if (importedData.gomycodeModules) setGomycodeModules(importedData.gomycodeModules);
      if (importedData.books) setBooks(importedData.books);
      if (importedData.projectTasks) setProjectTasks(importedData.projectTasks);
      if (importedData.habits) setHabits(importedData.habits);
      if (importedData.reminders) setReminders(importedData.reminders);
      if (importedData.customScheduleTypes) setCustomScheduleTypes(importedData.customScheduleTypes);
      if (importedData.availableCurrencies) setAvailableCurrencies(importedData.availableCurrencies);
      if (importedData.selectedCurrency) setSelectedCurrency(importedData.selectedCurrency);
      if (importedData.ngnToUsdRate !== undefined) setNgnToUsdRate(importedData.ngnToUsdRate);
      
      alert('Data imported successfully!');
    } catch (error) {
      console.error('Error importing data:', error);
      alert('Error importing data. Please check the file format.');
    }
  }, []);

  // Custom schedule management functions
  const handleCreateCustomSchedule = useCallback((
    scheduleId: string,
    name: string,
    description: string,
    days: string[],
    timeBlocks: TimeBlock[]
  ) => {
    setCustomScheduleTypes(prev => ({
      ...prev,
      [scheduleId]: { name, description, days, timeBlocks }
    }));
  }, []);

  const handleDeleteCustomSchedule = useCallback((scheduleId: string) => {
    setCustomScheduleTypes(prev => {
      const updated = { ...prev };
      delete updated[scheduleId];
      return updated;
    });
  }, []);

  // Currency management functions
  const handleAddCurrency = useCallback((
    currencyCode: string,
    symbol: string,
    rate: number,
    name: string
  ) => {
    setAvailableCurrencies(prev => ({
      ...prev,
      [currencyCode]: { symbol, rate, name }
    }));
  }, []);

  const handleUpdateCurrencyRate = useCallback((currencyCode: string, newRate: number) => {
    setAvailableCurrencies(prev => ({
      ...prev,
      [currencyCode]: { ...prev[currencyCode], rate: newRate }
    }));
  }, []);

  const handleDeleteCurrency = useCallback((currencyCode: string) => {
    if (currencyCode === 'NGN') return; // Don't allow deleting base currency
    
    setAvailableCurrencies(prev => {
      const updated = { ...prev };
      delete updated[currencyCode];
      return updated;
    });
    
    // Switch to NGN if deleted currency was selected
    if (selectedCurrency === currencyCode) {
      setSelectedCurrency('NGN');
    }
  }, [selectedCurrency]);

  useEffect(() => {
    localStorage.setItem('savedAmount', JSON.stringify(savedAmount));
    localStorage.setItem('savingsHistory', JSON.stringify(savingsHistory));
  }, [savedAmount, savingsHistory]);

  useEffect(() => { localStorage.setItem('enableTransitionAlarm', JSON.stringify(enableTransitionAlarm)); }, [enableTransitionAlarm]);
  useEffect(() => { localStorage.setItem('enableBlockStartAlarm', JSON.stringify(enableBlockStartAlarm)); }, [enableBlockStartAlarm]);
  useEffect(() => { localStorage.setItem('alarmVolume', JSON.stringify(alarmVolume)); }, [alarmVolume]);
  useEffect(() => { localStorage.setItem('transitionAlarmMinutes', transitionAlarmMinutes.toString()); }, [transitionAlarmMinutes]);
  useEffect(() => { localStorage.setItem('alarmType', alarmType); }, [alarmType]);
  useEffect(() => { localStorage.setItem('customAlarmFile', customAlarmFile || ''); }, [customAlarmFile]);
  useEffect(() => { localStorage.setItem('mainCountdownTargetDate', mainCountdownTargetDate); }, [mainCountdownTargetDate]);
  useEffect(() => { localStorage.setItem('customScheduleTypes', JSON.stringify(customScheduleTypes)); }, [customScheduleTypes]);
  useEffect(() => { localStorage.setItem('availableCurrencies', JSON.stringify(availableCurrencies)); }, [availableCurrencies]);
  useEffect(() => { localStorage.setItem('selectedCurrency', selectedCurrency); }, [selectedCurrency]);

  useEffect(() => {
    localStorage.setItem('wishlistItems', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('customCountdowns', JSON.stringify(customCountdowns));
  }, [customCountdowns]);

  useEffect(() => {
    localStorage.setItem('selectedScheduleType', selectedScheduleType);
  }, [selectedScheduleType]);

  useEffect(() => {
    localStorage.setItem('bootcampTimeBlocks', JSON.stringify(bootcampTimeBlocks));
  }, [bootcampTimeBlocks]);

  useEffect(() => {
    localStorage.setItem('growthTimeBlocks', JSON.stringify(growthTimeBlocks));
  }, [growthTimeBlocks]);

  useEffect(() => {
    localStorage.setItem('restTimeBlocks', JSON.stringify(restTimeBlocks));
  }, [restTimeBlocks]);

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

  useEffect(() => {
    localStorage.setItem('projectTasks', JSON.stringify(projectTasks));
  }, [projectTasks]);

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.removeItem('enableAlarms');
    localStorage.removeItem('hardStopAlarmSound');
    localStorage.removeItem('transitionAlarmSound');
  }, []);

  useEffect(() => {
    localStorage.setItem('calculatorHistory', JSON.stringify(calculatorHistory));
  }, [calculatorHistory]);

  useEffect(() => {
    localStorage.setItem('reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('ngnToUsdRate', JSON.stringify(ngnToUsdRate));
  }, [ngnToUsdRate]);

  // Reminder Checking System
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const currentDate = now.toISOString().split('T')[0];
      const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];

      reminders.forEach(reminder => {
        if (!reminder.isActive) return;

        let shouldTrigger = false;

        if (reminder.isRecurring) {
          // Check recurring reminders
          if (reminder.recurringDays.includes(currentDay) && reminder.time === currentTime) {
            shouldTrigger = true;
          }
        } else {
          // Check one-time reminders
          if (reminder.date === currentDate && reminder.time === currentTime) {
            shouldTrigger = true;
          }
        }

        if (shouldTrigger) {
          // Check if we already triggered this reminder in the last minute
          const lastTriggered = reminder.lastTriggered;
          const oneMinuteAgo = new Date(now.getTime() - 60000).toISOString();
          
          if (!lastTriggered || lastTriggered < oneMinuteAgo) {
            triggerReminderAlarm(reminder);
            
            // Update last triggered time
            setReminders(prev => 
              prev.map(r => 
                r.id === reminder.id 
                  ? { ...r, lastTriggered: now.toISOString() }
                  : r
              )
            );
          }
        }
      });
    };

    // Check reminders every 30 seconds
    const reminderInterval = setInterval(checkReminders, 30000);
    
    // Also check immediately
    checkReminders();

    return () => clearInterval(reminderInterval);
  }, [reminders]);

  // Trigger Reminder Alarm Function
  const triggerReminderAlarm = useCallback((reminder: Reminder) => {
    console.log('🚨 REMINDER ALARM TRIGGERED:', reminder.title);
    
    // Play the disturbing alarm sound
    playSound('hardStop');
    
    // Show browser notification if permission granted
    if (notificationPermission === 'granted') {
      new Notification(`⏰ Reminder: ${reminder.title}`, {
        body: reminder.description || 'Time for your scheduled reminder!',
        icon: '/favicon.ico',
        requireInteraction: true,
        vibrate: [200, 100, 200, 100, 200]
      });
    }
    
    // Show alert as backup
    setTimeout(() => {
      alert(`🚨 REMINDER ALARM! 🚨\n\n${reminder.title}\n\n${reminder.description || 'Time for your scheduled reminder!'}`);
    }, 1000);
    
  }, [playSound, notificationPermission]);

  // Service Worker Registration and Setup
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('✅ Service Worker registered successfully:', registration);
          
          // Listen for messages from service worker
          navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data && event.data.type === 'REMINDER_ALARM') {
              triggerReminderAlarm(event.data.reminder);
            }
          });
          
          // Request background sync for reminders
          if ('sync' in registration) {
            registration.sync.register('reminder-check');
          }
        })
        .catch((error) => {
          console.error('❌ Service Worker registration failed:', error);
        });
    }

    // Request notification permission
    if ('Notification' in window && notificationPermission === 'default') {
      Notification.requestPermission().then(permission => {
        setNotificationPermission(permission);
      });
    }
  }, [triggerReminderAlarm, notificationPermission]);

  // Initialize Backup System
  useEffect(() => {
    initializeBackupSystem();
  }, []);

  useEffect(() => {
    const anyModalOpen = 
      selectedItem !== null ||
      isHistoryModalOpen ||
      isFormModalOpen ||
      isGoalSettingModalOpen ||
      isCustomCountdownModalOpen ||
      isAllNotesModalOpen ||
      isCalendarModalOpen ||
      showCurrentBlockModal ||
      isCalculatorModalOpen ||
      isReminderModalOpen;

    if (anyModalOpen || isLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [selectedItem, isHistoryModalOpen, isFormModalOpen, isGoalSettingModalOpen, isCustomCountdownModalOpen, isAllNotesModalOpen, isCalendarModalOpen, isLoading, showCurrentBlockModal, isCalculatorModalOpen, isReminderModalOpen]);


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
      totalCostUsd: totalNgn / ngnToUsdRate,
    };
  }, [wishlist, ngnToUsdRate]);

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
      setShowCurrentBlockModal(false);
      setIsCalculatorModalOpen(false);
      setIsReminderModalOpen(false);
      setReminderToEdit(null);
  };

  // Reminder Handlers
  const handleSaveReminder = useCallback((reminder: Reminder) => {
    setReminders(prev => {
      const existingIndex = prev.findIndex(r => r.id === reminder.id);
      if (existingIndex >= 0) {
        // Update existing
        const updated = [...prev];
        updated[existingIndex] = reminder;
        return updated;
      } else {
        // Add new
        return [...prev, reminder];
      }
    });
  }, []);

  const handleEditReminder = useCallback((reminder: Reminder) => {
    setReminderToEdit(reminder);
    setIsReminderModalOpen(true);
  }, []);

  const handleDeleteReminder = useCallback((id: string) => {
    if (confirm('Are you sure you want to delete this reminder?')) {
      setReminders(prev => prev.filter(r => r.id !== id));
    }
  }, []);

  const handleToggleReminderActive = useCallback((id: string) => {
    setReminders(prev => 
      prev.map(r => 
        r.id === id ? { ...r, isActive: !r.isActive } : r
      )
    );
  }, []);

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
        exchangeRateUsed: ngnToUsdRate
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

  const handleReactivateItem = useCallback((id: number, currentStatus: 'ticked_off' | 'deleted') => {
    setWishlist(prev => prev.map(item =>
      item.id === id ? { ...item, status: 'active' } : item
    ));
  }, []);
  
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

  const handleAddTimeBlock = useCallback((block: Omit<TimeBlock, 'id' | 'isCompleted'>, scheduleType: 'bootcamp' | 'growth' | 'rest') => {
    const newBlock = { ...block, id: `tb-${Date.now()}`, isCompleted: false };
    const updater = (prev: TimeBlock[]) => [...prev, newBlock].sort((a, b) => a.startTime.localeCompare(b.startTime));
    if (scheduleType === 'bootcamp') {
      setBootcampTimeBlocks(updater);
    } else if (scheduleType === 'growth') {
      setGrowthTimeBlocks(updater);
    } else {
      setRestTimeBlocks(updater);
    }
  }, []);

  const handleUpdateTimeBlock = useCallback((updatedBlock: TimeBlock, scheduleType: 'bootcamp' | 'growth' | 'rest') => {
    const updater = (prev: TimeBlock[]) => prev.map(b => (b.id === updatedBlock.id ? updatedBlock : b)).sort((a, b) => a.startTime.localeCompare(b.startTime));
    if (scheduleType === 'bootcamp') {
      setBootcampTimeBlocks(updater);
    } else if (scheduleType === 'growth') {
      setGrowthTimeBlocks(updater);
    } else {
      setRestTimeBlocks(updater);
    }
  }, []);

  const handleDeleteTimeBlock = useCallback((id: string, scheduleType: 'bootcamp' | 'growth' | 'rest') => {
    const updater = (prev: TimeBlock[]) => prev.filter(b => b.id !== id);
    if (scheduleType === 'bootcamp') {
      setBootcampTimeBlocks(updater);
    } else if (scheduleType === 'growth') {
      setGrowthTimeBlocks(updater);
    } else {
      setRestTimeBlocks(updater);
    }
  }, []);


  const handleMarkBlockComplete = useCallback((blockId: string) => {
    const updateBlocks = (blocks: TimeBlock[]) =>
      blocks.map(block =>
        block.id === blockId ? { ...block, isCompleted: true } : block
      );

    if (selectedScheduleType === 'bootcamp') {
      setBootcampTimeBlocks(updateBlocks);
    } else if (selectedScheduleType === 'growth') {
      setGrowthTimeBlocks(updateBlocks);
    } else {
        setRestTimeBlocks(updateBlocks);
    }
  }, [selectedScheduleType]);
  
  const handleViewBlockDetails = useCallback((block: TimeBlock) => {
    setCurrentBlockDetails(block);
    setShowCurrentBlockModal(true);
  }, []);


  const handleUpdateWeeklyGoalProgress = useCallback((goalId: string, progressChange: number) => {
    setWeeklyGoals(prevGoals =>
      prevGoals.map(goal =>
        goal.id === goalId
          ? { ...goal, currentProgress: Math.max(0, goal.currentProgress + progressChange) }
          : goal
      )
    );
  }, []);

  const handleOpenCalculatorModal = useCallback(() => setIsCalculatorModalOpen(true), []);
  const handleAddCalculationToHistory = useCallback((expression: string) => {
    setCalculatorHistory(prev => [expression, ...prev]);
  }, []);
  const handleDeleteCalculationHistory = useCallback((indexToDelete: number) => {
    setCalculatorHistory(prev => prev.filter((_, index) => index !== indexToDelete));
  }, []);
  const handleClearCalculatorHistory = useCallback(() => {
    setCalculatorHistory([]);
  }, []);

  const scrollToTop = () => {
    gsap.to(window, { duration: 0.5, scrollTo: 0, ease: "power2" });
  };
  
  const activeWishlistItems = useMemo(() => wishlist.filter(item => item.status === 'active'), [wishlist]);
  const archiveWishlistItems = useMemo(() => wishlist.filter(item => item.status !== 'active'), [wishlist]);

  const { currentBlock, nextBlock, timeToNextBlock } = useMemo(() => {
    const now = new Date();
    const currentTimeMinutes = now.getHours() * 60 + now.getMinutes();

    let current: TimeBlock | null = null;
    let next: TimeBlock | null = null;
    let timeToNext: number | null = null;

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

  const [currentDayOfWeek, setCurrentDayOfWeek] = useState(new Date().getDay());
  
  useEffect(() => {
    const updateDay = () => {
      setCurrentDayOfWeek(new Date().getDay());
    };
    const interval = setInterval(updateDay, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const today = new Date().getDay();
    if (today >= 1 && today <= 3) {
      setSelectedScheduleType('bootcamp');
    } else if (today >= 4 && today <= 6) {
      setSelectedScheduleType('growth');
    } else if (today === 0) { // Sunday
      setSelectedScheduleType('rest');
    }
  }, [currentDayOfWeek]);

  useEffect(() => {
    const updateAlarms = () => {
      const now = new Date();
      if (selectedScheduleType !== 'rest') {
        timeBlocks.forEach(block => {
          const [startHour, startMin] = block.startTime.split(':').map(Number);
          const [endHour, endMin] = block.endTime.split(':').map(Number);

          const blockStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin, 0).getTime();
          let blockEndMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endHour, endMin, 0).getTime();

          if (blockEndMs < blockStartMs) {
            blockEndMs += 24 * 60 * 60 * 1000;
          }

          const currentTimeMs = now.getTime();
          
          const startAlarmId = `${block.id}-start-${now.getDate()}`;
          if (enableBlockStartAlarm && currentTimeMs >= blockStartMs && currentTimeMs < blockStartMs + 2000 && !firedAlarmsRef.current.has(startAlarmId)) {
            playSound('blockStart');
            
            // Enhanced mobile notification support
            if (notificationPermission === 'granted') {
              if ('serviceWorker' in navigator && 'PushManager' in window) {
                // Use service worker for better mobile support
                navigator.serviceWorker.ready.then(registration => {
                  registration.showNotification(`🚀 Block Started: ${block.title}`, {
                    body: `Time to focus on: ${block.description || block.title}`,
                    icon: '/favicon.ico',
                    badge: '/favicon.ico',
                    vibrate: [200, 100, 200, 100, 200],
                    requireInteraction: true,
                    silent: false,
                    actions: [
                      { action: 'dismiss', title: 'Got it!' },
                      { action: 'snooze', title: 'Remind in 5min' }
                    ],
                    data: {
                      type: 'blockStart',
                      blockId: block.id,
                      timestamp: Date.now()
                    }
                  });
                }).catch(() => {
                  // Fallback to regular notification
                  new Notification(`Block Started: ${block.title}`);
                });
              } else {
                new Notification(`Block Started: ${block.title}`);
              }
            }
            
            setCurrentBlockDetails(block);
            setShowCurrentBlockModal(true);
            firedAlarmsRef.current.add(startAlarmId);
          }
          
          const transitionAlarmId = `${block.id}-transition-${now.getDate()}`;
          const transitionPointMs = blockEndMs - (transitionAlarmMinutes * 60 * 1000);
          if (enableTransitionAlarm && currentTimeMs >= transitionPointMs && currentTimeMs < transitionPointMs + 2000 && !firedAlarmsRef.current.has(transitionAlarmId)) {
            playSound('transition');
            
            // Enhanced mobile notification support for transition
            if (notificationPermission === 'granted') {
              if ('serviceWorker' in navigator && 'PushManager' in window) {
                navigator.serviceWorker.ready.then(registration => {
                  registration.showNotification(`⏰ Transition Alert: ${block.title}`, {
                    body: `This block ends in ${transitionAlarmMinutes} minutes. Prepare for the next activity!`,
                    icon: '/favicon.ico',
                    badge: '/favicon.ico',
                    vibrate: [100, 50, 100, 50, 100],
                    requireInteraction: false,
                    silent: false,
                    actions: [
                      { action: 'dismiss', title: 'Acknowledged' }
                    ],
                    data: {
                      type: 'transition',
                      blockId: block.id,
                      timestamp: Date.now()
                    }
                  });
                }).catch(() => {
                  new Notification(`${block.title} ends in ${transitionAlarmMinutes} minutes!`);
                });
              } else {
                new Notification(`${block.title} ends in ${transitionAlarmMinutes} minutes!`);
              }
            }
            
            firedAlarmsRef.current.add(transitionAlarmId);
          }
        });

        if (now.getHours() === 0 && now.getMinutes() < 1) {
          firedAlarmsRef.current.clear();
        }
      }
    };

    const alarmInterval = setInterval(updateAlarms, 1000);
    updateAlarms();
    return () => clearInterval(alarmInterval);
  }, [timeBlocks, selectedScheduleType, enableBlockStartAlarm, enableTransitionAlarm, transitionAlarmMinutes, playSound, notificationPermission, currentDayOfWeek]);


  const handlePageChange = (page: Page, subTab?: TrackingSubTab) => {
    // Handle direct tracking pages for mobile navigation
    if (['gomycode', 'books', 'projects', 'habits'].includes(page)) {
      setCurrentPage(page);
      setTrackingSubTab(page as TrackingSubTab);
    } else {
      setCurrentPage(page);
      if (page === 'tracking' && subTab) {
        setTrackingSubTab(subTab);
      }
    }
  };

  const trackingTabsInfo = [
    { key: 'gomycode' as TrackingSubTab, label: 'GOMYCODE' },
    { key: 'books' as TrackingSubTab, label: 'Books' },
    { key: 'projects' as TrackingSubTab, label: 'Projects' },
    { key: 'habits' as TrackingSubTab, label: 'Habits' },
  ];

  if (isLoading) {
    return <LoadingScreen onComplete={() => {
      setIsLoading(false);
      setShowOnboarding(true);
    }} />;
  }

  return (
    <div className="bg-gray-900 min-h-screen font-poppins text-white relative">
      <OnboardingModal 
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={() => setShowOnboarding(false)}
      />
      <Navbar
        currentPage={currentPage}
        currentTrackingSubTab={trackingSubTab}
        onPageChange={handlePageChange}
      />

      {/* Mobile Navigation */}
      <MobileNavigation
        currentPage={currentPage}
        setCurrentPage={handlePageChange}
      />

      {/* Main Content Area - Conditionally render based on currentPage */}
      {(currentPage === 'home' || currentPage === 'dashboard') && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <RealTimeClock />
          <Dashboard
            timeBlocks={timeBlocks}
            weeklyGoals={weeklyGoals}
            habits={habits}
            books={books}
            projectTasks={projectTasks}
            gomycodeModules={gomycodeModules}
            currentBlock={currentBlock}
            nextBlock={nextBlock}
            onMarkComplete={handleMarkBlockComplete}
            onViewDetails={handleViewBlockDetails}
          />
        </div>

      )}

      {currentPage === 'wishlist' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* Header Section with Clock and Countdown */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-4">
              Personal Wishlist
            </h1>
            <h2 className="text-2xl md:text-3xl font-bold text-teal-300 mb-8">
              Savings Tracker
            </h2>
            
            {/* Real-time Clock */}
            <RealTimeClock />
            
            {/* Countdown Timer */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-300 mb-4">Time Until Goal</h3>
              <div 
                onClick={() => setIsCalendarModalOpen(true)} 
                className="cursor-pointer hover:scale-105 transition-transform duration-200"
                title="Click to open calendar"
              >
                <Countdown targetDate="2025-10-31T00:00:00" />
              </div>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-1/3 md:pr-8">
              <div className="sticky top-24">
                <SavingsTracker
                  savedAmount={savedAmount}
                  totalCostNgn={totalCostNgn}
                  totalCostUsd={totalCostUsd}
                  ngnToUsdRate={ngnToUsdRate}
                  onSave={handleSave}
                  onRemove={handleRemove}
                  onShowHistory={() => setIsHistoryModalOpen(true)}
                  onAddItem={() => handleOpenFormModal(null)}
                  onResetSavings={handleResetSavings}
                  onSetGoal={() => setIsGoalSettingModalOpen(true)}
                  onAddCustomCountdown={() => setIsCustomCountdownModalOpen(true)}
                  onOpenCalculator={handleOpenCalculatorModal}
                />
                <div className="mt-8 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setIsAllNotesModalOpen(true)}
                      className="bg-purple-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-600 transition-colors duration-300 text-sm"
                    >
                      View All Notes
                    </button>
                    <button
                      onClick={() => setIsCalendarModalOpen(true)}
                      className="bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-600 transition-colors duration-300 text-sm"
                    >
                      Calendar
                    </button>
                  </div>
                </div>
                
                {/* Quick Navigation */}
                <QuickNavigation items={activeWishlistItems} />
              </div>
            </div>
            <div className="w-full md:w-2/3">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-8">
                Active Wishlist
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activeWishlistItems.map(item => (
                  <WishlistItemCard
                    key={item.id}
                    item={item}
                    onCardClick={() => handleOpenDetailsModal(item)}
                    onDelete={() => handleDeleteItem(item.id)}
                    onEdit={() => handleOpenFormModal(item)}
                    onToggleStatus={handleToggleItemStatus}
                    onAddNote={handleAddNote}
                    onDeleteNote={handleDeleteNote}
                  />
                ))}
              </div>
              <ArchiveList
                items={archiveWishlistItems}
                onReactivate={handleReactivateItem}
                onPermanentDelete={handlePermanentDelete}
              />
            </div>
          </div>
        </div>
      )}

      {currentPage === 'scheduler' && (
        <Scheduler
          timeBlocks={timeBlocks}
          selectedScheduleType={selectedScheduleType}
          onSelectScheduleType={setSelectedScheduleType}
          onAddTimeBlock={(block) => handleAddTimeBlock(block, selectedScheduleType)}
          onUpdateTimeBlock={(block) => handleUpdateTimeBlock(block, selectedScheduleType)}
          onDeleteTimeBlock={(id) => handleDeleteTimeBlock(id, selectedScheduleType)}
          onMarkComplete={handleMarkBlockComplete}
          onViewDetails={handleViewBlockDetails}
          enableAlarms={enableTransitionAlarm || enableBlockStartAlarm}
          transitionAlarmMinutes={transitionAlarmMinutes}
          playSound={playSound}
        />
      )}

      {currentPage === 'tracking' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
            Progress Tracking
          </h2>
          <div className="flex justify-center flex-wrap gap-2 mb-8">
            {trackingTabsInfo.map(tab => (
               <button
                key={tab.key}
                onClick={() => setTrackingSubTab(tab.key)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  trackingSubTab === tab.key ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {trackingSubTab === 'gomycode' && <GOMYCODETracker modules={gomycodeModules} onToggleModule={handleToggleGomycodeModule} />}
          {trackingSubTab === 'books' && <BookTracker books={books} onAddBook={handleAddBook} onUpdateBook={handleUpdateBook} onDeleteBook={handleDeleteBook} />}
          {trackingSubTab === 'projects' && (
            <>
              <ProjectTracker tasks={projectTasks} onAddTask={handleAddProjectTask} onUpdateTask={handleUpdateProjectTask} onDeleteTask={handleDeleteProjectTask} />
              <div className="text-center mt-6">
                <button onClick={handleClearAllProjectTasks} className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors duration-300">
                  Clear All Projects
                </button>
              </div>
            </>
          )}
          {trackingSubTab === 'habits' && <HabitTracker habits={habits} onAddHabit={handleAddHabit} onToggleHabitDay={handleToggleHabitDay} onDeleteHabit={handleDeleteHabit} />}
        </div>
      )}

      {/* Individual Tracking Pages for Mobile */}
      {currentPage === 'gomycode' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
            🎓 GOMYCODE Progress
          </h2>
          <GOMYCODETracker modules={gomycodeModules} onToggleModule={handleToggleGomycodeModule} />
        </div>
      )}

      {currentPage === 'books' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
            📚 Book Tracker
          </h2>
          <BookTracker books={books} onAddBook={handleAddBook} onUpdateBook={handleUpdateBook} onDeleteBook={handleDeleteBook} />
        </div>
      )}

      {currentPage === 'projects' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
            💼 Project Tracker
          </h2>
          <ProjectTracker tasks={projectTasks} onAddTask={handleAddProjectTask} onUpdateTask={handleUpdateProjectTask} onDeleteTask={handleDeleteProjectTask} />
          <div className="text-center mt-6">
            <button onClick={handleClearAllProjectTasks} className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors duration-300">
              Clear All Projects
            </button>
          </div>
        </div>
      )}

      {currentPage === 'habits' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
            ✅ Habit Tracker
          </h2>
          <HabitTracker habits={habits} onAddHabit={handleAddHabit} onToggleHabitDay={handleToggleHabitDay} onDeleteHabit={handleDeleteHabit} />
        </div>
      )}

      {currentPage === 'reminders' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white text-center flex-1">
              ⏰ Reminders
            </h2>
            <button
              onClick={() => {
                setReminderToEdit(null);
                setIsReminderModalOpen(true);
              }}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors duration-300 flex items-center space-x-2 shadow-lg"
            >
              <span className="text-xl">➕</span>
              <span>New Reminder</span>
            </button>
          </div>
          
          <div className="bg-gray-900 rounded-2xl p-6 shadow-2xl">
            <ReminderList
              reminders={reminders}
              onEdit={handleEditReminder}
              onDelete={handleDeleteReminder}
              onToggleActive={handleToggleReminderActive}
            />
          </div>
        </div>
      )}

{currentPage === 'settings' && (
        <Settings
          enableTransitionAlarm={enableTransitionAlarm}
          enableBlockStartAlarm={enableBlockStartAlarm}
          alarmVolume={alarmVolume}
          transitionAlarmMinutes={transitionAlarmMinutes}
          selectedScheduleType={selectedScheduleType}
          customScheduleTypes={customScheduleTypes}
          availableCurrencies={availableCurrencies}
          selectedCurrency={selectedCurrency}
          onToggleTransitionAlarm={() => setEnableTransitionAlarm(!enableTransitionAlarm)}
          onToggleBlockStartAlarm={() => setEnableBlockStartAlarm(!enableBlockStartAlarm)}
          onVolumeChange={setAlarmVolume}
          onTransitionAlarmMinutesChange={setTransitionAlarmMinutes}
          onScheduleTypeChange={setSelectedScheduleType}
          onCreateCustomSchedule={handleCreateCustomSchedule}
          onDeleteCustomSchedule={handleDeleteCustomSchedule}
          onAddCurrency={handleAddCurrency}
          onDeleteCurrency={handleDeleteCurrency}
          onUpdateCurrencyRate={handleUpdateCurrencyRate}
          onCurrencyChange={setSelectedCurrency}
          onDataClear={handleClearData}
          onExportData={handleExportData}
          onImportData={handleImportData}
          onTestAlarm={() => playSound('hardStop')}
          alarmType={alarmType}
          customAlarmFile={customAlarmFile}
          onAlarmTypeChange={setAlarmType}
          onCustomAlarmFileChange={setCustomAlarmFile}
          onTestMobileNotification={() => {
            if (notificationPermission === 'granted') {
              new Notification('Test Notification', {
                body: 'This is a test notification from PWST!',
                icon: '/favicon.ico'
              });
            } else {
              requestNotificationPermission();
            }
          }}
        />
      )}

      {/* Modals */}
      {selectedItem && <ItemDetailsModal item={selectedItem} onClose={handleCloseModals} onDoubleClick={handleCloseModals} onAddNote={handleAddNote} onDeleteNote={handleDeleteNote} />}
      {isHistoryModalOpen && <SavingsHistoryModal history={savingsHistory} onClose={handleCloseModals} onDelete={handleDeleteRecord} ngnToUsdRate={ngnToUsdRate} />}
      {isFormModalOpen && <ItemFormModal onClose={handleCloseModals} onSave={handleSaveItem} itemToEdit={itemToEdit} />}
      {isGoalSettingModalOpen && <GoalSettingModal isOpen={isGoalSettingModalOpen} onClose={handleCloseModals} onSetGoal={handleSetNewGoal} currentTotalCostNgn={totalCostNgn} />}
      {isCustomCountdownModalOpen && <CustomCountdownModal isOpen={isCustomCountdownModalOpen} onClose={handleCloseModals} onAddCustomCountdown={handleAddCustomCountdown} />}
      {isAllNotesModalOpen && <AllNotesModal isOpen={isAllNotesModalOpen} onClose={handleCloseModals} wishlist={wishlist} onAddNote={handleAddNote} onDeleteNote={handleDeleteNote} />}
      {isCalendarModalOpen && <CalendarModal isOpen={isCalendarModalOpen} onClose={handleCloseModals} wishlist={wishlist} onAddNote={handleAddNote} onDeleteNote={handleDeleteNote} />}
      <CurrentBlockModal 
        isOpen={showCurrentBlockModal} 
        onClose={() => setShowCurrentBlockModal(false)} 
        block={currentBlockDetails} 
        onMarkComplete={handleMarkBlockComplete}
      />
      
      <CalculatorModal 
        isOpen={isCalculatorModalOpen} 
        onClose={handleCloseModals} 
        history={calculatorHistory} 
        onAddHistory={handleAddCalculationToHistory} 
        onDeleteHistory={handleDeleteCalculationHistory} 
        onClearHistory={handleClearCalculatorHistory} 
      />

      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={handleCloseModals}
        onSave={handleSaveReminder}
        reminderToEdit={reminderToEdit}
      />

      {/* Visual Alarm Indicator */}
      {showVisualAlarm && (
        <div className="fixed inset-0 z-[300] pointer-events-none animate-alarm-shake">
          {/* Full screen red flash overlay */}
          <div className="absolute inset-0 animate-alarm-flash"></div>
          
          {/* Multiple pulsing borders for more chaos */}
          <div className="absolute inset-2 border-8 border-red-500 rounded-lg animate-ping"></div>
          <div className="absolute inset-8 border-4 border-yellow-400 rounded-lg animate-ping" style={{ animationDelay: '0.2s' }}></div>
          <div className="absolute inset-12 border-2 border-orange-500 rounded-lg animate-ping" style={{ animationDelay: '0.4s' }}></div>
          
          {/* Center alarm icon with multiple effects */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-red-600 text-white p-8 rounded-full shadow-2xl animate-alarm-pulse">
              <svg className="w-20 h-20 animate-spin" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          
          {/* Large warning text in center */}
          <div className="absolute inset-0 flex items-center justify-center mt-32">
            <div className="bg-black bg-opacity-80 text-red-400 px-8 py-4 rounded-lg text-4xl font-black animate-pulse border-4 border-red-500">
              🚨 ALARM ACTIVE 🚨
            </div>
          </div>
          
          {/* Corner warning indicators with more chaos */}
          <div className="absolute top-4 left-4 bg-red-600 text-white px-6 py-3 rounded-lg font-black text-xl animate-bounce border-4 border-yellow-400">
            ⚠️ URGENT
          </div>
          <div className="absolute top-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg font-black text-xl animate-bounce border-4 border-yellow-400" style={{ animationDelay: '0.1s' }}>
            URGENT ⚠️
          </div>
          <div className="absolute bottom-4 left-4 bg-red-600 text-white px-6 py-3 rounded-lg font-black text-xl animate-bounce border-4 border-yellow-400" style={{ animationDelay: '0.2s' }}>
            ⚠️ URGENT
          </div>
          <div className="absolute bottom-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg font-black text-xl animate-bounce border-4 border-yellow-400" style={{ animationDelay: '0.3s' }}>
            URGENT ⚠️
          </div>
          
          {/* Additional flashing elements */}
          <div className="absolute top-1/2 left-8 transform -translate-y-1/2 bg-yellow-400 text-black px-4 py-2 rounded-full font-bold animate-ping">
            🔔
          </div>
          <div className="absolute top-1/2 right-8 transform -translate-y-1/2 bg-yellow-400 text-black px-4 py-2 rounded-full font-bold animate-ping" style={{ animationDelay: '0.5s' }}>
            🔔
          </div>
        </div>
      )}

      {/* Sticky Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 left-8 bg-teal-500 text-white p-4 rounded-full shadow-lg hover:bg-teal-600 transition-colors duration-300 z-40 animate-bounce"
          aria-label="Back to top"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default App;
