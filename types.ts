export interface WishlistItem {
  id: number;
  name: string;
  price: string; // Original string format e.g., "₦1,400,000"
  priceNgn: number; // Parsed numerical value
  priceUsd: number; // Converted numerical value
  jijiUrl: string;
  resellerUrl: string;
  resellerName: string;
  image: string;
  description: string;
  // New properties for wishlist interaction features
  status: 'active' | 'ticked_off' | 'deleted'; // To track item status for archive
  notes: { id: number; text: string; color: string; }[]; // For colorful sticky notes
}

export interface SavingsRecord {
  id: number;
  date: string;
  amount: number; // This is the NGN equivalent stored for calculations
  type: 'add' | 'remove';
  originalAmount: number; // The amount as input by the user (e.g., if they input $100)
  originalCurrency: 'NGN' | 'USD'; // The currency of the original input ('NGN' or 'USD')
}

// New interface for custom countdowns (for future implementation)
export interface CustomCountdown {
  id: number;
  name: string;
  targetDate: string; // ISO string format
}
