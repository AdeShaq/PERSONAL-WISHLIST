import React, { useRef, useEffect, useState } from 'react';
import { WishlistItem } from '../types'; // Adjust path if necessary
import { gsap } from 'gsap';

interface ItemDetailsModalProps {
  item: WishlistItem;
  onClose: () => void;
  onDoubleClick: () => void; // Prop for double-click close
  onAddNote: (itemId: number, noteText: string, noteColor: string) => void;
  onDeleteNote: (itemId: number, noteId: number) => void;
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({
  item,
  onClose,
  onDoubleClick, // Destructure the onDoubleClick prop
  onAddNote,
  onDeleteNote,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteColor, setNoteColor] = useState('#FECACA'); // Default light red for notes

  const NGN_TO_USD_RATE = 1500; // Assuming this constant is available or passed down

  useEffect(() => {
    // GSAP animations for modal entry
    gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
    gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
    document.body.style.overflow = 'hidden'; // Prevent body scrolling
    return () => {
      document.body.style.overflow = 'auto'; // Re-enable body scrolling on unmount
    };
  }, []);

  const formatCurrency = (amount: number, currency: 'NGN' | 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(amount)).replace(currency, '').replace('$', '').trim();
  };

  const handleToggleNoteInput = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent modal double-click from closing when interacting with note form
    setShowNoteInput(prev => !prev);
    setNoteText(''); // Clear input when toggling
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (noteText.trim()) {
      onAddNote(item.id, noteText.trim(), noteColor);
      setNoteText('');
      setShowNoteInput(false);
    }
  };

  const handleDeleteNoteClick = (e: React.MouseEvent, noteId: number) => {
    e.stopPropagation(); // Prevent modal double-click from closing when interacting with note
    onDeleteNote(item.id, noteId);
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 opacity-0"
      onClick={onClose} // Close on single click on backdrop
      onDoubleClick={onDoubleClick} // Close on double click anywhere in backdrop
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-details-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()} // Prevent backdrop click from closing when clicking inside modal content
        onDoubleClick={onDoubleClick} // Close on double click inside modal content
      >
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h2 id="item-details-modal-title" className="text-2xl font-bold text-white">{item.name}</h2>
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
        <div className="p-6 overflow-y-auto flex-grow">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-64 object-cover rounded-lg mb-6"
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src='https://placehold.co/600x400/6B7280/ffffff?text=No+Img'; }}
          />
          <p className="text-4xl font-extrabold text-teal-300 mb-4">
            <span className="text-xl">₦</span>{formatCurrency(item.priceNgn, 'NGN')}
            <span className="text-lg text-gray-400 ml-3">${formatCurrency(item.priceUsd, 'USD')}</span>
          </p>
          <p className="text-gray-300 text-base leading-relaxed mb-6">
            {item.description || "No detailed description available for this item. Check the links below for more information."}
          </p>

          {/* Links */}
          <div className="flex flex-col space-y-3 mb-6">
            {item.jijiUrl && item.jijiUrl !== '#' && (
              <a
                href={item.jijiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                View on Jiji
              </a>
            )}
            {item.resellerUrl && item.resellerUrl !== '#' && (
              <a
                href={item.resellerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors duration-200"
              >
                Buy from {item.resellerName}
              </a>
            )}
          </div>

          {/* Add Note Section */}
          <div className="mt-6 border-t border-gray-700 pt-6">
            <button
              onClick={handleToggleNoteInput}
              className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors duration-200 mb-4"
            >
              {showNoteInput ? 'Cancel Note' : 'Add a Note'}
            </button>

            {showNoteInput && (
              <form onSubmit={handleAddNoteSubmit} className="flex flex-col gap-3">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write your note here..."
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-400 outline-none"
                  rows={3}
                />
                <div className="flex items-center gap-3">
                  <label className="text-gray-400 text-sm">Note Color:</label>
                  <input
                    type="color"
                    value={noteColor}
                    onChange={(e) => setNoteColor(e.target.value)}
                    className="w-10 h-10 rounded-full cursor-pointer border-none"
                  />
                  <button type="submit" className="ml-auto px-5 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 font-semibold">
                    Save Note
                  </button>
                </div>
              </form>
            )}

            {/* Display Notes */}
            {item.notes && item.notes.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="text-lg font-bold text-white">Your Notes:</h3>
                {item.notes.map(note => (
                  <div key={note.id} className="relative p-4 rounded-lg text-base text-gray-900 break-words" style={{ backgroundColor: note.color }}>
                    {note.text}
                    <button
                      onClick={(e) => handleDeleteNoteClick(e, note.id)}
                      className="absolute top-2 right-2 text-gray-700 hover:text-gray-900 bg-white bg-opacity-50 rounded-full p-1.5"
                      aria-label="Delete note"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsModal;
