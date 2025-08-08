// src/components/SavingsTracker.tsx

import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

interface SavingsTrackerProps {
  totalCostNgn: number;
  totalCostUsd: number;
  savedAmount: number;
  onSave: (amountNgn: number, originalCurrency: 'NGN' | 'USD', originalAmount: number) => void;
  onRemove: (amountNgn: number, originalCurrency: 'NGN' | 'USD', originalAmount: number) => void;
  onShowHistory: () => void;
  onAddItem: () => void;
  onResetSavings: () => void;
  onSetGoal: () => void;
  onAddCustomCountdown: () => void;
  onOpenCalculator: () => void;
}

const SavingsTracker: React.FC<SavingsTrackerProps> = ({
  // THIS IS THE FIX: Provide default values of 0.
  // This prevents the component from crashing if the props are undefined during the initial render.
  totalCostNgn = 0,
  totalCostUsd = 0,
  savedAmount = 0,
  onSave,
  onRemove,
  onShowHistory,
  onAddItem,
  onResetSavings,
  onSetGoal,
  onAddCustomCountdown,
  onOpenCalculator,
}) => {
  const [addInputValue, setAddInputValue] = useState('');
  const [removeInputValue, setRemoveInputValue] = useState('');
  const [addInputCurrency, setAddInputCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [removeInputCurrency, setRemoveInputCurrency] = useState<'NGN' | 'USD'>('NGN');

  // These calculations are now safe because the props will be 0 instead of undefined.
  const progress = totalCostNgn > 0 ? Math.max(0, (savedAmount / totalCostNgn) * 100) : 0;
  const remainingNgn = totalCostNgn - savedAmount;

  const savedAmountRef = useRef<HTMLSpanElement>(null);
  const remainingAmountRef = useRef<HTMLSpanElement>(null);
  const animatedValues = useRef({ saved: savedAmount, remaining: remainingNgn });

  const NGN_TO_USD_RATE = 1500;

  const formatCurrency = (amount: number, currency: 'NGN' | 'USD') => {
    const validAmount = isNaN(amount) ? 0 : amount; // Extra safety for formatting
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.round(validAmount)).replace(currency, '').replace('$', '').trim();
  };
  
  useEffect(() => {
    // This animation is now safe because `remainingNgn` can no longer be NaN.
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

  const convertToNgn = (amount: number, currency: 'NGN' | 'USD') => {
    return currency === 'USD' ? amount * NGN_TO_USD_RATE : amount;
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(addInputValue, 10);
    if (!isNaN(amount) && amount > 0) {
      onSave(convertToNgn(amount, addInputCurrency), addInputCurrency, amount);
      setAddInputValue('');
    }
  };

  const handleRemoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(removeInputValue, 10);
    if (!isNaN(amount) && amount > 0) {
      onRemove(convertToNgn(amount, removeInputCurrency), removeInputCurrency, amount);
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
            <p className="text-sm text-green-400/70">${formatCurrency(savedAmount / NGN_TO_USD_RATE, 'USD')}</p>
        </div>
        <div className="bg-yellow-500/10 p-4 rounded-lg">
          <h3 className="text-sm font-semibold text-yellow-300 uppercase tracking-wider">Remaining</h3>
          <p className="text-2xl font-bold text-yellow-300">
            <span className="text-lg">₦</span><span ref={remainingAmountRef}>{formatCurrency(remainingNgn, 'NGN')}</span>
          </p>
            <p className="text-sm text-yellow-400/70">${formatCurrency(remainingNgn / NGN_TO_USD_RATE, 'USD')}</p>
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
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <form onSubmit={handleAddSubmit} className="flex-grow flex gap-3 w-full">
            <div className="relative flex-grow">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {addInputCurrency === 'NGN' ? '₦' : '$'}
                </span>
                <input
                    type="number"
                    value={addInputValue}
                    onChange={(e) => setAddInputValue(e.target.value)}
                    placeholder={`Enter amount saved in ${addInputCurrency}`}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-7 pr-4 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none"
                    aria-label="Amount saved"
                />
            </div>
            <select
                value={addInputCurrency}
                onChange={(e) => setAddInputCurrency(e.target.value as 'NGN' | 'USD')}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg py-3 px-3 focus:ring-2 focus:ring-teal-400 focus:border-teal-400 outline-none pr-8 appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='currentColor'%3E%3Cpath fill-rule='evenodd' d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z' clip-rule='evenodd'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.5em 1.5em' }}
            >
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
            </select>
          <button type="submit" className="bg-teal-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-teal-600 transition-colors duration-300 whitespace-nowrap">
            Add Savings
          </button>
        </form>
      </div>

      {/* Savings Input (Remove) */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <form onSubmit={handleRemoveSubmit} className="flex-grow flex gap-3 w-full">
            <div className="relative flex-grow">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {removeInputCurrency === 'NGN' ? '₦' : '$'}
                </span>
                <input
                    type="number"
                    value={removeInputValue}
                    onChange={(e) => setRemoveInputValue(e.target.value)}
                    placeholder={`Enter amount to remove in ${removeInputCurrency}`}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-7 pr-4 text-white placeholder-gray-400 focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none"
                    aria-label="Amount to remove"
                />
            </div>
            <select
                value={removeInputCurrency}
                onChange={(e) => setRemoveInputCurrency(e.target.value as 'NGN' | 'USD')}
                className="bg-gray-700 border border-gray-600 text-white rounded-lg py-3 px-3 focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none pr-8 appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='currentColor'%3E%3Cpath fill-rule='evenodd' d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z' clip-rule='evenodd'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.5em 1.5em' }}
            >
                <option value="NGN">NGN</option>
                <option value="USD">USD</option>
            </select>
          <button type="submit" className="bg-red-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-600 transition-colors duration-300 whitespace-nowrap">
            Remove Savings
          </button>
        </form>
      </div>
      
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <button onClick={onAddItem} className="bg-indigo-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-600 transition-colors duration-300 whitespace-nowrap flex-grow">
            Add Item
        </button>
        <button onClick={onShowHistory} className="bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-500 transition-colors duration-300 whitespace-nowrap flex-grow">
            View History
        </button>
        <button onClick={onOpenCalculator} className="bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-500 transition-colors duration-300 whitespace-nowrap flex-grow">
            Calculator
        </button>
        <button onClick={onResetSavings} className="bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-500 transition-colors duration-300 whitespace-nowrap flex-grow">
            Reset Savings
        </button>
      </div>
    </div>
  );
};

export default SavingsTracker;