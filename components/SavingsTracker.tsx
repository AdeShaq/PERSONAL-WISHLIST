import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface SavingsTrackerProps {
  totalCostNgn: number;
  totalCostUsd: number;
  savedAmount: number;
  onSave: (amount: number) => void;
  onRemove: (amount: number) => void; // New prop for removing savings
  onShowHistory: () => void;
  onAddItem: () => void;
}

const SavingsTracker: React.FC<SavingsTrackerProps> = ({
  totalCostNgn,
  totalCostUsd,
  savedAmount,
  onSave,
  onRemove, // Destructure the new prop
  onShowHistory,
  onAddItem
}) => {
  const [addInputValue, setAddInputValue] = useState(''); // Renamed for clarity
  const [removeInputValue, setRemoveInputValue] = useState(''); // New state for removal input

  const progress = totalCostNgn > 0 ? (savedAmount / totalCostNgn) * 100 : 0;
  const remainingNgn = totalCostNgn - savedAmount;

  const savedAmountRef = useRef<HTMLSpanElement>(null);
  const remainingAmountRef = useRef<HTMLSpanElement>(null);
  const animatedValues = useRef({ saved: savedAmount, remaining: remainingNgn });

  const formatCurrency = (amount: number, currency: 'NGN' | 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(amount)).replace(currency, '').replace('$', '').trim();
  };
  
  useEffect(() => {
    gsap.to(animatedValues.current, {
      duration: 1.2,
      ease: 'power2.out',
      saved: savedAmount,
      remaining: remainingNgn,
      onUpdate: () => {
        if (savedAmountRef.current) {
          savedAmountRef.current.innerText = formatCurrency(animatedValues.current.saved, 'NGN');
        }
        if (remainingAmountRef.current) {
          remainingAmountRef.current.innerText = formatCurrency(animatedValues.current.remaining, 'NGN');
        }
      },
    });
  }, [savedAmount, remainingNgn]);

  // Handle adding savings
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(addInputValue, 10);
    if (!isNaN(amount) && amount > 0) {
      onSave(amount);
      setAddInputValue('');
    }
  };

  // Handle removing savings (new function)
  const handleRemoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(removeInputValue, 10);
    if (!isNaN(amount) && amount > 0) {
      onRemove(amount); // Call the new onRemove prop
      setRemoveInputValue('');
    }
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 md:p-8 space-y-6">
      
      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
        <div className="bg-gray-700/50 p-4 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Goal</h3>
          <p className="text-2xl font-bold text-white">
            <span className="text-lg">₦</span>{formatCurrency(totalCostNgn, 'NGN')}
          </p>
          <p className="text-sm text-gray-400">${formatCurrency(totalCostUsd, 'USD')}</p>
        </div>
        <div className="bg-green-500/10 p-4 rounded-lg">
          <h3 className="text-sm font-semibold text-green-300 uppercase tracking-wider">Saved</h3>
          <p className="text-2xl font-bold text-green-300">
            <span className="text-lg">₦</span><span ref={savedAmountRef}>{formatCurrency(savedAmount, 'NGN')}</span>
          </p>
            <p className="text-sm text-green-400/70">${formatCurrency(savedAmount / 1500, 'USD')}</p>
        </div>
        <div className="bg-yellow-500/10 p-4 rounded-lg">
          <h3 className="text-sm font-semibold text-yellow-300 uppercase tracking-wider">Remaining</h3>
          <p className="text-2xl font-bold text-yellow-300">
            <span className="text-lg">₦</span><span ref={remainingAmountRef}>{formatCurrency(remainingNgn, 'NGN')}</span>
          </p>
            <p className="text-sm text-yellow-400/70">${formatCurrency(remainingNgn / 1500, 'USD')}</p>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div>
        <div className="flex justify-between items-center mb-1">
            <span className="text-sm font-medium text-gray-300">Progress</span>
            <span className="text-sm font-bold text-teal-300">{progress.toFixed(2)}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-4">
          <div
            className="bg-gradient-to-r from-green-400 to-teal-500 h-4 rounded-full progress-bar-animated"
            style={{ width: `${Math.min(progress, 100)}%` }}
          ></div>
        </div>
      </div>
      
      {/* Savings Input (Add) */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleAddSubmit} className="flex-grow flex gap-3">
            <div className="relative flex-grow">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₦</span>
                <input
                    type="number"
                    value={addInputValue}
                    onChange={(e) => setAddInputValue(e.target.value)}
                    placeholder="Enter amount saved"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-7 pr-4 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
                    aria-label="Amount saved"
                />
            </div>
          <button type="submit" className="bg-teal-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-teal-600 transition-colors duration-300 whitespace-nowrap">
            Add Savings
          </button>
        </form>
      </div>

      {/* Savings Input (Remove - NEW SECTION) */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleRemoveSubmit} className="flex-grow flex gap-3">
            <div className="relative flex-grow">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₦</span>
                <input
                    type="number"
                    value={removeInputValue}
                    onChange={(e) => setRemoveInputValue(e.target.value)}
                    placeholder="Enter amount removed"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-7 pr-4 text-white placeholder-gray-400 focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none"
                    aria-label="Amount to remove"
                />
            </div>
          <button type="submit" className="bg-red-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-600 transition-colors duration-300 whitespace-nowrap">
            Remove Savings
          </button>
        </form>
      </div>
      
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={onAddItem} className="bg-indigo-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-600 transition-colors duration-300 whitespace-nowrap w-full sm:w-auto">
            Add Item
        </button>
        <button onClick={onShowHistory} className="bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-500 transition-colors duration-300 whitespace-nowrap w-full sm:w-auto">
            View History
        </button>
      </div>
    </div>
  );
};

export default SavingsTracker;
