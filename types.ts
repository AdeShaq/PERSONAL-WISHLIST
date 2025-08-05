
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
}

export interface SavingsRecord {
    id: number;
    date: string;
    amount: number;
    type: 'add' | 'remove';
}