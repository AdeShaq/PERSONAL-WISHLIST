import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
// Assuming SavingsRecord type is updated in '../types' to include originalAmount and originalCurrency
interface SavingsRecord {
  id: number;
  amount: number; // This is the NGN equivalent stored
  date: string;
  type: 'add' | 'remove';
  originalAmount: number; // The amount as input by the user
  originalCurrency: 'NGN' | 'USD'; // The currency of the original input
}

// Custom Confirmation Modal Component
interface ConfirmationModalProps {
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70">
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl p-6 max-w-sm w-full text-center">
        <p className="text-white text-lg mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onConfirm}
            className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200"
          >
            Delete
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Savings History Modal Component
interface SavingsHistoryModalProps {
  history: SavingsRecord[];
  onClose: () => void;
  onDelete: (id: number) => void;
  ngnToUsdRate: number;
}

const SavingsHistoryModal: React.FC<SavingsHistoryModalProps> = ({ history, onClose, onDelete, ngnToUsdRate }) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  // State for custom confirmation modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [recordToDeleteId, setRecordToDeleteId] = useState<number | null>(null);



  useEffect(() => {
    // GSAP animations for modal entry
    gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
    gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
    
    // Prevent body scrolling when modal is open
    document.body.style.overflow = 'hidden';
    
    // Cleanup: allow body scrolling when modal closes
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  // Function to handle closing the modal with GSAP animation
  const handleClose = () => {
    gsap.to([modalRef.current, backdropRef.current], { 
      opacity: 0, 
      duration: 0.2, 
      onComplete: onClose // Call the parent's onClose after animation completes
    });
  };
  
  // Format amount with appropriate currency symbol
  const formatAmountWithSymbol = (amount: number, currency: 'NGN' | 'USD') => {
    if (currency === 'NGN') {
      return `₦${new Intl.NumberFormat('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Math.round(amount))}`;
    } else {
      return `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Math.round(amount))}`;
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };
  
  // Handle click on delete button to open confirmation modal
  const handleDeleteClick = (id: number) => {
    setRecordToDeleteId(id);
    setShowConfirmModal(true);
  };

  // Handle confirmation of deletion
  const confirmDeletion = () => {
    if (recordToDeleteId !== null) {
      onDelete(recordToDeleteId); // Call the parent's onDelete function
    }
    setShowConfirmModal(false); // Close confirmation modal
    setRecordToDeleteId(null); // Reset record to delete
  };

  // Handle cancellation of deletion
  const cancelDeletion = () => {
    setShowConfirmModal(false); // Close confirmation modal
    setRecordToDeleteId(null); // Reset record to delete
  };

  return (
    <>
      {/* Main Modal Backdrop and Content */}
      <div
        ref={backdropRef}
        className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black bg-opacity-50 opacity-0" // Increased z-index for backdrop
        onClick={handleClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-modal-title"
      >
        <div
          ref={modalRef}
          className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col"
          onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
        >
          <div className="p-6 border-b border-gray-700 flex justify-between items-center">
            <h2 id="history-modal-title" className="text-xl font-bold text-white">Savings History</h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-white transition"
              aria-label="Close modal"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="p-6 overflow-y-auto">
            {history.length > 0 ? (
              <ul className="space-y-3">
                {history.map((record) => (
                  <li key={record.id} className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
                    <div>
                      {/* Display original amount and currency */}
                      <span className={`font-bold text-lg ${record.type === 'add' ? 'text-green-400' : 'text-red-400'}`}>
                        {record.type === 'add' ? '+' : '-'} {formatAmountWithSymbol(record.originalAmount, record.originalCurrency)}
                      </span>
                      {/* Display alternate currency */}
                      <span className="block text-gray-400 text-xs">
                        {record.originalCurrency === 'NGN'
                          ? formatAmountWithSymbol(record.originalAmount / (record.exchangeRateUsed || ngnToUsdRate), 'USD')
                          : formatAmountWithSymbol(record.originalAmount * (record.exchangeRateUsed || ngnToUsdRate), 'NGN')
                        }
                      </span>
                      <span className="block text-gray-400 text-xs">{formatDate(record.date)}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteClick(record.id)} // Call the new handler
                      className="p-2 rounded-full text-gray-500 hover:bg-red-500/20 hover:text-red-400 transition-all duration-200"
                      aria-label={`Delete entry of ${formatAmountWithSymbol(record.originalAmount, record.originalCurrency)}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-400 py-8">No savings have been recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Custom Confirmation Modal */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        message="Are you sure you want to delete this savings entry?"
        onConfirm={confirmDeletion}
        onCancel={cancelDeletion}
      />
    </>
  );
};

export default SavingsHistoryModal;
