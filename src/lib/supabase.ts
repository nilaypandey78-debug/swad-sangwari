import { createClient } from '@supabase/supabase-js';
import type {
  GameId,
  GameScoreEntry,
  GamesLeaderboardState,
  GuestReview,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  OrderSource,
  OrderStatus,
  OrderType,
  PaymentMethod,
  RestaurantState,
  RestaurantStats,
  TableInfo,
  TableStatus,
} from '../types.ts';

const DEFAULT_SUPABASE_URL = 'https://durjouuaahqbphobhoof.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_JhhrMgoc2D1qGtfsh14QLw_MMZGwlx4';

export const SUPABASE_URL = (
  import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL
).replace(/\/+$/, '');

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export const SUPABASE_TABLES = {
  categories: 'swad_categories',
  menuItems: 'swad_menu_items',
  tables: 'swad_tables',
  orders: 'swad_orders',
  reviews: 'swad_reviews',
  gameScores: 'swad_game_scores',
} as const;

export function isSupabaseSchemaMissingError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; message?: string; status?: number };
  if (e.code === 'PGRST205' || e.code === '42P01' || e.status === 404) {
    return true;
  }
  const msg = (e.message || '').toLowerCase();
  return (
    msg.includes('could not find the table') ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

// --- Row Types ---
export interface CategoryRow {
  id: string;
  name: string;
  notes?: string[] | null;
  sort_order?: number | null;
}

export interface MenuItemRow {
  id: string;
  name: string;
  category_id: string;
  category_name: string;
  prices: number[];
  portion_labels?: string[] | null;
  description?: string | null;
  note?: string | null;
  available: boolean;
  popular?: boolean | null;
  sort_order?: number | null;
}

export interface TableRow {
  id: string;
  number: number;
  label: string;
  capacity: number;
  zone: string;
  status: TableStatus;
  active_order_ids?: string[] | null;
  updated_at?: string | null;
}

export interface OrderRow {
  id: string;
  order_number: string;
  type: OrderType;
  source?: OrderSource | null;
  waiter_name?: string | null;
  table_id?: string | null;
  table_label?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  pickup_time?: string | null;
  payment_method?: PaymentMethod | null;
  notes?: string | null;
  items: OrderItem[];
  subtotal?: number | null;
  packaging_fee?: number | null;
  total: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface ReviewRow {
  id: string;
  name: string;
  locality: string;
  rating: number;
  dish: string;
  quote: string;
  created_at: string;
}

export interface GameScoreRow {
  id: string;
  game_id: GameId;
  player_name: string;
  table_label?: string | null;
  score: number;
  metric_label: string;
  created_at: string;
}

// --- Mappers ---
export function rowToCategory(r: CategoryRow): MenuCategory {
  return {
    id: r.id,
    name: r.name,
    ...(Array.isArray(r.notes) && r.notes.length > 0 ? { notes: r.notes } : {}),
  };
}

export function categoryToRow(c: MenuCategory, sortOrder: number): CategoryRow {
  return {
    id: c.id,
    name: c.name,
    notes: c.notes ?? null,
    sort_order: sortOrder,
  };
}

export function rowToMenuItem(r: MenuItemRow): MenuItem {
  return {
    id: r.id,
    name: r.name,
    categoryId: r.category_id,
    categoryName: r.category_name,
    prices: Array.isArray(r.prices) ? r.prices.map(Number) : [],
    ...(Array.isArray(r.portion_labels) && r.portion_labels.length > 0
      ? { portionLabels: r.portion_labels }
      : {}),
    ...(r.description ? { description: r.description } : {}),
    ...(r.note ? { note: r.note } : {}),
    available: Boolean(r.available),
    ...(r.popular ? { popular: true } : {}),
  };
}

export function menuItemToRow(m: MenuItem, sortOrder = 0): MenuItemRow {
  return {
    id: m.id,
    name: m.name,
    category_id: m.categoryId,
    category_name: m.categoryName,
    prices: m.prices,
    portion_labels: m.portionLabels ?? null,
    description: m.description ?? null,
    note: m.note ?? null,
    available: m.available,
    popular: Boolean(m.popular),
    sort_order: sortOrder,
  };
}

export function rowToTable(r: TableRow): TableInfo {
  return {
    id: r.id,
    number: Number(r.number),
    label: r.label,
    capacity: Number(r.capacity),
    zone: r.zone,
    status: r.status,
    activeOrderIds: Array.isArray(r.active_order_ids) ? r.active_order_ids : [],
    updatedAt: r.updated_at || new Date().toISOString(),
  };
}

export function tableToRow(t: TableInfo): TableRow {
  return {
    id: t.id,
    number: t.number,
    label: t.label,
    capacity: t.capacity,
    zone: t.zone,
    status: t.status,
    active_order_ids: t.activeOrderIds,
    updated_at: t.updatedAt,
  };
}

export function rowToOrder(r: OrderRow): Order {
  return {
    id: r.id,
    orderNumber: r.order_number,
    type: r.type,
    ...(r.source ? { source: r.source } : {}),
    ...(r.waiter_name ? { waiterName: r.waiter_name } : {}),
    ...(r.table_id ? { tableId: r.table_id } : {}),
    ...(r.table_label ? { tableLabel: r.table_label } : {}),
    ...(r.customer_name ? { customerName: r.customer_name } : {}),
    ...(r.customer_phone ? { customerPhone: r.customer_phone } : {}),
    ...(r.pickup_time ? { pickupTime: r.pickup_time } : {}),
    ...(r.payment_method ? { paymentMethod: r.payment_method } : {}),
    ...(r.notes ? { notes: r.notes } : {}),
    items: Array.isArray(r.items) ? r.items : [],
    ...(r.subtotal != null ? { subtotal: Number(r.subtotal) } : {}),
    ...(r.packaging_fee != null ? { packagingFee: Number(r.packaging_fee) } : {}),
    total: Number(r.total),
    status: r.status,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function orderToRow(o: Order): OrderRow {
  return {
    id: o.id,
    order_number: o.orderNumber,
    type: o.type,
    source: o.source ?? null,
    waiter_name: o.waiterName ?? null,
    table_id: o.tableId ?? null,
    table_label: o.tableLabel ?? null,
    customer_name: o.customerName ?? null,
    customer_phone: o.customerPhone ?? null,
    pickup_time: o.pickupTime ?? null,
    payment_method: o.paymentMethod ?? null,
    notes: o.notes ?? null,
    items: o.items,
    subtotal: o.subtotal ?? 0,
    packaging_fee: o.packagingFee ?? 0,
    total: o.total,
    status: o.status,
    created_at: o.createdAt,
    updated_at: o.updatedAt,
  };
}

export function rowToReview(r: ReviewRow): GuestReview {
  return {
    id: r.id,
    name: r.name,
    locality: r.locality,
    rating: Number(r.rating),
    dish: r.dish,
    quote: r.quote,
    createdAt: r.created_at,
  };
}

export function rowToGameScore(r: GameScoreRow): GameScoreEntry {
  return {
    id: r.id,
    gameId: r.game_id,
    playerName: r.player_name,
    ...(r.table_label ? { tableLabel: r.table_label } : {}),
    score: Number(r.score),
    metricLabel: r.metric_label,
    createdAt: r.created_at,
  };
}

export function buildLeaderboardFromRows(rows: GameScoreRow[]): GamesLeaderboardState {
  const board: GamesLeaderboardState = {
    catcher: [],
    memory_easy: [],
    memory_classic: [],
    tictactoe: [],
  };
  for (const r of rows) {
    if (r.game_id in board) {
      board[r.game_id].push(rowToGameScore(r));
    }
  }
  board.catcher.sort((a, b) => b.score - a.score);
  board.memory_easy.sort((a, b) => a.score - b.score);
  board.memory_classic.sort((a, b) => a.score - b.score);
  board.tictactoe.sort((a, b) => b.score - a.score);
  board.catcher = board.catcher.slice(0, 12);
  board.memory_easy = board.memory_easy.slice(0, 12);
  board.memory_classic = board.memory_classic.slice(0, 12);
  board.tictactoe = board.tictactoe.slice(0, 12);
  return board;
}

export function computeStatsFromData(
  orders: Order[],
  reviews: GuestReview[]
): RestaurantStats {
  const baseHistoricalReviews = 1847;
  const baseHistoricalOrders = 12400;
  const liveCount = reviews.length;
  const sumRatings = reviews.reduce((acc, r) => acc + r.rating, 0);
  const rawAvg =
    (baseHistoricalReviews * 4.9 + sumRatings) /
    (baseHistoricalReviews + liveCount);
  return {
    ordersServed:
      baseHistoricalOrders +
      orders.filter((o) => o.status !== 'cancelled').length,
    totalReviews: baseHistoricalReviews + liveCount,
    averageRating: Math.round(rawAvg * 10) / 10,
  };
}

export async function generateNextOrderNumber(existingOrders: Order[]): Promise<string> {
  const { data, error } = await supabase.rpc('next_swad_order_number');
  if (!error && typeof data === 'string' && data.trim()) {
    return data.trim();
  }
  let maxSeq = 100;
  for (const ord of existingOrders) {
    const m = /^SS-(\d+)$/i.exec(ord.orderNumber || '');
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }
  return `SS-${maxSeq + 1}`;
}

export async function loadSupabaseRestaurantState(
  seedCategories: MenuCategory[],
  seedItems: MenuItem[],
  seedTables: TableInfo[]
): Promise<{ ok: true; state: RestaurantState } | { ok: false; missingSchema: boolean }> {
  const [catRes, itemRes, tableRes, orderRes, revRes, scoreRes] =
    await Promise.all([
      supabase.from(SUPABASE_TABLES.categories).select('*').order('sort_order', { ascending: true }),
      supabase.from(SUPABASE_TABLES.menuItems).select('*').order('sort_order', { ascending: true }),
      supabase.from(SUPABASE_TABLES.tables).select('*').order('number', { ascending: true }),
      supabase.from(SUPABASE_TABLES.orders).select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from(SUPABASE_TABLES.reviews).select('*').order('created_at', { ascending: false }).limit(60),
      supabase.from(SUPABASE_TABLES.gameScores).select('*').order('created_at', { ascending: false }).limit(200),
    ]);

  const firstErr =
    catRes.error ||
    itemRes.error ||
    tableRes.error ||
    orderRes.error ||
    revRes.error ||
    scoreRes.error;

  if (firstErr) {
    if (isSupabaseSchemaMissingError(firstErr)) {
      return { ok: false, missingSchema: true };
    }
    throw firstErr;
  }

  let categories = ((catRes.data || []) as CategoryRow[]).map(rowToCategory);
  let items = ((itemRes.data || []) as MenuItemRow[]).map(rowToMenuItem);
  let tables = ((tableRes.data || []) as TableRow[]).map(rowToTable);
  const orders = ((orderRes.data || []) as OrderRow[]).map(rowToOrder);
  const reviews = ((revRes.data || []) as ReviewRow[]).map(rowToReview);
  const leaderboard = buildLeaderboardFromRows((scoreRes.data || []) as GameScoreRow[]);

  // Seed categories, menu items, and tables automatically once if the database is brand new
  if (categories.length === 0 && seedCategories.length > 0) {
    const catRows = seedCategories.map((c, idx) => categoryToRow(c, idx));
    const { error } = await supabase
      .from(SUPABASE_TABLES.categories)
      .upsert(catRows, { onConflict: 'id', ignoreDuplicates: true });
    if (!error) categories = seedCategories;
  }

  if (items.length === 0 && seedItems.length > 0) {
    const itemRows = seedItems.map((m, idx) => menuItemToRow(m, idx));
    // Insert in chunks of 100 so PostgREST stays fast & reliable
    for (let i = 0; i < itemRows.length; i += 100) {
      const chunk = itemRows.slice(i, i + 100);
      await supabase
        .from(SUPABASE_TABLES.menuItems)
        .upsert(chunk, { onConflict: 'id', ignoreDuplicates: true });
    }
    items = seedItems;
  }

  if (tables.length === 0 && seedTables.length > 0) {
    const tableRows = seedTables.map(tableToRow);
    const { error } = await supabase
      .from(SUPABASE_TABLES.tables)
      .upsert(tableRows, { onConflict: 'id', ignoreDuplicates: true });
    if (!error) tables = seedTables;
  }

  return {
    ok: true,
    state: {
      categories: categories.length > 0 ? categories : seedCategories,
      items: items.length > 0 ? items : seedItems,
      tables: tables.length > 0 ? tables : seedTables,
      orders,
      leaderboard,
      reviews,
      stats: computeStatsFromData(orders, reviews),
    },
  };
}
