import React, { useState } from 'react';

type Page = 'home' | 'wishlist' | 'scheduler' | 'tracking' | 'gomycode' | 'books' | 'projects' | 'habits' | 'reminders' | 'settings';

interface MobileNavigationProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const MobileNavigation: React.FC<MobileNavigationProps> = ({ currentPage, setCurrentPage }) => {
  const [showTrackingDropdown, setShowTrackingDropdown] = useState(false);
  const [isNavCollapsed, setIsNavCollapsed] = useState(true); // Start collapsed by default

  const navigationItems = [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'wishlist', label: 'Wishlist', icon: '🛍️' },
    { id: 'scheduler', label: 'Schedule', icon: '📅' },
    { 
      id: 'tracking', 
      label: 'Tracking', 
      icon: '📊',
      hasDropdown: true,
      dropdownItems: [
        { id: 'gomycode', label: 'GoMyCode', icon: '🎓' },
        { id: 'books', label: 'Books', icon: '📚' },
        { id: 'projects', label: 'Projects', icon: '💼' },
        { id: 'habits', label: 'Habits', icon: '✅' }
      ]
    },
    { id: 'reminders', label: 'Reminders', icon: '⏰' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  const handleTrackingClick = () => {
    setShowTrackingDropdown(!showTrackingDropdown);
  };

  const handleItemClick = (itemId: string) => {
    if (itemId === 'tracking') {
      handleTrackingClick();
    } else {
      // Ensure we're setting a valid page
      const validPages: Page[] = ['home', 'wishlist', 'scheduler', 'tracking', 'gomycode', 'books', 'projects', 'habits', 'reminders', 'settings'];
      if (validPages.includes(itemId as Page)) {
        setCurrentPage(itemId as Page);
        setShowTrackingDropdown(false);
        // Auto-collapse nav after selection on mobile
        setTimeout(() => setIsNavCollapsed(true), 100); // Small delay to show the navigation worked
      }
    }
  };

  const toggleNavCollapse = () => {
    setIsNavCollapsed(!isNavCollapsed);
    if (!isNavCollapsed) {
      setShowTrackingDropdown(false); // Close tracking dropdown when collapsing
    }
  };

  const isTrackingPage = ['gomycode', 'books', 'projects', 'habits'].includes(currentPage);

  return (
    <>
      {/* Mobile Navigation Toggle Button */}
      <div className="md:hidden fixed bottom-4 right-4 z-50">
        <button
          onClick={toggleNavCollapse}
          className={`flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 relative ${
            isNavCollapsed 
              ? 'bg-blue-600 text-white' 
              : 'bg-white text-blue-600 shadow-xl scale-110'
          }`}
        >
          <span className="text-xl">
            {isNavCollapsed ? '☰' : '✕'}
          </span>
          
          {/* Current page indicator */}
          {isNavCollapsed && (
            <div className="absolute -top-1 -left-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-xs">
                {navigationItems.find(item => item.id === currentPage || (item.id === 'tracking' && isTrackingPage))?.icon || '🏠'}
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Mobile Navigation Bar - Vertical Stack Design */}
      <div className={`md:hidden fixed bottom-20 right-4 z-40 transition-all duration-300 transform ${
        isNavCollapsed ? 'translate-x-20 opacity-0 pointer-events-none' : 'translate-x-0 opacity-100'
      }`}>
        <div className="flex flex-col space-y-2">
          {navigationItems.map((item) => {
            const isActive = item.id === currentPage || (item.id === 'tracking' && isTrackingPage);
            
            return (
              <div key={item.id} className="relative">
                <button
                  onClick={() => handleItemClick(item.id)}
                  className={`flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 ${
                    isActive
                      ? 'bg-white text-blue-600 shadow-xl scale-110'
                      : 'bg-blue-600 text-white hover:bg-blue-500'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  {item.hasDropdown && (
                    <div className={`absolute -top-1 -right-1 w-4 h-4 bg-blue-800 rounded-full flex items-center justify-center transform transition-transform duration-200 ${
                      showTrackingDropdown ? 'rotate-180' : ''
                    }`}>
                      <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </button>
                
                {/* Label tooltip */}
                <div className={`absolute right-16 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-gray-800 text-white text-sm rounded-lg shadow-lg opacity-0 pointer-events-none transition-opacity duration-200 whitespace-nowrap ${
                  isActive ? 'opacity-100' : ''
                }`}>
                  {item.label}
                  <div className="absolute top-1/2 -right-1 transform -translate-y-1/2 w-2 h-2 bg-gray-800 rotate-45"></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tracking Dropdown Menu */}
      {showTrackingDropdown && !isNavCollapsed && (
        <div className="md:hidden fixed bottom-20 right-20 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-4 border border-gray-200">
            <div className="grid grid-cols-1 gap-2">
              {navigationItems.find(item => item.id === 'tracking')?.dropdownItems?.map((dropdownItem) => (
                <button
                  key={dropdownItem.id}
                  onClick={() => handleItemClick(dropdownItem.id)}
                  className={`flex items-center space-x-3 p-3 rounded-xl transition-all duration-200 text-left ${
                    currentPage === dropdownItem.id
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-lg">{dropdownItem.icon}</span>
                  <span className="text-sm font-medium">{dropdownItem.label}</span>
                </button>
              ))}
            </div>
            
            {/* Arrow pointing to main button */}
            <div className="absolute top-8 -right-2 w-4 h-4 bg-white border-r border-b border-gray-200 transform rotate-45"></div>
          </div>
        </div>
      )}

      {/* Overlay to close dropdown when clicking outside */}
      {showTrackingDropdown && (
        <div 
          className="md:hidden fixed inset-0 bg-transparent z-30"
          onClick={() => setShowTrackingDropdown(false)}
        />
      )}
    </>
  );
};

export default MobileNavigation;