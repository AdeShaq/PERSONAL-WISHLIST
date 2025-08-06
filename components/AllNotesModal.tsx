import React, { useState, useEffect, useRef } from 'react';
import { WishlistItem } from '../types'; // Adjust path as necessary
import { gsap } from 'gsap';

// Define a type for a flattened note, including its parent item's ID and name
interface FlattenedNote {
  id: number;
  text: string;
  color: string;
  itemId: number;
  itemName: string;
}

interface AllNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  wishlist: WishlistItem[]; // Pass the entire wishlist to access all notes
  onAddNote: (itemId: number, noteText: string, noteColor: string, noteId?: number) => void; // noteId is optional for editing
  onDeleteNote: (itemId: number, noteId: number) => void;
}

const AllNotesModal: React.FC<AllNotesModalProps> = ({
  isOpen,
  onClose,
  wishlist,
  onAddNote,
  onDeleteNote,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const [showAddNoteForm, setShowAddNoteForm] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteColor, setNewNoteColor] = useState('#FECACA'); // Default color
  // Set default selectedItemId to 9999 (General Notes ID)
  const [selectedItemId, setSelectedItemId] = useState<number | null>(9999); 
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null); // State to track which note is being edited

  useEffect(() => {
    if (isOpen) {
      gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
      gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
      document.body.style.overflow = 'hidden';
    } else {
      gsap.to([modalRef.current, backdropRef.current], { 
        opacity: 0, 
        duration: 0.2, 
        onComplete: () => {
          document.body.style.overflow = 'auto';
          // Reset form fields and editing state when closing
          setShowAddNoteForm(false);
          setNewNoteText('');
          setNewNoteColor('#FECACA');
          setSelectedItemId(9999); // Reset to General Notes on close
          setEditingNoteId(null);
        }
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Flatten all notes from all wishlist items
  const allNotes: FlattenedNote[] = wishlist.flatMap(item =>
    item.notes.map(note => ({
      ...note,
      itemId: item.id,
      itemName: item.name,
    }))
  ).sort((a, b) => b.id - a.id); // Sort by most recent first

  const handleAddNewNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNoteText.trim() && selectedItemId !== null) {
      onAddNote(selectedItemId, newNoteText.trim(), newNoteColor, editingNoteId || undefined); // Pass editingNoteId if present
      setNewNoteText('');
      setNewNoteColor('#FECACA');
      setSelectedItemId(9999); // Reset to General Notes after saving
      setEditingNoteId(null); // Clear editing state
      setShowAddNoteForm(false);
    } else if (selectedItemId === null) {
      alert('Please select an item to attach the note to.'); // Consider custom modal
    } else {
      alert('Note text cannot be empty.'); // Consider custom modal
    }
  };

  const handleEditClick = (note: FlattenedNote) => {
    setShowAddNoteForm(true); // Show the form
    setNewNoteText(note.text); // Pre-fill text
    setNewNoteColor(note.color); // Pre-fill color
    setSelectedItemId(note.itemId); // Select the associated item
    setEditingNoteId(note.id); // Set the ID of the note being edited
  };

  const handleCancelEdit = () => {
    setShowAddNoteForm(false);
    setNewNoteText('');
    setNewNoteColor('#FECACA');
    setSelectedItemId(9999); // Reset to General Notes
    setEditingNoteId(null);
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 opacity-0"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-notes-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h2 id="all-notes-modal-title" className="text-2xl font-bold text-white">All Sticky Notes</h2>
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
          {/* Add/Edit Note Button */}
          <button
            onClick={() => {
              if (showAddNoteForm) {
                handleCancelEdit(); // If form is open, clicking again cancels edit/add
              } else {
                setShowAddNoteForm(true); // Otherwise, open form for new note
              }
            }}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-300 mb-4"
          >
            {editingNoteId ? 'Cancel Edit' : showAddNoteForm ? 'Cancel New Note' : 'Add New Note'}
          </button>

          {showAddNoteForm && (
            <form onSubmit={handleAddNewNoteSubmit} className="bg-gray-700/50 p-4 rounded-lg mb-6 space-y-3">
              <h3 className="text-lg font-bold text-white">{editingNoteId ? 'Edit Note' : 'Create New Note'}</h3>
              <div>
                <label htmlFor="noteItemSelect" className="block text-sm font-medium text-gray-300 mb-1">Attach to Item:</label>
                <select
                  id="noteItemSelect"
                  value={selectedItemId || ''}
                  onChange={(e) => setSelectedItemId(parseInt(e.target.value))}
                  className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white focus:ring-2 focus:ring-purple-400 outline-none"
                  required
                  disabled={!!editingNoteId} // Disable if editing, as item association shouldn't change
                >
                  <option value="">Select an item</option>
                  {/* Filter for active items AND the General Notes item (ID 9999) */}
                  {wishlist
                    .filter(item => item.status === 'active' || item.id === 9999)
                    .map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="newNoteText" className="block text-sm font-medium text-gray-300 mb-1">Note Text:</label>
                <textarea
                  id="newNoteText"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Type your note here..."
                  className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-400 outline-none"
                  rows={3}
                  required
                />
              </div>
              <div className="flex items-center gap-3">
                <label htmlFor="newNoteColor" className="text-sm font-medium text-gray-300">Color:</label>
                <input
                  type="color"
                  id="newNoteColor"
                  value={newNoteColor}
                  onChange={(e) => setNewNoteColor(e.target.value)}
                  className="w-8 h-8 rounded-full cursor-pointer border-none"
                />
                <button type="submit" className="ml-auto px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm">
                  {editingNoteId ? 'Save Changes' : 'Save New Note'}
                </button>
              </div>
            </form>
          )}

          {allNotes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {allNotes.map(note => (
                <div key={note.id} className="relative p-4 rounded-lg text-base text-gray-900 break-words shadow-md" style={{ backgroundColor: note.color }}>
                  <p className="font-semibold mb-1">For: {note.itemName}</p>
                  <p>{note.text}</p>
                  <div className="absolute top-2 right-2 flex gap-1">
                    <button
                      onClick={() => handleEditClick(note)}
                      className="text-gray-700 hover:text-gray-900 bg-white bg-opacity-50 rounded-full p-1.5"
                      aria-label="Edit note"
                      title="Edit note"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onDeleteNote(note.itemId, note.id)}
                      className="text-gray-700 hover:text-gray-900 bg-white bg-opacity-50 rounded-full p-1.5"
                      aria-label="Delete note"
                      title="Delete note"
                    >
                      <svg xmlns="http://www.w3.org/2000/24/24" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400 py-8">No sticky notes yet. Add one above!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AllNotesModal;
