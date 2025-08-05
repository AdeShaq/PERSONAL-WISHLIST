import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { wishlistItems as initialWishlistItems, NGN_TO_USD_RATE } from './constants';
import { WishlistItem, SavingsRecord } from './types';
import WishlistItemCard from './components/WishlistItemCard';
import ItemDetailsModal from './components/ItemDetailsModal';
import SavingsTracker from './components/SavingsTracker';
import Countdown from './components/Countdown';
import SavingsHistoryModal from './components/SavingsHistoryModal';
import ItemFormModal from './components/AddItemModal';

const App: React.FC = () => {
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    try {
      const savedWishlist = localStorage.getItem('wishlistItems');
      return savedWishlist ? JSON.parse(savedWishlist) : initialWishlistItems;
    } catch (error) {
      console.error("Error parsing wishlist from localStorage", error);
      return initialWishlistItems;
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

  const [selectedItem, setSelectedItem] = useState<WishlistItem | null>(null);
  const [itemToEdit, setItemToEdit] = useState<WishlistItem | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('savedAmount', JSON.stringify(savedAmount));
    localStorage.setItem('savingsHistory', JSON.stringify(savingsHistory));
  }, [savedAmount, savingsHistory]);

  useEffect(() => {
    localStorage.setItem('wishlistItems', JSON.stringify(wishlist));
  }, [wishlist]);


  const { totalCostNgn, totalCostUsd } = useMemo(() => {
    const totalNgn = wishlist.reduce((total, item) => total + item.priceNgn, 0);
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
      setItemToEdit(null);
  };

  // UPDATED: handleSave now accepts originalInputCurrency and originalInputAmount
  const handleSave = (amountNgn: number, originalInputCurrency: 'NGN' | 'USD', originalInputAmount: number) => {
    if (amountNgn > 0) {
      setSavedAmount(prev => prev + amountNgn);
      const newRecord: SavingsRecord = {
        id: Date.now(),
        date: new Date().toISOString(),
        amount: amountNgn, // Stored as NGN equivalent for total calculations
        type: 'add',
        originalAmount: originalInputAmount, // Store the user's original input value
        originalCurrency: originalInputCurrency, // Store the user's original selected currency
      };
      setSavingsHistory(prev => [newRecord, ...prev]);
    }
  };

  const handleDeleteRecord = (id: number) => {
    setSavingsHistory(prevHistory => {
      const recordToDelete = prevHistory.find(record => record.id === id);
      if (recordToDelete) {
        // Adjust savedAmount based on the deleted record's type and NGN amount
        setSavedAmount(prev => {
          if (recordToDelete.type === 'add') {
            return prev - recordToDelete.amount;
          } else { // 'remove' type
            return prev + recordToDelete.amount; // Add back the removed amount
          }
        });
      }
      return prevHistory.filter(record => record.id !== id);
    });
  };
  
  const handleSaveItem = (itemData: Omit<WishlistItem, 'id' | 'priceUsd'>, id?: number) => {
    if (id) { // Editing existing item
      setWishlist(prev => prev.map(item =>
        item.id === id
          ? { ...item, ...itemData, priceUsd: itemData.priceNgn / NGN_TO_USD_RATE }
          : item
      ));
    } else { // Adding new item
      const newWishlistItem: WishlistItem = {
          ...itemData,
          id: Date.now(),
          priceUsd: itemData.priceNgn / NGN_TO_USD_RATE,
      };
      setWishlist(prev => [...prev, newWishlistItem]);
    }
  };

  const handleDeleteItem = (id: number) => {
      setWishlist(prev => prev.filter(item => item.id !== id));
  };
  
  // UPDATED: handleRemove now accepts originalInputCurrency and originalInputAmount
  const handleRemove = (amountNgn: number, originalInputCurrency: 'NGN' | 'USD', originalInputAmount: number) => {
    if (amountNgn > 0) {
        setSavedAmount(prev => Math.max(0, prev - amountNgn)); // Ensure savings don't go below 0
        const newRecord: SavingsRecord = {
            id: Date.now(),
            date: new Date().toISOString(),
            amount: amountNgn, // Stored as NGN equivalent
            type: 'remove',
            originalAmount: originalInputAmount, // Store the user's original input value
            originalCurrency: originalInputCurrency, // Store the user's original selected currency
        };
        setSavingsHistory(prev => [newRecord, ...prev]);
    }
  };

  // NEW: handleResetSavings function
  const handleResetSavings = () => {
    setSavedAmount(0); // Set saved amount to zero
    setSavingsHistory([]); // Clear savings history
    // The remaining amount will automatically update because it's derived from totalCostNgn - savedAmount
  };

  return (
    <div className="bg-gray-900 min-h-screen font-sans text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <header className="text-center mb-8 md:mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-teal-300">
            Personal Wishlist Savings Tracker
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
            Tracking my savings progress towards acquiring these awesome gadgets.
          </p>
        </header>
        
        <Countdown targetDate="2025-10-31T00:00:00" />

        <SavingsTracker
            totalCostNgn={totalCostNgn}
            totalCostUsd={totalCostUsd}
            savedAmount={savedAmount}
            onSave={handleSave}
            onRemove={handleRemove}
            onShowHistory={() => setIsHistoryModalOpen(true)}
            onAddItem={() => handleOpenFormModal(null)}
            onResetSavings={handleResetSavings}
        />
        <main id="wishlist-container" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 mt-12">
          {wishlist.map((item) => (
            <WishlistItemCard 
                key={item.id} 
                item={item} 
                onCardClick={handleOpenDetailsModal}
                onDelete={handleDeleteItem}
                onEdit={handleOpenFormModal}
            />
          ))}
        </main>
      </div>

      {selectedItem && (
        <ItemDetailsModal
          item={selectedItem}
          onClose={handleCloseModals}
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
    </div>
  );
};

export default App;
