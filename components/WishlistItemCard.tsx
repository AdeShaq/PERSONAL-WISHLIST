import React, { useState } from 'react';
import { WishlistItem } from '../types'; // Adjust path if necessary
import { gsap } from 'gsap';

interface WishlistItemCardProps {
  item: WishlistItem;
  onCardClick: (item: WishlistItem) => void;
  onDelete: (id: number) => void;
  onEdit: (item: WishlistItem) => void;
  onToggleStatus: (id: number, currentStatus: 'active' | 'ticked_off') => void; // New prop for ticking off
  onAddNote: (itemId: number, noteText: string, noteColor: string) => void; // New prop for adding notes
  onDeleteNote: (itemId: number, noteId: number) => void; // New prop for deleting notes
}

const WishlistItemCard: React.FC<WishlistItemCardProps> = ({
  item,
  onCardClick,
  onDelete,
  onEdit,
  onToggleStatus,
  onAddNote,
  onDeleteNote,
}) => {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteColor, setNoteColor] = useState('#FECACA'); // Default light red for notes

  const NGN_TO_USD_RATE = 1500; // Assuming this constant is available or passed down

  const formatCurrency = (amount: number, currency: 'NGN' | 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(amount)).replace(currency, '').replace('$', '').trim();
  };

  const handleToggleNoteInput = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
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
    e.stopPropagation(); // Prevent card click
    onDeleteNote(item.id, noteId);
  };

  return (
    <div
      id={`wishlist-item-${item.id}`} // ID for quick navigation scrolling
      className={`bg-gray-800 border border-gray-700 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden relative
        ${item.status === 'ticked_off' ? 'opacity-60 border-green-500' : ''}
        ${item.status === 'deleted' ? 'opacity-30 border-red-500' : ''}
      `}
      onClick={() => onCardClick(item)}
    >
      {/* Status Overlay for Ticked Off/Deleted */}
      {item.status !== 'active' && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
          <span className="text-white text-2xl font-bold uppercase">
            {item.status === 'ticked_off' ? 'Achieved!' : 'Archived'}
          </span>
        </div>
      )}

      <img
        src={item.image}
        alt={item.name}
        className="w-full h-56 object-cover"
        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src='https://placehold.co/400x300/6B7280/ffffff?text=No+Img'; }}
      />
      <div className="p-6">
        <h2 className="text-xl font-bold text-white mb-2">{item.name}</h2>
        <p className="text-3xl font-extrabold text-teal-300">
          <span className="text-lg">₦</span>{formatCurrency(item.priceNgn, 'NGN')}
        </p>
        <p className="text-sm text-gray-400">
          ${formatCurrency(item.priceUsd, 'USD')}
        </p>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {/* Toggle Status Button */}
          <button
            onClick={(e) => { e.stopPropagation(); onToggleStatus(item.id, item.status === 'active' ? 'active' : 'ticked_off'); }}
            className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors duration-200
              ${item.status === 'active' ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-600 hover:bg-gray-500 text-white'}
            `}
          >
            {item.status === 'active' ? 'Mark Achieved' : 'Mark Active'}
          </button>

          {/* Edit Button */}
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(item); }}
            className="px-3 py-1 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold transition-colors duration-200"
          >
            Edit
          </button>

          {/* Delete Button */}
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
            className="px-3 py-1 rounded-full bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors duration-200"
          >
            Delete
          </button>

          {/* Add Note Button */}
          <button
            onClick={handleToggleNoteInput}
            className="px-3 py-1 rounded-full bg-purple-500 hover:bg-purple-600 text-white text-sm font-semibold transition-colors duration-200"
          >
            {showNoteInput ? 'Cancel Note' : 'Add Note'}
          </button>
        </div>

        {/* Note Input */}
        {showNoteInput && (
          <form onSubmit={handleAddNoteSubmit} className="mt-4 flex flex-col gap-2">
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write your note here..."
              className="w-full p-2 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-400 outline-none"
              rows={2}
            />
            <div className="flex items-center gap-2">
              <label className="text-gray-400 text-sm">Color:</label>
              <input
                type="color"
                value={noteColor}
                onChange={(e) => setNoteColor(e.target.value)}
                className="w-8 h-8 rounded-full cursor-pointer border-none"
              />
              <button type="submit" className="ml-auto px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm">
                Save Note
              </button>
            </div>
          </form>
        )}

        {/* Display Notes */}
        {item.notes && item.notes.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="text-sm font-semibold text-gray-300">Notes:</h4>
            {item.notes.map(note => (
              <div key={note.id} className="relative p-3 rounded-lg text-sm text-gray-900" style={{ backgroundColor: note.color }}>
                {note.text}
                <button
                  onClick={(e) => handleDeleteNoteClick(e, note.id)}
                  className="absolute top-1 right-1 text-gray-700 hover:text-gray-900 bg-white bg-opacity-50 rounded-full p-1"
                  aria-label="Delete note"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistItemCard;
