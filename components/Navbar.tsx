import React, { useState } from 'react';

type Page = 'home' | 'wishlist' | 'scheduler' | 'tracking' | 'gomycode' | 'books' | 'projects' | 'habits' | 'reminders' | 'settings';
type TrackingSubTab = 'gomycode' | 'books' | 'projects' | 'habits';

interface NavItem {
  key: string;
  label: string;
  page: Page;
  subTab?: TrackingSubTab;
}

const navItems: NavItem[] = [
  { key: 'home', label: 'Home', page: 'home' },
  { key: 'wishlist', label: 'Wishlist', page: 'wishlist' },
  { key: 'scheduler', label: 'Scheduler', page: 'scheduler' },
  { key: 'reminders', label: '⏰ Reminders', page: 'reminders' },
  { key: 'settings', label: 'Settings', page: 'settings' },
];

const trackingNavItems: NavItem[] = [
    { key: 'gomycode', label: 'GOMYCODE', page: 'tracking', subTab: 'gomycode' },
    { key: 'books', label: 'Books', page: 'tracking', subTab: 'books' },
    { key: 'projects', label: 'Projects', page: 'tracking', subTab: 'projects' },
    { key: 'habits', label: 'Habits', page: 'tracking', subTab: 'habits' },
];

interface NavbarProps {
  currentPage: Page;
  currentTrackingSubTab: TrackingSubTab;
  onPageChange: (page: Page, subTab?: TrackingSubTab) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, currentTrackingSubTab, onPageChange }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTrackingMenuOpen, setIsTrackingMenuOpen] = useState(false);

  const handleNavClick = (page: Page, subTab?: TrackingSubTab) => {
    onPageChange(page, subTab);
    setIsMenuOpen(false);
    setIsTrackingMenuOpen(false);
  };

  const NavButton: React.FC<{item: NavItem}> = ({ item }) => {
    const isActive = currentPage === item.page && (item.subTab ? currentTrackingSubTab === item.subTab : true);
    return (
      <button
        key={item.key}
        onClick={() => handleNavClick(item.page, item.subTab)}
        className={`w-full text-left md:w-auto md:text-center px-4 py-3 md:py-2 rounded-lg font-medium transition-colors duration-200 ${
          isActive ? 'bg-[#38BDF8] text-white' : 'text-gray-300 hover:bg-[#334155]'
        }`}
      >
        {item.label}
      </button>
    );
  };

  const TrackingDropdown: React.FC = () => {
    const isTrackingActive = currentPage === 'tracking';
    return (
        <div className="relative">
            <button
                onClick={() => setIsTrackingMenuOpen(!isTrackingMenuOpen)}
                className={`w-full text-left md:w-auto md:text-center px-4 py-3 md:py-2 rounded-lg font-medium transition-colors duration-200 flex items-center justify-between ${
                    isTrackingActive ? 'bg-[#38BDF8] text-white' : 'text-gray-300 hover:bg-[#334155]'
                }`}
            >
                Tracking
                <svg className={`w-4 h-4 ml-2 transform transition-transform duration-200 ${isTrackingMenuOpen ? 'rotate-180' : ''}`} fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
            {isTrackingMenuOpen && (
                <div className="md:absolute right-0 mt-2 w-48 bg-[#1a202c] rounded-lg shadow-lg py-1 z-50">
                    {trackingNavItems.map(item => <NavButton key={item.key} item={item} />)}
                </div>
            )}
        </div>
    )
  }

  return (
    <nav className="sticky top-0 z-50 glass-morphism">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex-shrink-0 flex items-center gap-2 cursor-pointer" onClick={() => handleNavClick('home')}>
            <svg className="h-8 w-8 text-[#38BDF8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight hidden sm:block">
              PWST
            </h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-2">
            {navItems.map(item => <NavButton key={item.key} item={item} />)}
            <TrackingDropdown />
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-[#334155] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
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
            {navItems.map(item => <NavButton key={item.key} item={item} />)}
            <TrackingDropdown />
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;