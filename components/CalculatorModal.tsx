// src/components/CalculatorModal.tsx

import React, { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';

// A more flexible button component to match the new design
const CalculatorButton: React.FC<{
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
  span?: 'col-span-1' | 'col-span-2';
  row?: 'row-span-1' | 'row-span-2';
}> = ({ onClick, className = '', children, span = 'col-span-1', row = 'row-span-1' }) => (
  <button
    onClick={onClick}
    className={`flex items-center justify-center h-20 text-3xl font-light rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 transition-colors duration-200 ${span} ${row} ${className}`}
  >
    {children}
  </button>
);

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: string[];
  onAddHistory: (expression: string) => void;
  onDeleteHistory: (index: number) => void;
  onClearHistory: () => void;
}

const CalculatorModal: React.FC<CalculatorModalProps> = ({ isOpen, onClose, history, onAddHistory, onDeleteHistory, onClearHistory }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  // --- New, more powerful calculator state ---
  const [expression, setExpression] = useState('');
  const [display, setDisplay] = useState('0');
  const [memory, setMemory] = useState(0);

  // Function to safely evaluate a mathematical expression
  const evaluateExpression = (exp: string): string => {
    try {
      // Replace visual operators with evaluatable ones
      const sanitizedExp = exp.replace(/×/g, '*').replace(/÷/g, '/');
      // Basic check to prevent unsafe evaluation
      if (/[^0-9+\-*/.() ]/.test(sanitizedExp)) {
        return 'Error';
      }
      const result = new Function(`return ${sanitizedExp}`)();
      return String(result);
    } catch (error) {
      return 'Error';
    }
  };

  const handleInput = (char: string) => {
    if (expression === 'Error') {
      setExpression(char);
      return;
    }
    setExpression(prev => prev + char);
  };

  const handleEquals = () => {
    if (expression && expression !== 'Error') {
      const result = evaluateExpression(expression);
      onAddHistory(`${expression} = ${result}`);
      setExpression(result);
    }
  };

  const handleClear = () => {
    setExpression('');
    setDisplay('0');
  };

  const handleBackspace = () => {
    setExpression(prev => prev.slice(0, -1));
  };
  
  const handleMemory = (op: 'MC' | 'M+' | 'M-' | 'MR') => {
    const currentResult = parseFloat(evaluateExpression(expression));
    if (isNaN(currentResult)) return;

    switch (op) {
      case 'MC': setMemory(0); break;
      case 'MR': setExpression(String(memory)); break;
      case 'M+': setMemory(prev => prev + currentResult); break;
      case 'M-': setMemory(prev => prev - currentResult); break;
    }
  };
  
  // Update the smaller display whenever the main expression changes
  useEffect(() => {
    if (expression === '') {
      setDisplay('0');
    } else {
      const result = evaluateExpression(expression);
      setDisplay(result);
    }
  }, [expression]);

  useEffect(() => {
    if (isOpen) {
      gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
      gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
      document.body.style.overflow = 'hidden';
    } else {
      if (modalRef.current && backdropRef.current) {
        gsap.to([modalRef.current, backdropRef.current], {
          opacity: 0,
          duration: 0.2,
          onComplete: () => { document.body.style.overflow = 'auto'; }
        });
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div ref={backdropRef} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 opacity-0" onClick={onClose}>
      <div ref={modalRef} className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">Calculator</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition" aria-label="Close modal">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="flex flex-col md:flex-row p-4 gap-4 overflow-y-auto">
          {/* Calculator Body */}
          <div className="w-full md:w-auto bg-black p-4 rounded-lg flex-shrink-0">
            {/* Display */}
            <div className="text-right mb-4 px-2 h-28 flex flex-col justify-end">
              <p className="text-5xl text-white font-light break-all">{expression || '0'}</p>
              <p className="text-3xl text-gray-400 font-light">{display}</p>
            </div>
            {/* Buttons Grid */}
            <div className="grid grid-cols-4 gap-3">
              <CalculatorButton onClick={() => handleMemory('MC')} className="bg-gray-800 hover:bg-gray-700 text-gray-300">MC</CalculatorButton>
              <CalculatorButton onClick={() => handleMemory('M+')} className="bg-gray-800 hover:bg-gray-700 text-gray-300">M+</CalculatorButton>
              <CalculatorButton onClick={() => handleMemory('M-')} className="bg-gray-800 hover:bg-gray-700 text-gray-300">M-</CalculatorButton>
              <CalculatorButton onClick={() => handleMemory('MR')} className="bg-gray-800 hover:bg-gray-700 text-gray-300">MR</CalculatorButton>
              
              <CalculatorButton onClick={handleClear} className="bg-gray-800 hover:bg-gray-700 text-blue-400">C</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('/')} className="bg-gray-800 hover:bg-gray-700 text-blue-400">÷</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('*')} className="bg-gray-800 hover:bg-gray-700 text-blue-400">×</CalculatorButton>
              <CalculatorButton onClick={handleBackspace} className="bg-gray-800 hover:bg-gray-700 text-blue-400">⌫</CalculatorButton>

              <CalculatorButton onClick={() => handleInput('7')} className="bg-gray-700 hover:bg-gray-600 text-white">7</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('8')} className="bg-gray-700 hover:bg-gray-600 text-white">8</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('9')} className="bg-gray-700 hover:bg-gray-600 text-white">9</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('-')} className="bg-gray-800 hover:bg-gray-700 text-blue-400">-</CalculatorButton>

              <CalculatorButton onClick={() => handleInput('4')} className="bg-gray-700 hover:bg-gray-600 text-white">4</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('5')} className="bg-gray-700 hover:bg-gray-600 text-white">5</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('6')} className="bg-gray-700 hover:bg-gray-600 text-white">6</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('+')} className="bg-gray-800 hover:bg-gray-700 text-blue-400">+</CalculatorButton>

              <CalculatorButton onClick={() => handleInput('1')} className="bg-gray-700 hover:bg-gray-600 text-white">1</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('2')} className="bg-gray-700 hover:bg-gray-600 text-white">2</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('3')} className="bg-gray-700 hover:bg-gray-600 text-white">3</CalculatorButton>
              <CalculatorButton onClick={handleEquals} row="row-span-2" className="bg-blue-500 hover:bg-blue-600 text-white">=</CalculatorButton>

              <CalculatorButton onClick={() => handleInput('%')} className="bg-gray-700 hover:bg-gray-600 text-white">%</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('0')} className="bg-gray-700 hover:bg-gray-600 text-white">0</CalculatorButton>
              <CalculatorButton onClick={() => handleInput('.')} className="bg-gray-700 hover:bg-gray-600 text-white">.</CalculatorButton>
            </div>
          </div>
          
          {/* History Section */}
          <div className="flex-grow flex flex-col bg-gray-700/50 p-4 rounded-lg">
            <h3 className="text-xl font-bold text-white mb-4 border-b border-gray-600 pb-2">History</h3>
            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 space-y-2">
              {history.length > 0 ? (
                history.map((calc, index) => (
                  <div key={index} className="flex justify-between items-center bg-gray-600 p-2 rounded-md">
                    <span className="text-gray-200 text-lg font-mono break-all">{calc}</span>
                    <button onClick={() => onDeleteHistory(index)} className="p-1 rounded-full text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition flex-shrink-0 ml-2" aria-label={`Delete calculation: ${calc}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-400 mt-8">No calculations yet.</p>
              )}
            </div>
            {history.length > 0 && (
              <button onClick={onClearHistory} className="mt-4 w-full px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors duration-300">Clear History</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorModal;