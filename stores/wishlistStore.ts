import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WishlistItem, SavingsRecord, WishlistItemNote } from '../types';
import { wishlistItems, NGN_TO_USD_RATE } from '../constants';

interface WishlistState {
  wishlist: WishlistItem[];
  savedAmount: number;
  savingsHistory: SavingsRecord[];
  selectedItem: WishlistItem | null;
  itemToEdit: WishlistItem | null;
  setSelectedItem: (item: WishlistItem | null) => void;
  setItemToEdit: (item: WishlistItem | null) => void;
  addWishlistItem: (itemData: Omit<WishlistItem, 'id' | 'priceUsd' | 'status' | 'notes'>) => void;
  updateWishlistItem: (id: number, itemData: Omit<WishlistItem, 'id' | 'priceUsd' | 'status' | 'notes'>) => void;
  deleteWishlistItem: (id: number) => void;
  toggleWishlistItemStatus: (id: number, currentStatus: 'active' | 'ticked_off') => void;
  reactivateWishlistItem: (id: number) => void;
  permanentlyDeleteWishlistItem: (id: number) => void;
  addNoteToWishlistItem: (itemId: number, noteText: string, noteColor: string, noteId?: number) => void;
  deleteNoteFromWishlistItem: (itemId: number, noteId: number) => void;
  addSavings: (amountNgn: number, originalInputCurrency: 'NGN' | 'USD', originalInputAmount: number) => void;
  removeSavings: (amountNgn: number, originalInputCurrency: 'NGN' | 'USD', originalInputAmount: number) => void;
  deleteSavingsRecord: (id: number) => void;
  resetSavings: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      wishlist: wishlistItems,
      savedAmount: 0,
      savingsHistory: [],
      selectedItem: null,
      itemToEdit: null,
      setSelectedItem: (item) => set({ selectedItem: item }),
      setItemToEdit: (item) => set({ itemToEdit: item }),
      addWishlistItem: (itemData) =>
        set((state) => {
          const newWishlistItem: WishlistItem = {
            ...itemData,
            id: Date.now(),
            priceUsd: itemData.priceNgn / NGN_TO_USD_RATE,
            status: 'active',
            notes: [],
          };
          return { wishlist: [...state.wishlist, newWishlistItem] };
        }),
      updateWishlistItem: (id, itemData) =>
        set((state) => ({
          wishlist: state.wishlist.map((item) =>
            item.id === id
              ? { ...item, ...itemData, priceUsd: itemData.priceNgn / NGN_TO_USD_RATE }
              : item
          ),
        })),
      deleteWishlistItem: (id) =>
        set((state) => ({
          wishlist: state.wishlist.map((item) =>
            item.id === id ? { ...item, status: 'deleted' } : item
          ),
        })),
      toggleWishlistItemStatus: (id, currentStatus) =>
        set((state) => ({
          wishlist: state.wishlist.map((item) =>
            item.id === id
              ? { ...item, status: currentStatus === 'active' ? 'ticked_off' : 'active' }
              : item
          ),
        })),
      reactivateWishlistItem: (id) =>
        set((state) => ({
          wishlist: state.wishlist.map((item) =>
            item.id === id ? { ...item, status: 'active' } : item
          ),
        })),
      permanentlyDeleteWishlistItem: (id) =>
        set((state) => ({
          wishlist: state.wishlist.filter((item) => item.id !== id),
        })),
      addNoteToWishlistItem: (itemId, noteText, noteColor, noteId) =>
        set((state) => ({
          wishlist: state.wishlist.map((item) => {
            if (item.id === itemId) {
              if (noteId) {
                return {
                  ...item,
                  notes: item.notes.map((note) =>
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
          }),
        })),
      deleteNoteFromWishlistItem: (itemId, noteId) =>
        set((state) => ({
          wishlist: state.wishlist.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  notes: item.notes.filter((note) => note.id !== noteId),
                }
              : item
          ),
        })),
      addSavings: (amountNgn, originalInputCurrency, originalInputAmount) =>
        set((state) => {
          const newRecord: SavingsRecord = {
            id: Date.now(),
            date: new Date().toISOString(),
            amount: amountNgn,
            type: 'add',
            originalAmount: originalInputAmount,
            originalCurrency: originalInputCurrency,
          };
          return {
            savedAmount: state.savedAmount + amountNgn,
            savingsHistory: [newRecord, ...state.savingsHistory],
          };
        }),
      removeSavings: (amountNgn, originalInputCurrency, originalInputAmount) =>
        set((state) => {
          const newRecord: SavingsRecord = {
            id: Date.now(),
            date: new Date().toISOString(),
            amount: amountNgn,
            type: 'remove',
            originalAmount: originalInputAmount,
            originalCurrency: originalInputCurrency,
          };
          return {
            savedAmount: Math.max(0, state.savedAmount - amountNgn),
            savingsHistory: [newRecord, ...state.savingsHistory],
          };
        }),
      deleteSavingsRecord: (id) =>
        set((state) => {
          const recordToDelete = state.savingsHistory.find((record) => record.id === id);
          if (recordToDelete) {
            const newSavedAmount =
              recordToDelete.type === 'add'
                ? state.savedAmount - recordToDelete.amount
                : state.savedAmount + recordToDelete.amount;
            return {
              savedAmount: newSavedAmount,
              savingsHistory: state.savingsHistory.filter((record) => record.id !== id),
            };
          }
          return {};
        }),
      resetSavings: () => set({ savedAmount: 0, savingsHistory: [] }),
    }),
    {
      name: 'pwst-wishlist-storage',
    }
  )
);
