
import React from 'react';
import { WishlistItem } from '../types';

interface WishlistItemCardProps {
  item: WishlistItem;
  onCardClick: (item: WishlistItem) => void;
  onDelete: (id: number) => void;
  onEdit: (item: WishlistItem) => void;
}

const WishlistItemCard: React.FC<WishlistItemCardProps> = ({ item, onCardClick, onDelete, onEdit }) => {
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = `https://placehold.co/400x300/ef4444/ffffff?text=Image+Not+Found`;
  };

  const formatCurrency = (amount: number, currency: 'NGN' | 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the card click from firing
    if (window.confirm('Are you sure you want to delete this wishlist item? This action cannot be undone.')) {
        onDelete(item.id);
    }
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the card click from firing
    onEdit(item);
  };

  return (
    <div
      onClick={() => onCardClick(item)}
      className="relative bg-gray-800 rounded-xl overflow-hidden flex flex-col group cursor-pointer border border-gray-700 hover:border-teal-400 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-teal-500/20"
      role="button"
      aria-label={`View details for ${item.name}`}
      tabIndex={0}
    >
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
            onClick={handleEditClick}
            className="p-2 bg-black/50 rounded-full text-white/80 hover:bg-blue-500/90 hover:text-white"
            aria-label={`Edit ${item.name}`}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
                <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
            </svg>
        </button>
        <button
            onClick={handleDeleteClick}
            className="p-2 bg-black/50 rounded-full text-white/80 hover:bg-red-500/90 hover:text-white"
            aria-label={`Delete ${item.name}`}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
            </svg>
        </button>
      </div>


      <div className="relative">
        <img
          className="w-full h-52 object-cover transition-transform duration-300 group-hover:scale-105"
          src={item.image}
          alt={item.name}
          onError={handleImageError}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-gray-100 mb-2 flex-grow min-h-[56px]">{item.name}</h3>
        <div className="mt-auto">
          <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-teal-400">
            {formatCurrency(item.priceNgn, 'NGN')}
          </p>
          <p className="text-sm font-semibold text-gray-400">
            {formatCurrency(item.priceUsd, 'USD')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default WishlistItemCard;