import React from 'react';
import { WishlistItem } from '../types'; // Adjust path if necessary

interface ArchiveListProps {
  items: WishlistItem[];
  onReactivate: (id: number, currentStatus: 'ticked_off' | 'deleted') => void;
  onPermanentDelete: (id: number) => void; // Add this prop for permanent delete
}

const ArchiveList: React.FC<ArchiveListProps> = ({ items, onReactivate, onPermanentDelete }) => {
  // FIX: Check if items is falsy (null/undefined) before checking its length.
  if (!items || items.length === 0) {
    return null; // Don't render if there are no archived items
  }

  return (
    <section className="mt-12 p-6 bg-gray-800 border border-gray-700 rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold text-white mb-4">Archived & Deleted Items</h2>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between bg-gray-700/50 p-4 rounded-lg">
            <div className="flex items-center space-x-4">
              <img
                src={item.image || `https://placehold.co/64x64/6B7280/ffffff?text=${item.name.substring(0,1)}`} // Provide a fallback if item.image is empty
                alt={item.name}
                className="w-16 h-16 object-cover rounded-md"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src=`https://placehold.co/64x64/6B7280/ffffff?text=${item.name.substring(0,1)}`; }}
              />
              <div>
                <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                <p className={`text-sm ${item.status === 'ticked_off' ? 'text-green-400' : 'text-red-400'}`}>
                  Status: {item.status === 'ticked_off' ? 'Achieved!' : 'Deleted'}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => onReactivate(item.id, item.status as 'ticked_off' | 'deleted')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-300"
              >
                Reactivate
              </button>
              <button
                onClick={() => onPermanentDelete(item.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-300"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ArchiveList;