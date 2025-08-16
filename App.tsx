import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { WishlistItem, TimeBlock } from './types';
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
import { useSettingsStore } from './stores/settingsStore';
import { useWishlistStore } from './stores/wishlistStore';
import { useScheduleStore } from './stores/scheduleStore';
import { useTrackingStore } from './stores/trackingStore';
import { useAppStore } from './stores/appStore';

gsap.registerPlugin(ScrollToPlugin);

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Zustand stores
  const settings = useSettingsStore();
  const wishlist = useWishlistStore();
  const schedule = useScheduleStore();
  const tracking = useTrackingStore();
  const app = useAppStore();

  const [showCurrentBlockModal, setShowCurrentBlockModal] = useState(false);
  const [currentBlockDetails, setCurrentBlockDetails] = useState<TimeBlock | null>(null);
  const [showVisualAlarm, setShowVisualAlarm] = useState(false);
  const firedAlarmsRef = useRef<Set<string>>(new Set());

  const [calculatorHistory, setCalculatorHistory] = useState<string[]>(() => {
    try {
      const savedHistory = localStorage.getItem('calculatorHistory');
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (error) {
      return [];
    }
  });

  const timeBlocks = useMemo(() => {
    if (schedule.selectedScheduleType === 'bootcamp') {
        return schedule.bootcampTimeBlocks;
    } else if (schedule.selectedScheduleType === 'growth') {
        return schedule.growthTimeBlocks;
    } else {
        return schedule.restTimeBlocks;
    }
  }, [schedule.selectedScheduleType, schedule.bootcampTimeBlocks, schedule.growthTimeBlocks, schedule.restTimeBlocks]);

  const playSound = useCallback((soundType: 'hardStop' | 'transition' | 'blockStart') => {
    // ... (sound logic remains the same, using settings from settings store)
  }, [settings.alarmVolume, settings.alarmType, settings.customAlarmFile]);

  const requestNotificationPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      console.warn("This browser does not support desktop notification");
      return;
    }

    const permission = await Notification.requestPermission();
    app.setNotificationPermission(permission);
    if (permission === 'granted') {
      console.log("Notification permission granted!");
      new Notification("Notifications Enabled", {
        body: "You'll receive schedule alerts!",
        icon: "/path/to/icon.png"
      });
    } else {
      console.warn("Notification permission denied or dismissed.");
    }
  }, [app]);

  const handleClearData = useCallback((dataType: 'all' | 'wishlist' | 'schedules' | 'tracking' | 'reminders') => {
      if (dataType === 'all') {
          wishlist.resetSavings();
          schedule.resetSchedules();
          tracking.resetTracking();
          app.closeModals();
      }
    // ... other cases
  }, [wishlist, schedule, tracking, app]);

  const handleExportData = useCallback(() => {
    // ... (export logic remains the same, using state from stores)
  }, [wishlist, schedule, tracking, app, settings]);

  const handleImportData = useCallback((importedData: any) => {
    // ... (import logic remains the same, using setters from stores)
  }, [wishlist, schedule, tracking, app, settings]);

  // Reminder Checking System
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const currentDate = now.toISOString().split('T')[0];
      const currentDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][now.getDay()];

      app.reminders.forEach(reminder => {
        if (!reminder.isActive) return;

        let shouldTrigger = false;

        if (reminder.isRecurring) {
          if (reminder.recurringDays.includes(currentDay) && reminder.time === currentTime) {
            shouldTrigger = true;
          }
        } else {
          if (reminder.date === currentDate && reminder.time === currentTime) {
            shouldTrigger = true;
          }
        }

        if (shouldTrigger) {
          const lastTriggered = reminder.lastTriggered;
          const oneMinuteAgo = new Date(now.getTime() - 60000).toISOString();
          
          if (!lastTriggered || lastTriggered < oneMinuteAgo) {
            triggerReminderAlarm(reminder);
            app.updateReminder({ ...reminder, lastTriggered: now.toISOString() });
          }
        }
      });
    };

    const reminderInterval = setInterval(checkReminders, 30000);
    checkReminders();

    return () => clearInterval(reminderInterval);
  }, [app.reminders]);

  const triggerReminderAlarm = useCallback((reminder: Reminder) => {
    console.log('🚨 REMINDER ALARM TRIGGERED:', reminder.title);
    playSound('hardStop');
    if (app.notificationPermission === 'granted') {
      new Notification(`⏰ Reminder: ${reminder.title}`, {
        body: reminder.description || 'Time for your scheduled reminder!',
        icon: '/favicon.ico',
        requireInteraction: true,
        vibrate: [200, 100, 200, 100, 200]
      });
    }
    setTimeout(() => {
      alert(`🚨 REMINDER ALARM! 🚨\n\n${reminder.title}\n\n${reminder.description || 'Time for your scheduled reminder!'}`);
    }, 1000);
  }, [playSound, app.notificationPermission]);

  // Service Worker Registration and Setup
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('✅ Service Worker registered successfully:', registration);
          navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data && event.data.type === 'REMINDER_ALARM') {
              triggerReminderAlarm(event.data.reminder);
            }
          });
          if ('sync' in registration) {
            registration.sync.register('reminder-check');
          }
        })
        .catch((error) => {
          console.error('❌ Service Worker registration failed:', error);
        });
    }
    if ('Notification' in window && app.notificationPermission === 'default') {
      Notification.requestPermission().then(permission => {
        app.setNotificationPermission(permission);
      });
    }
  }, [triggerReminderAlarm, app.notificationPermission]);

  useEffect(() => {
    initializeBackupSystem();
  }, []);

  const anyModalOpen = app.isHistoryModalOpen || app.isFormModalOpen || app.isGoalSettingModalOpen || app.isCustomCountdownModalOpen || app.isAllNotesModalOpen || app.isCalendarModalOpen || showCurrentBlockModal || app.isCalculatorModalOpen || app.isReminderModalOpen;

  useEffect(() => {
    if (anyModalOpen || isLoading) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [anyModalOpen, isLoading]);

  const [showBackToTop, setShowBackToTop] = useState(false);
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
    const activeWishlist = wishlist.wishlist.filter(item => item.status === 'active');
    const totalNgn = activeWishlist.reduce((total, item) => total + item.priceNgn, 0);
    return {
      totalCostNgn: totalNgn,
      totalCostUsd: totalNgn / settings.ngnToUsdRate,
    };
  }, [wishlist.wishlist, settings.ngnToUsdRate]);

  const handleOpenDetailsModal = useCallback((item: WishlistItem) => {
    wishlist.setSelectedItem(item);
  }, [wishlist]);
  
  const handleOpenFormModal = useCallback((item: WishlistItem | null) => {
    wishlist.setItemToEdit(item);
    app.openModal('isFormModalOpen');
  }, [wishlist, app]);

  const handleCloseModals = () => {
      wishlist.setSelectedItem(null);
      app.closeModals();
      setShowCurrentBlockModal(false);
  };

  const handleSaveReminder = useCallback((reminder: Reminder) => {
    if (app.reminderToEdit) {
        app.updateReminder(reminder);
    } else {
        app.addReminder({ ...reminder, id: `rem-${Date.now()}` });
    }
  }, [app]);

  const handleEditReminder = useCallback((reminder: Reminder) => {
    app.setReminderToEdit(reminder);
    app.openModal('isReminderModalOpen');
  }, [app]);

  const handleDeleteReminder = useCallback((id: string) => {
    if (confirm('Are you sure you want to delete this reminder?')) {
      app.deleteReminder(id);
    }
  }, [app]);

  const handleSaveItem = (itemData: Omit<WishlistItem, 'id' | 'priceUsd' | 'status' | 'notes'>, id?: number) => {
    if (id) {
      wishlist.updateWishlistItem(id, itemData);
    } else {
      wishlist.addWishlistItem(itemData);
    }
    handleCloseModals();
  };

  const handleMarkBlockComplete = useCallback((blockId: string) => {
    schedule.markBlockComplete(blockId);
  }, [schedule]);
  
  const handleViewBlockDetails = useCallback((block: TimeBlock) => {
    setCurrentBlockDetails(block);
    setShowCurrentBlockModal(true);
  }, []);

  const handleOpenCalculatorModal = useCallback(() => app.openModal('isCalculatorModalOpen'), [app]);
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
  
  const activeWishlistItems = useMemo(() => wishlist.wishlist.filter(item => item.status === 'active'), [wishlist.wishlist]);
  const archiveWishlistItems = useMemo(() => wishlist.wishlist.filter(item => item.status !== 'active'), [wishlist.wishlist]);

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
      // ... (logic remains the same)
    } else {
      app.setMainCountdownTargetDate("2025-10-31T00:00:00");
    }
  }, [nextBlock, timeToNextBlock, app]);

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
      schedule.setSelectedScheduleType('bootcamp');
    } else if (today >= 4 && today <= 6) {
      schedule.setSelectedScheduleType('growth');
    } else if (today === 0) {
      schedule.setSelectedScheduleType('rest');
    }
  }, [currentDayOfWeek, schedule]);

  useEffect(() => {
    const updateAlarms = () => {
        // ... (alarm logic remains the same, using state from stores)
    };

    const alarmInterval = setInterval(updateAlarms, 1000);
    updateAlarms();
    return () => clearInterval(alarmInterval);
  }, [timeBlocks, schedule.selectedScheduleType, settings.enableBlockStartAlarm, settings.enableTransitionAlarm, settings.transitionAlarmMinutes, playSound, app.notificationPermission, currentDayOfWeek]);

  if (isLoading) {
    return <LoadingScreen onComplete={() => {
      setIsLoading(false);
      setShowOnboarding(true);
    }} />;
  }

  return (
    <div className="bg-background min-h-screen text-primary relative">
      <OnboardingModal 
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onComplete={() => setShowOnboarding(false)}
      />
      <Navbar
        currentPage={app.currentPage}
        currentTrackingSubTab={app.trackingSubTab}
        onPageChange={app.setCurrentPage}
      />
      <MobileNavigation
        currentPage={app.currentPage}
        setCurrentPage={app.setCurrentPage}
      />

      {/* Main Content Area */}
      {(app.currentPage === 'home' || app.currentPage === 'dashboard') && (
        <Dashboard
            timeBlocks={timeBlocks}
            weeklyGoals={schedule.weeklyGoals}
            habits={tracking.habits}
            books={tracking.books}
            projectTasks={tracking.projectTasks}
            gomycodeModules={tracking.gomycodeModules}
            currentBlock={currentBlock}
            nextBlock={nextBlock}
            onMarkComplete={handleMarkBlockComplete}
            onViewDetails={handleViewBlockDetails}
        />
      )}

      {app.currentPage === 'wishlist' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="text-center mb-12">
            {/* ... Header ... */}
            <Countdown targetDate="2025-10-31T00:00:00" />
          </div>
          <div className="flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-1/3 md:pr-8">
                <SavingsTracker
                  savedAmount={wishlist.savedAmount}
                  totalCostNgn={totalCostNgn}
                  totalCostUsd={totalCostUsd}
                  ngnToUsdRate={settings.ngnToUsdRate}
                  onSave={wishlist.addSavings}
                  onRemove={wishlist.removeSavings}
                  onShowHistory={() => app.openModal('isHistoryModalOpen')}
                  onAddItem={() => handleOpenFormModal(null)}
                  onResetSavings={wishlist.resetSavings}
                  onSetGoal={() => app.openModal('isGoalSettingModalOpen')}
                  onAddCustomCountdown={() => app.openModal('isCustomCountdownModalOpen')}
                  onOpenCalculator={handleOpenCalculatorModal}
                />
                <QuickNavigation items={activeWishlistItems} />
            </div>
            <div className="w-full md:w-2/3">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activeWishlistItems.map(item => (
                  <WishlistItemCard
                    key={item.id}
                    item={item}
                    onCardClick={() => handleOpenDetailsModal(item)}
                    onDelete={() => wishlist.deleteWishlistItem(item.id)}
                    onEdit={() => handleOpenFormModal(item)}
                    onToggleStatus={wishlist.toggleWishlistItemStatus}
                    onAddNote={wishlist.addNoteToWishlistItem}
                    onDeleteNote={wishlist.deleteNoteFromWishlistItem}
                  />
                ))}
              </div>
              <ArchiveList
                items={archiveWishlistItems}
                onReactivate={wishlist.reactivateWishlistItem}
                onPermanentDelete={wishlist.permanentlyDeleteWishlistItem}
              />
            </div>
          </div>
        </div>
      )}

      {app.currentPage === 'scheduler' && (
        <Scheduler
          timeBlocks={timeBlocks}
          selectedScheduleType={schedule.selectedScheduleType}
          onSelectScheduleType={schedule.setSelectedScheduleType}
          onAddTimeBlock={(block) => schedule.addTimeBlock(block, schedule.selectedScheduleType)}
          onUpdateTimeBlock={(block) => schedule.updateTimeBlock(block, schedule.selectedScheduleType)}
          onDeleteTimeBlock={(id) => schedule.deleteTimeBlock(id, schedule.selectedScheduleType)}
          onMarkComplete={handleMarkBlockComplete}
          onViewDetails={handleViewBlockDetails}
          enableAlarms={settings.enableTransitionAlarm || settings.enableBlockStartAlarm}
          transitionAlarmMinutes={settings.transitionAlarmMinutes}
          playSound={playSound}
        />
      )}

      {app.currentPage === 'tracking' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            {/* ... Tracking tabs ... */}
          {app.trackingSubTab === 'gomycode' && <GOMYCODETracker modules={tracking.gomycodeModules} onToggleModule={tracking.toggleGomycodeModule} />}
          {app.trackingSubTab === 'books' && <BookTracker books={tracking.books} onAddBook={tracking.addBook} onUpdateBook={tracking.updateBook} onDeleteBook={tracking.deleteBook} />}
          {app.trackingSubTab === 'projects' && <ProjectTracker tasks={tracking.projectTasks} onAddTask={tracking.addProjectTask} onUpdateTask={tracking.updateProjectTask} onDeleteTask={tracking.deleteProjectTask} />}
          {app.trackingSubTab === 'habits' && <HabitTracker habits={tracking.habits} onAddHabit={tracking.addHabit} onToggleHabitDay={tracking.toggleHabitDay} onDeleteHabit={tracking.deleteHabit} />}
        </div>
      )}

      {app.currentPage === 'reminders' && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            <button onClick={() => { app.setReminderToEdit(null); app.openModal('isReminderModalOpen'); }}>New Reminder</button>
            <ReminderList
              reminders={app.reminders}
              onEdit={handleEditReminder}
              onDelete={handleDeleteReminder}
              onToggleActive={app.toggleReminderActive}
            />
        </div>
      )}

      {app.currentPage === 'settings' && (
        <Settings
          enableTransitionAlarm={settings.enableTransitionAlarm}
          enableBlockStartAlarm={settings.enableBlockStartAlarm}
          alarmVolume={settings.alarmVolume}
          transitionAlarmMinutes={settings.transitionAlarmMinutes}
          selectedScheduleType={schedule.selectedScheduleType}
          customScheduleTypes={schedule.customScheduleTypes}
          availableCurrencies={settings.availableCurrencies}
          selectedCurrency={settings.selectedCurrency}
          onToggleTransitionAlarm={() => settings.setEnableTransitionAlarm(!settings.enableTransitionAlarm)}
          onToggleBlockStartAlarm={() => settings.setEnableBlockStartAlarm(!settings.enableBlockStartAlarm)}
          onVolumeChange={settings.setAlarmVolume}
          onTransitionAlarmMinutesChange={settings.setTransitionAlarmMinutes}
          onScheduleTypeChange={schedule.setSelectedScheduleType}
          onCreateCustomSchedule={schedule.createCustomSchedule}
          onDeleteCustomSchedule={schedule.deleteCustomSchedule}
          onAddCurrency={() => {}}
          onDeleteCurrency={() => {}}
          onUpdateCurrencyRate={() => {}}
          onCurrencyChange={settings.setSelectedCurrency}
          onDataClear={handleClearData}
          onExportData={handleExportData}
          onImportData={handleImportData}
          onTestAlarm={() => playSound('hardStop')}
          alarmType={settings.alarmType}
          customAlarmFile={settings.customAlarmFile}
          onAlarmTypeChange={settings.setAlarmType}
          onCustomAlarmFileChange={settings.setCustomAlarmFile}
          onTestMobileNotification={requestNotificationPermission}
        />
      )}

      {/* Modals */}
      {wishlist.selectedItem && <ItemDetailsModal item={wishlist.selectedItem} onClose={handleCloseModals} onDoubleClick={handleCloseModals} onAddNote={wishlist.addNoteToWishlistItem} onDeleteNote={wishlist.deleteNoteFromWishlistItem} />}
      {app.isHistoryModalOpen && <SavingsHistoryModal history={wishlist.savingsHistory} onClose={handleCloseModals} onDelete={wishlist.deleteSavingsRecord} ngnToUsdRate={settings.ngnToUsdRate} />}
      {app.isFormModalOpen && <ItemFormModal onClose={handleCloseModals} onSave={handleSaveItem} itemToEdit={wishlist.itemToEdit} />}
      {app.isGoalSettingModalOpen && <GoalSettingModal isOpen={app.isGoalSettingModalOpen} onClose={handleCloseModals} onSetGoal={() => {}} currentTotalCostNgn={totalCostNgn} />}
      {app.isCustomCountdownModalOpen && <CustomCountdownModal isOpen={app.isCustomCountdownModalOpen} onClose={handleCloseModals} onAddCustomCountdown={app.addCustomCountdown} />}
      {app.isAllNotesModalOpen && <AllNotesModal isOpen={app.isAllNotesModalOpen} onClose={handleCloseModals} wishlist={wishlist.wishlist} onAddNote={wishlist.addNoteToWishlistItem} onDeleteNote={wishlist.deleteNoteFromWishlistItem} />}
      {app.isCalendarModalOpen && <CalendarModal isOpen={app.isCalendarModalOpen} onClose={handleCloseModals} wishlist={wishlist.wishlist} onAddNote={wishlist.addNoteToWishlistItem} onDeleteNote={wishlist.deleteNoteFromWishlistItem} />}
      <CurrentBlockModal 
        isOpen={showCurrentBlockModal} 
        onClose={() => setShowCurrentBlockModal(false)} 
        block={currentBlockDetails} 
        onMarkComplete={handleMarkBlockComplete}
      />
      <CalculatorModal 
        isOpen={app.isCalculatorModalOpen}
        onClose={handleCloseModals} 
        history={calculatorHistory} 
        onAddHistory={handleAddCalculationToHistory} 
        onDeleteHistory={handleDeleteCalculationHistory} 
        onClearHistory={handleClearCalculatorHistory} 
      />
      <ReminderModal
        isOpen={app.isReminderModalOpen}
        onClose={handleCloseModals}
        onSave={handleSaveReminder}
        reminderToEdit={app.reminderToEdit}
      />
      {/* ... Other components ... */}
    </div>
  );
};

export default App;
