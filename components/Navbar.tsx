import React, { useState } from 'react';

type Page = 'home' | 'wishlist' | 'scheduler' | 'tracking' | 'gomycode' | 'books' | 'projects' | 'habits' | 'reminders' | 'settings';
type TrackingSubTab = 'gomycode' | 'books' | 'projects' | 'habits';

interface NavItem {
  key: string;
  label: string;
  page: Page;
  subTab?: TrackingSubTab;
  isTracking?: boolean;
}

const navItems: NavItem[] = [
  { key: 'home', label: 'Home', page: 'home' },
  { key: 'wishlist', label: 'Wishlist', page: 'wishlist' },
  { key: 'scheduler', label: 'Scheduler', page: 'scheduler' },
  { key: 'gomycode', label: 'GOMYCODE', page: 'tracking', subTab: 'gomycode', isTracking: true },
  { key: 'books', label: 'Books', page: 'tracking', subTab: 'books', isTracking: true },
  { key: 'projects', label: 'Projects', page: 'tracking', subTab: 'projects', isTracking: true },
  { key: 'habits', label: 'Habits', page: 'tracking', subTab: 'habits', isTracking: true },
  { key: 'reminders', label: '⏰ Reminders', page: 'reminders' },
  { key: 'settings', label: 'Settings', page: 'settings' },
];

interface NavbarProps {
  currentPage: Page;
  currentTrackingSubTab: TrackingSubTab;
  onPageChange: (page: Page, subTab?: TrackingSubTab) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, currentTrackingSubTab, onPageChange }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (page: Page, subTab?: TrackingSubTab) => {
    onPageChange(page, subTab);
    setIsMenuOpen(false); // Close menu on navigation
  };

  const renderNavButton = (item: NavItem) => {
    const isActive = item.isTracking 
      ? currentPage === item.page && currentTrackingSubTab === item.subTab
      : currentPage === item.page;

    return (
      <button
        key={item.key}
        // FIX: Only pass item.subTab. Do not default to 'gomycode'.
        // This ensures non-tracking pages have an undefined subTab.
        onClick={() => handleNavClick(item.page, item.subTab)}
        className={`w-full text-left md:w-auto md:text-center px-4 py-3 md:py-2 rounded-lg font-medium transition-colors duration-200 ${
          isActive ? 'bg-teal-600 text-white' : 'text-gray-300 hover:bg-gray-700'
        }`}
      >
        {item.label}
      </button>
    );
  };

  return (
    <nav className="hidden md:block sticky top-0 z-50 bg-gray-800 border-b border-gray-700">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => handleNavClick('home')}>
            <svg className="h-8 w-8 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight hidden sm:block">
              Time & Finance Tracker
            </h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-2">
            {navItems.map(renderNavButton)}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {/* Icon for menu open/close */}
              {isMenuOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu, show/hide based on menu state. */}
      {isMenuOpen && (
        <div className="md:hidden" id="mobile-menu">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map(renderNavButton)}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;