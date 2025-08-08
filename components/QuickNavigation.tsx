import React from 'react';
import { WishlistItem } from '../types'; // Adjust path if necessary
import { gsap } from 'gsap';

interface QuickNavigationProps {
  items: WishlistItem[];
}

const QuickNavigation: React.FC<QuickNavigationProps> = ({ items }) => {
  // Function to scroll to a specific item by its ID
  const scrollToItem = (id: number) => {
    const element = document.getElementById(`wishlist-item-${id}`);
    if (element) {
      // Use GSAP for smooth scrolling, or native scrollIntoView
      gsap.to(window, { duration: 0.8, scrollTo: { y: element.offsetTop - 80 }, ease: "power2.out" }); // Offset for header
    }
  };

  return (
    <section className="mt-8 p-6 bg-gray-800 border border-gray-700 rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold text-white mb-4">Quick Navigation</h2>
      <div className="flex flex-wrap gap-4 justify-center">
        {/* FIX: Check if items exists before trying to map over it. */}
        {items && items.map((item) => (
          <button
            key={item.id}
            onClick={() => scrollToItem(item.id)}
            className="flex flex-col items-center bg-gray-700/50 p-3 rounded-lg hover:bg-gray-700 transition-colors duration-200 cursor-pointer w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-md mb-2"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src='https://placehold.co/80x80/6B7280/ffffff?text=No+Img'; }}
            />
            <span className="text-sm font-medium text-gray-200 text-center line-clamp-2">{item.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default QuickNavigation;