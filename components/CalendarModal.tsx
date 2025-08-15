import React, { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { WishlistItem } from '../types'; // Assuming WishlistItem and Note types are defined here

interface Note {
  id: number;
  text: string;
  color: string;
}

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  wishlist: WishlistItem[]; // To access the General Notes item for storing notes
  onAddNote: (itemId: number, noteText: string, noteColor: string, noteId?: number) => void;
  onDeleteNote: (itemId: number, noteId: number) => void;
}

const CalendarModal: React.FC<CalendarModalProps> = ({
  isOpen,
  onClose,
  wishlist,
  onAddNote,
  onDeleteNote,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const [currentDate, setCurrentDate] = useState(new Date()); // Tracks current month/year displayed
  const [selectedDay, setSelectedDay] = useState<Date | null>(null); // Tracks the currently selected day for notes
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteColor, setNoteColor] = useState('#FECACA'); // Default note color
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);

  // Find the General Notes item
  const generalNotesItem = wishlist.find(item => item.id === 9999);
  const generalNotes = generalNotesItem ? generalNotesItem.notes : [];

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
          // Reset states when closing
          setCurrentDate(new Date());
          setSelectedDay(null);
          setShowNoteForm(false);
          setNoteText('');
          setNoteColor('#FECACA');
          setEditingNoteId(null);
        }
      });
    }
  }, [isOpen]);

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 for Sunday, 1 for Monday, etc.
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month); // Day of the week (0-6)

  const handlePrevMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + 1);
      return newDate;
    });
  };

  const handleDayClick = (day: number) => {
    const clickedDate = new Date(year, month, day);
    setSelectedDay(clickedDate);
    // Filter notes for the selected day
    const notesForSelectedDay = generalNotes.filter(note => {
      const noteDate = new Date(note.text.split(' ')[0]); // Assuming date is first word
      return noteDate.toDateString() === clickedDate.toDateString();
    });

    if (notesForSelectedDay.length > 0) {
      // If notes exist for this day, show the first one for editing
      const firstNote = notesForSelectedDay[0];
      setNoteText(firstNote.text.substring(firstNote.text.indexOf(' ') + 1)); // Get text after date
      setNoteColor(firstNote.color);
      setEditingNoteId(firstNote.id);
      setShowNoteForm(true);
    } else {
      // No notes for this day, prepare for new note
      setNoteText('');
      setNoteColor('#FECACA');
      setEditingNoteId(null);
      setShowNoteForm(true);
    }
  };

  const handleAddOrUpdateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDay || !noteText.trim()) {
      alert('Please select a day and enter note text.');
      return;
    }

    const formattedDate = selectedDay.toISOString().split('T')[0]; // YYYY-MM-DD
    const fullNoteText = `${formattedDate} ${noteText.trim()}`;

    if (generalNotesItem) {
      onAddNote(generalNotesItem.id, fullNoteText, noteColor, editingNoteId || undefined);
    } else {
      alert("General Notes item not found. Cannot save note.");
    }
    
    setNoteText('');
    setNoteColor('#FECACA');
    setEditingNoteId(null);
    setShowNoteForm(false);
    setSelectedDay(null); // Deselect day after saving
  };

  const handleDeleteCalendarNote = (noteId: number) => {
    if (generalNotesItem) {
      onDeleteNote(generalNotesItem.id, noteId);
    }
    setNoteText('');
    setNoteColor('#FECACA');
    setEditingNoteId(null);
    setShowNoteForm(false);
    setSelectedDay(null);
  };

  const renderDays = () => {
    const days = [];
    // Padding for days before the 1st of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`pad-${i}`} className="p-2 text-center text-gray-600"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const currentDay = new Date(year, month, day);
      const isToday = currentDay.toDateString() === new Date().toDateString();
      const isSelected = selectedDay && currentDay.toDateString() === selectedDay.toDateString();
      
      const notesOnThisDay = generalNotes.filter(note => {
        const noteDateStr = note.text.split(' ')[0];
        return new Date(noteDateStr).toDateString() === currentDay.toDateString();
      });

      days.push(
        <div
          key={day}
          className={`p-2 text-center rounded-lg cursor-pointer transition-colors duration-200 relative
            ${isToday ? 'bg-teal-700 text-white font-bold' : 'text-gray-200 hover:bg-gray-700'}
            ${isSelected ? 'border-2 border-purple-400 bg-gray-700' : ''}
          `}
          onClick={() => handleDayClick(day)}
        >
          {day}
          {notesOnThisDay.length > 0 && (
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
              {notesOnThisDay.map((note, index) => (
                <span key={note.id} className="w-2 h-2 rounded-full" style={{ backgroundColor: note.color }}></span>
              ))}
            </div>
          )}
        </div>
      );
    }
    return days;
  };

  // Calculate 80 years range for year selection
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 80 }, (_, i) => currentYear + i);

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop opacity-0"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-modal-title"
    >
      <div
        ref={modalRef}
        className="glass-morphism w-full max-w-4xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h2 id="calendar-modal-title" className="text-2xl font-bold text-white">Calendar & Daily Notes</h2>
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
        <div className="p-6 overflow-y-auto flex-grow flex flex-col lg:flex-row gap-6">
          {/* Calendar View */}
          <div className="flex-grow bg-gray-700/50 p-4 rounded-lg shadow-inner">
            <div className="flex justify-between items-center mb-4">
              <button onClick={handlePrevMonth} className="text-[#38BDF8] hover:text-[#27A8E8] transition liquid-glass">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h3 className="text-xl font-bold text-white">
                {months[month]} {year}
              </h3>
              <button onClick={handleNextMonth} className="text-[#38BDF8] hover:text-[#27A8E8] transition liquid-glass">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-7 gap-2 text-sm font-semibold text-gray-400 mb-2">
              {daysOfWeek.map(day => <div key={day} className="text-center">{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {renderDays()}
            </div>
          </div>

          {/* Note Management Section */}
          <div className="lg:w-1/3 bg-gray-700/50 p-4 rounded-lg shadow-inner flex flex-col">
            <h3 className="text-xl font-bold text-white mb-4">
              {selectedDay ? `Notes for ${selectedDay.toDateString()}` : 'Select a day to add notes'}
            </h3>

            {selectedDay && (
              <>
                <button
                  onClick={() => {
                    setShowNoteForm(prev => !prev);
                    if (showNoteForm) { // If closing form, reset
                      setNoteText('');
                      setNoteColor('#FECACA');
                      setEditingNoteId(null);
                    }
                  }}
                  className="px-4 py-2 bg-[#818CF8] text-white rounded-lg hover:bg-[#6A75E9] transition-colors duration-300 mb-4 liquid-glass"
                >
                  {showNoteForm ? 'Cancel Note' : 'Add/Edit Note'}
                </button>

                {showNoteForm && (
                  <form onSubmit={handleAddOrUpdateNote} className="space-y-3 mb-6">
                    <div>
                      <label htmlFor="calendarNoteText" className="block text-sm font-medium text-gray-300 mb-1">Note:</label>
                      <textarea
                        id="calendarNoteText"
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="What's happening on this day?"
                        className="w-full p-2 rounded-lg bg-[#334155] border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#818CF8] outline-none"
                        rows={3}
                        required
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <label htmlFor="calendarNoteColor" className="text-sm font-medium text-gray-300">Color:</label>
                      <input
                        type="color"
                        id="calendarNoteColor"
                        value={noteColor}
                        onChange={(e) => setNoteColor(e.target.value)}
                        className="w-8 h-8 rounded-full cursor-pointer border-none"
                      />
                      <button type="submit" className="ml-auto px-4 py-2 bg-[#818CF8] text-white rounded-lg hover:bg-[#6A75E9] text-sm liquid-glass">
                        {editingNoteId ? 'Update Note' : 'Save Note'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Display notes for the selected day */}
                <div className="flex-grow space-y-2 overflow-y-auto">
                  {generalNotes
                    .filter(note => {
                      const noteDateStr = note.text.split(' ')[0];
                      return new Date(noteDateStr).toDateString() === selectedDay.toDateString();
                    })
                    .map(note => (
                      <div key={note.id} className="relative p-3 rounded-lg text-sm text-gray-900 break-words shadow-sm" style={{ backgroundColor: note.color }}>
                        <p>{note.text.substring(note.text.indexOf(' ') + 1)}</p> {/* Show text without date prefix */}
                        <button
                          onClick={() => handleDeleteCalendarNote(note.id)}
                          className="absolute top-1 right-1 text-gray-700 hover:text-gray-900 bg-white bg-opacity-50 rounded-full p-1.5"
                          aria-label="Delete note"
                          title="Delete note"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarModal;
