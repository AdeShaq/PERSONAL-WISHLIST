
import React, { useEffect, useRef } from 'react';
import { WishlistItem } from '../types';
import { gsap } from 'gsap';

interface ItemDetailsModalProps {
  item: WishlistItem;
  onClose: () => void;
}

const ItemDetailsModal: React.FC<ItemDetailsModalProps> = ({ item, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const backdropRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        gsap.to(backdropRef.current, { opacity: 1, duration: 0.3 });
        gsap.fromTo(modalRef.current, { opacity: 0, y: 50, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power2.out' });
    }, []);

    const handleClose = () => {
        gsap.to([modalRef.current, backdropRef.current], { 
            opacity: 0, 
            duration: 0.2, 
            onComplete: onClose 
        });
    };
    
    const formatCurrency = (amount: number, currency: 'NGN' | 'USD') => {
        return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        }).format(amount);
    };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop opacity-0"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-modal-title"
    >
      <div
        ref={modalRef}
        className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <img src={item.image} alt={item.name} className="w-full h-auto flex-shrink-0 rounded-t-2xl" />
        <div className="p-6 md:p-8 flex flex-col flex-grow">
            <h2 id="item-modal-title" className="text-2xl font-bold text-white mb-2">{item.name}</h2>
            <div className="flex items-baseline gap-3 mb-4">
                <p className="text-3xl font-extrabold text-teal-300">{formatCurrency(item.priceNgn, 'NGN')}</p>
                <p className="text-lg font-semibold text-gray-400">{formatCurrency(item.priceUsd, 'USD')}</p>
            </div>
          
            <div className="text-gray-300 space-y-2 mb-6 flex-grow">
                <h3 className="font-semibold text-white">Why I want this:</h3>
                <p>{item.description}</p>
            </div>

            <div className="mt-auto space-y-3">
            {item.jijiUrl && item.jijiUrl !== '#' && (
                <a href={item.jijiUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-teal-500 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-300 hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-teal-400">
                View/Buy
                </a>
            )}
            {item.resellerUrl && item.resellerUrl !== '#' && (
                <a href={item.resellerUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-gray-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-300 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gray-500">
                Buy from {item.resellerName}
                </a>
            )}
            </div>
             <button
                onClick={handleClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
                aria-label="Close modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailsModal;
