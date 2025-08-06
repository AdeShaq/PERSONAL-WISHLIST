import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface GoalSettingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSetGoal: (newGoal: number) => void;
  currentTotalCostNgn: number; // To pre-fill or show current goal
}

const GoalSettingModal: React.FC<GoalSettingModalProps> = ({ isOpen, onClose, onSetGoal, currentTotalCostNgn }) => {
  const [newGoalAmount, setNewGoalAmount] = useState<number>(currentTotalCostNgn);
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Set the initial value when the modal opens
      setNewGoalAmount(currentTotalCostNgn);
      gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
      gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
      document.body.style.overflow = 'hidden';
    } else {
      // Animate out and then close
      gsap.to([modalRef.current, backdropRef.current], { 
        opacity: 0, 
        duration: 0.2, 
        onComplete: () => {
          document.body.style.overflow = 'auto'; // Re-enable scrolling after closing
        }
      });
    }
  }, [isOpen, currentTotalCostNgn]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNaN(newGoalAmount) && newGoalAmount >= 0) {
      onSetGoal(newGoalAmount);
      onClose();
    } else {
      // Consider a custom alert here instead of browser alert
      alert('Please enter a valid goal amount (number equal to or greater than 0).');
    }
  };

  if (!isOpen) return null; // Render nothing if not open (GSAP handles the fade out)

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 opacity-0"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-setting-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-0 border-b border-gray-700 flex justify-between items-center mb-4">
          <h2 id="goal-setting-modal-title" className="text-xl font-bold text-white">Set New Savings Goal</h2>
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
            <label htmlFor="newGoalAmount" className="block text-sm font-medium text-gray-300 mb-1">New Goal Amount (NGN)</label>
            <input
              type="number"
              id="newGoalAmount"
              value={newGoalAmount === 0 ? '' : newGoalAmount}
              onChange={(e) => setNewGoalAmount(parseInt(e.target.value) || 0)}
              placeholder="Enter new goal amount"
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
              min="0"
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
              className="px-6 py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600 transition-colors duration-300"
            >
              Set Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GoalSettingModal;
