export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export type OrderSource = 'customer_qr' | 'customer_web' | 'waiter';

export type PaymentMethod =
  | 'upi_on_delivery'
  | 'cash_on_delivery'
  | 'pay_at_counter';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'cancelled';

export type TableStatus =
  | 'available'
  | 'occupied'
  | 'ordering'
  | 'preparing'
  | 'ready'
  | 'bill_requested';

export interface MenuCategory {
  id: string;
  name: string;
  notes?: string[];
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  prices: number[];
  portionLabels?: string[];
  description?: string;
  note?: string;
  available: boolean;
  popular?: boolean;
}

export interface TableInfo {
  id: string;
  number: number;
  label: string;
  capacity: number;
  zone: string;
  status: TableStatus;
  activeOrderIds: string[];
  updatedAt: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  portionLabel?: string;
  splitBowl?: boolean;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  type: OrderType;
  source?: OrderSource;
  waiterName?: string;
  tableId?: string;
  tableLabel?: string;
  customerName?: string;
  customerPhone?: string;
  address?: string;
  deliveryZone?: string;
  pickupTime?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
  items: OrderItem[];
  subtotal?: number;
  packagingFee?: number;
  deliveryFee?: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface HotelPublicPolicy {
  inHotelOnlyMode: boolean;
  allowOnlineTakeawayDelivery: boolean;
  hotelRadiusMeters: number;
}

export interface BlockedOrderAttempt {
  id: string;
  timestamp: string;
  orderType: OrderType;
  tableId?: string;
  reason: string;
  itemCount: number;
  attemptedTotal: number;
}

export interface StaffHotelGuardState extends HotelPublicPolicy {
  hotelDiningCode: string;
  hotelLat: number;
  hotelLng: number;
  tableTokens: Record<string, string>;
  blockedAttempts: BlockedOrderAttempt[];
}

export type GameId = 'catcher' | 'memory_easy' | 'memory_classic' | 'tictactoe';

export interface GameScoreEntry {
  id: string;
  gameId: GameId;
  playerName: string;
  tableLabel?: string;
  score: number;
  metricLabel: string;
  createdAt: string;
}

export interface GamesLeaderboardState {
  catcher: GameScoreEntry[];
  memory_easy: GameScoreEntry[];
  memory_classic: GameScoreEntry[];
  tictactoe: GameScoreEntry[];
}

export interface GuestReview {
  id: string;
  name: string;
  locality: string;
  rating: number;
  dish: string;
  quote: string;
  createdAt: string;
}

export interface RestaurantStats {
  ordersServed: number;
  totalReviews: number;
  averageRating: number;
}

export interface RestaurantState {
  categories: MenuCategory[];
  items: MenuItem[];
  tables: TableInfo[];
  orders: Order[];
  hotelPolicy?: HotelPublicPolicy;
  leaderboard?: GamesLeaderboardState;
  reviews?: GuestReview[];
  stats?: RestaurantStats;
}

export interface CartEntry {
  key: string; // `${menuItemId}::${portionIndex}` or `${menuItemId}::${portionIndex}::split`
  menuItemId: string;
  name: string;
  price: number;
  portionLabel?: string;
  splitBowl?: boolean;
  quantity: number;
}

export type WsServerMessage =
  | { type: 'sync'; payload: RestaurantState }
  | { type: 'order:created'; payload: { order: Order; table?: TableInfo } }
  | { type: 'order:updated'; payload: { order: Order; table?: TableInfo } }
  | { type: 'table:updated'; payload: TableInfo }
  | { type: 'tables:changed'; payload: TableInfo[] }
  | { type: 'item:created'; payload: MenuItem }
  | { type: 'item:updated'; payload: MenuItem }
  | { type: 'item:deleted'; payload: { id: string } }
  | { type: 'items:changed'; payload: MenuItem[] }
  | { type: 'hotel:policy'; payload: HotelPublicPolicy }
  | { type: 'hotel:blocked'; payload: BlockedOrderAttempt }
  | { type: 'games:leaderboard'; payload: GamesLeaderboardState }
  | { type: 'review:created'; payload: { review: GuestReview; stats: RestaurantStats } }
  | { type: 'review:deleted'; payload: { id: string; stats: RestaurantStats } };
