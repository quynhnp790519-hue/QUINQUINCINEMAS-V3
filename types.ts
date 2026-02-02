export interface Movie {
  id: string;
  title: string;
  poster: string;
  backdrop?: string; // Large image for hero section
  trailer?: string; // Youtube Embed URL
  genre: string;
  duration: string;
  price: number;
  description: string;
  showtimes: string[];
  director: string;
  cast: string[];
  rating: number; // 1-10 scale
  releaseYear: number;
  status: 'NOW_SHOWING' | 'COMING_SOON';
}

export enum SeatStatus {
  AVAILABLE = 'AVAILABLE',
  SELECTED = 'SELECTED', // Locally selected by current user
  SOLD = 'SOLD', // Booked by anyone
  LOCKED = 'LOCKED' // Locked by Admin
}

export interface Seat {
  id: string;
  row: string;
  col: number;
  status: SeatStatus;
  type: 'STANDARD' | 'VIP';
  priceModifier: number;
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  points: number;
  walletBalance: number; // New: Virtual currency
  memberSince: string;
  tier: 'STANDARD' | 'VIP' | 'DIAMOND';
}

export type TransactionType = 'TICKET_PURCHASE' | 'DEPOSIT' | 'REWARD_REDEMPTION' | 'GAME_WIN';

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  type: TransactionType;
  amount: number; // Positive for deposit/win, Negative for purchase/redeem
  description: string;
  timestamp: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
}

export interface Voucher {
  id: string;
  title: string;
  cost: number;
  description: string;
  image: string;
}

export interface BookingEvent {
  type: 'BOOK_SEAT' | 'RELEASE_SEAT' | 'ADMIN_RESET' | 'ADMIN_LOCK' | 'NEW_MESSAGE' | 'LUCKY_SPIN_WINNER';
  payload: any;
  senderId: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'admin';
  text: string;
  timestamp: number;
}