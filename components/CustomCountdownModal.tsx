import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface CustomCountdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomCountdown: (name: string, targetDate: string) => void;
}

const CustomCountdownModal: React.FC<CustomCountdownModalProps> = ({ isOpen, onClose, onAddCustomCountdown }) => {
  const [countdownName, setCountdownName] = useState('');
  const [countdownDate, setCountdownDate] = useState(''); // YYYY-MM-DD format for input
  const [countdownTime, setCountdownTime] = useState('00:00'); // HH:mm format for input

  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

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
          // Reset form fields when closing
          setCountdownName('');
          setCountdownDate('');
          setCountdownTime('00:00');
        }
      });
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (countdownName.trim() && countdownDate.trim()) {
      // Combine date and time to create a full ISO string for the targetDate
      const fullTargetDateString = `${countdownDate}T${countdownTime}:00`;
      
      // Validate if the date string is parsable
      const testDate = new Date(fullTargetDateString);
      if (isNaN(testDate.getTime())) {
        alert('Please enter a valid date and time.'); // Custom alert recommended
        return;
      }

      onAddCustomCountdown(countdownName.trim(), fullTargetDateString);
      onClose(); // Close modal after adding
    } else {
      alert('Please fill in both countdown name and date.'); // Custom alert recommended
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 opacity-0"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-countdown-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-0 border-b border-gray-700 flex justify-between items-center mb-4">
          <h2 id="custom-countdown-modal-title" className="text-xl font-bold text-white">Add New Countdown</h2>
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="countdownName" className="block text-sm font-medium text-gray-300 mb-1">Countdown Name</label>
            <input
              type="text"
              id="countdownName"
              value={countdownName}
              onChange={(e) => setCountdownName(e.target.value)}
              placeholder="e.g., Project Deadline"
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none"
              required
            />
          </div>
          <div>
            <label htmlFor="countdownDate" className="block text-sm font-medium text-gray-300 mb-1">Target Date</label>
            <input
              type="date"
              id="countdownDate"
              value={countdownDate}
              onChange={(e) => setCountdownDate(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none"
              required
            />
          </div>
          <div>
            <label htmlFor="countdownTime" className="block text-sm font-medium text-gray-300 mb-1">Target Time</label>
            <input
              type="time"
              id="countdownTime"
              value={countdownTime}
              onChange={(e) => setCountdownTime(e.target.value)}
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-purple-400 focus:border-purple-400 outline-none"
              required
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
              className="px-6 py-3 bg-purple-500 text-white font-bold rounded-lg hover:bg-purple-600 transition-colors duration-300"
            >
              Add Countdown
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomCountdownModal;
