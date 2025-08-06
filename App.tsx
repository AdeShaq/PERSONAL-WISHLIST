import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { wishlistItems as initialWishlistItems, NGN_TO_USD_RATE } from './constants';
import { WishlistItem, SavingsRecord, CustomCountdown } from './types';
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
import AllNotesModal from './components/AllNotesModal'; // Import the new AllNotesModal
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
gsap.registerPlugin(ScrollToPlugin);

const App: React.FC = () => {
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

  const [selectedItem, setSelectedItem] = useState<WishlistItem | null>(null);
  const [itemToEdit, setItemToEdit] = useState<WishlistItem | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isGoalSettingModalOpen, setIsGoalSettingModalOpen] = useState(false);
  const [isCustomCountdownModalOpen, setIsCustomCountdownModalOpen] = useState(false);
  const [isAllNotesModalOpen, setIsAllNotesModalOpen] = useState(false); // New state for AllNotesModal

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
      setIsAllNotesModalOpen(false); // Close AllNotesModal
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

  const handleToggleItemStatus = (id: number, currentStatus: 'active' | 'ticked_off') => {
    setWishlist(prev => prev.map(item =>
      item.id === id
        ? { ...item, status: currentStatus === 'active' ? 'ticked_off' : 'active' }
        : item
    ));
  };
  
  // UPDATED: handleAddNote now accepts an optional noteId for editing
  const handleAddNote = (itemId: number, noteText: string, noteColor: string, noteId?: number) => {
    setWishlist(prev => prev.map(item => {
      if (item.id === itemId) {
        if (noteId) {
          // Editing existing note
          return {
            ...item,
            notes: item.notes.map(note =>
              note.id === noteId ? { ...note, text: noteText, color: noteColor } : note
            ),
          };
        } else {
          // Adding new note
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

  const activeWishlistItems = useMemo(() => wishlist.filter(item => item.status === 'active'), [wishlist]);
  const archiveWishlistItems = useMemo(() => wishlist.filter(item => item.status !== 'active'), [wishlist]);

  // Scroll to top function
  const scrollToTop = () => {
    gsap.to(window, { duration: 1, scrollTo: { y: 0 }, ease: "power2.out" });
  };

  return (
    <div className="bg-gray-900 min-h-screen font-poppins text-white relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-teal-300">
            Personal Wishlist Savings Tracker
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
            Tracking my savings progress towards acquiring these awesome gadgets.
          </p>
        </header>

        {/* Real-Time Date and Time Card */}
        <RealTimeClock />

        {/* Main Countdown Timer */}
        <Countdown targetDate="2025-10-31T00:00:00" />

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
            onAddCustomCountdown={() => setIsCustomCountdownModalOpen(true)}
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
          <ArchiveList items={archiveWishlistItems} onReactivate={handleToggleItemStatus} />
        )}

      </div>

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

      {/* Sticky Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 bg-teal-500 text-white p-4 rounded-full shadow-lg hover:bg-teal-600 transition-colors duration-300 z-50 animate-bounce"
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
