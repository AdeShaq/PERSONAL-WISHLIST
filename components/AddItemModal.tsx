import React, { useState, useEffect, useRef } from 'react';
import { WishlistItem } from '../types'; // Adjust path if necessary
import { NGN_TO_USD_RATE } from '../constants'; // Import NGN_TO_USD_RATE
import { gsap } from 'gsap';

interface ItemFormModalProps {
  onClose: () => void;
  onSave: (itemData: Omit<WishlistItem, 'id' | 'priceUsd' | 'status' | 'notes'>, id?: number) => void;
  itemToEdit: WishlistItem | null;
}

const ItemFormModal: React.FC<ItemFormModalProps> = ({ onClose, onSave, itemToEdit }) => {
  const [name, setName] = useState('');
  const [priceNgn, setPriceNgn] = useState<number>(0);
  const [jijiUrl, setJijiUrl] = useState('');
  const [resellerUrl, setResellerUrl] = useState('');
  const [resellerName, setResellerName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState(''); // State for description

  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // GSAP animations for modal entry
    gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
    gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
    document.body.style.overflow = 'hidden'; // Prevent body scrolling
    return () => {
      document.body.style.overflow = 'auto'; // Re-enable body scrolling on unmount
    };
  }, []);

  useEffect(() => {
    if (itemToEdit) {
      setName(itemToEdit.name);
      setPriceNgn(itemToEdit.priceNgn);
      setJijiUrl(itemToEdit.jijiUrl);
      setResellerUrl(itemToEdit.resellerUrl);
      setResellerName(itemToEdit.resellerName);
      setImage(itemToEdit.image);
      setDescription(itemToEdit.description || ''); // Load existing description
    } else {
      // Reset form for new item
      setName('');
      setPriceNgn(0);
      setJijiUrl('');
      setResellerUrl('');
      setResellerName('');
      setImage('');
      setDescription('');
    }
  }, [itemToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || priceNgn <= 0) {
      // Using a simple alert for now, consider a custom modal for better UX
      alert('Please enter item name and a valid price (greater than 0).');
      return;
    }

    const itemData = {
      name: name.trim(),
      price: `₦${priceNgn.toLocaleString()}`, // Re-create original price string
      priceNgn,
      jijiUrl: jijiUrl.trim(),
      resellerUrl: resellerUrl.trim(),
      resellerName: resellerName.trim(),
      image: image.trim(),
      description: description.trim(), // Include description in saved data
    };
    onSave(itemData, itemToEdit?.id); // Pass itemToEdit.id if editing, otherwise undefined
    // onClose is called by onSave in App.tsx
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 opacity-0"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-form-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h2 id="item-form-modal-title" className="text-2xl font-bold text-white">
            {itemToEdit ? 'Edit Wishlist Item' : 'Add New Wishlist Item'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-grow space-y-4">
          <div>
            <label htmlFor="itemName" className="block text-sm font-medium text-gray-300 mb-1">Item Name</label>
            <input
              type="text"
              id="itemName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              placeholder="e.g., Macbook Pro 2021"
              required
            />
          </div>
          <div>
            <label htmlFor="itemPriceNgn" className="block text-sm font-medium text-gray-300 mb-1">Price (NGN)</label>
            <input
              type="number"
              id="itemPriceNgn"
              value={priceNgn === 0 ? '' : priceNgn}
              onChange={(e) => setPriceNgn(parseInt(e.target.value) || 0)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              placeholder="e.g., 1400000"
              required
              min="0"
            />
          </div>
          <div>
            <label htmlFor="itemImage" className="block text-sm font-medium text-gray-300 mb-1">Image URL</label>
            <input
              type="url"
              id="itemImage"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              placeholder="e.g., https://placehold.co/400x300/4F46E5/ffffff?text=Macbook+Pro"
            />
          </div>
          <div>
            <label htmlFor="itemDescription" className="block text-sm font-medium text-gray-300 mb-1">Description</label>
            <textarea
              id="itemDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              placeholder="Provide a detailed description of the item, its features, and how it helps your workflow."
              rows={4}
            />
          </div>
          <div>
            <label htmlFor="itemJijiUrl" className="block text-sm font-medium text-gray-300 mb-1">Jiji URL</label>
            <input
              type="url"
              id="itemJijiUrl"
              value={jijiUrl}
              onChange={(e) => setJijiUrl(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              placeholder="e.g., https://jiji.ng/..."
            />
          </div>
          <div>
            <label htmlFor="itemResellerName" className="block text-sm font-medium text-gray-300 mb-1">Official Reseller Name</label>
            <input
              type="text"
              id="itemResellerName"
              value={resellerName}
              onChange={(e) => setResellerName(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              placeholder="e.g., Mac Center"
            />
          </div>
          <div>
            <label htmlFor="itemResellerUrl" className="block text-sm font-medium text-gray-300 mb-1">Official Reseller URL</label>
            <input
              type="url"
              id="itemResellerUrl"
              value={resellerUrl}
              onChange={(e) => setResellerUrl(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              placeholder="e.g., https://www.maccenter.com.ng/"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700 transition-colors duration-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600 transition-colors duration-300"
            >
              {itemToEdit ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ItemFormModal;
