export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export type OrderSource = 'customer_qr' | 'customer_web' | 'waiter';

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
  pickupTime?: string;
  notes?: string;
  items: OrderItem[];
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

export interface RestaurantState {
  categories: MenuCategory[];
  items: MenuItem[];
  tables: TableInfo[];
  orders: Order[];
  hotelPolicy?: HotelPublicPolicy;
}

export interface CartEntry {
  key: string; // `${menuItemId}::${portionIndex}`
  menuItemId: string;
  name: string;
  price: number;
  portionLabel?: string;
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
  | { type: 'hotel:policy'; payload: HotelPublicPolicy }
  | { type: 'hotel:blocked'; payload: BlockedOrderAttempt };
