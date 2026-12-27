import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_ITEMS,
  INITIAL_TABLES,
} from '../data/initialMenu.ts';
import {
  isSplittableSoup,
  SOUP_SPLIT_BOWL_FEE,
  SOUP_SPLIT_LABEL,
} from '../utils/soupSplit.ts';
import { getBasePrefix } from '../utils/staffAuth.ts';
import type {
  CartEntry,
  GameId,
  GamesLeaderboardState,
  GuestReview,
  MenuCategory,
  MenuItem,
  Order,
  OrderSource,
  OrderStatus,
  OrderType,
  PaymentMethod,
  RestaurantState,
  RestaurantStats,
  TableInfo,
  TableStatus,
  WsServerMessage,
} from '../types.ts';

interface PlaceOrderInput {
  type: OrderType;
  source?: OrderSource;
  waiterName?: string;
  tableId?: string;
  customerName?: string;
  customerPhone?: string;
  pickupTime?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

interface DirectOrderItemInput {
  menuItemId: string;
  portionIndex?: number;
  splitBowl?: boolean;
  quantity: number;
}

interface PlaceDirectOrderInput extends PlaceOrderInput {
  items: DirectOrderItemInput[];
}

interface RestaurantContextValue {
  loading: boolean;
  connected: boolean;
  categories: MenuCategory[];
  items: MenuItem[];
  tables: TableInfo[];
  orders: Order[];
  cart: CartEntry[];
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  activeTableId: string | null;
  setActiveTableId: (tableId: string | null) => void;
  activeTable: TableInfo | null;
  trackedOrderIds: string[];
  addToCart: (item: MenuItem, portionIndex?: number, splitBowl?: boolean) => void;
  setCartQty: (key: string, quantity: number) => void;
  toggleCartSoupSplit: (key: string) => void;
  removeUnavailableFromCart: () => void;
  getCartQty: (menuItemId: string, portionIndex?: number, splitBowl?: boolean) => number;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => Promise<Order>;
  placeDirectOrder: (input: PlaceDirectOrderInput) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  requestTableBill: (tableId: string) => Promise<void>;
  updateTable: (
    tableId: string,
    patch: { status?: TableStatus; label?: string; capacity?: number; zone?: string }
  ) => Promise<void>;
  createTable: (data: { label?: string; capacity?: number; zone?: string }) => Promise<TableInfo>;
  deleteTable: (tableId: string) => Promise<void>;
  createMenuItem: (data: {
    name: string;
    categoryId: string;
    prices: number[];
    description?: string;
    note?: string;
    popular?: boolean;
  }) => Promise<MenuItem>;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => Promise<MenuItem>;
  bulkUpdateStock: (input: {
    available: boolean;
    categoryId?: string;
    ids?: string[];
  }) => Promise<number>;
  deleteMenuItem: (id: string) => Promise<void>;
  leaderboard: GamesLeaderboardState;
  reviews: GuestReview[];
  stats: RestaurantStats;
  submitGameScore: (input: {
    gameId: GameId;
    playerName: string;
    tableLabel?: string;
    score: number;
  }) => Promise<{ ok: boolean; rank: number | null; synced: boolean }>;
  submitReview: (input: {
    name: string;
    locality: string;
    rating: number;
    dish: string;
    quote: string;
  }) => Promise<GuestReview>;
  deleteReview: (id: string) => Promise<void>;
  resetLeaderboard: () => Promise<void>;
  trackOnlineOrder: (orderNumber: string, phone: string) => Promise<Order>;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

const CART_STORAGE_KEY = 'swad_sangwari_cart_v1';
const TRACKED_ORDERS_KEY = 'swad_sangwari_tracked_orders_v1';
const LOCAL_STOCK_OVERRIDES_KEY = 'swad_local_stock_overrides_v1';
const LOCAL_ORDERS_KEY = 'swad_local_orders_v1';
export const STAFF_TOKEN_KEY = 'swad_staff_token';

function readLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function writeLocalOrders(list: Order[]): void {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

function nextLocalOrderNumber(list: Order[]): string {
  let maxSeq = 100;
  for (const ord of list) {
    const match = /^SS-(\d+)$/i.exec(ord.orderNumber || '');
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }
  return `SS-${maxSeq + 1}`;
}

interface HttpError extends Error {
  status?: number;
  isStaticHost?: boolean;
}

function isStaticHostError(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && (err as HttpError).isStaticHost);
}

function apiPath(endpoint: string): string {
  const prefix = getBasePrefix();
  return prefix ? `${prefix}${endpoint}` : endpoint;
}

async function parseJsonBody<T>(res: Response): Promise<{
  ok: boolean;
  data: T | null;
  empty: boolean;
  isJson: boolean;
}> {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  const isJson = ct.includes('application/json');
  const rawText = await res.text();
  if (!rawText || !rawText.trim()) {
    return { ok: false, data: null, empty: true, isJson };
  }
  try {
    return { ok: true, data: JSON.parse(rawText) as T, empty: false, isJson };
  } catch {
    return { ok: false, data: null, empty: false, isJson };
  }
}

async function safeJsonFetch<T>(
  endpoint: string,
  init: RequestInit,
  fallbackError: string
): Promise<{ res: Response; data: T }> {
  const url = apiPath(endpoint);
  const requestInit: RequestInit = {
    ...init,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      ...(init.headers || {}),
    },
  };

  let res: Response;
  try {
    res = await fetch(url, requestInit);
  } catch {
    await new Promise((r) => window.setTimeout(r, 500));
    try {
      res = await fetch(url, requestInit);
    } catch {
      throw new Error(
        'Unable to reach the live server. Please check your internet connection and try again.'
      );
    }
  }

  let parsed = await parseJsonBody<T & { error?: string }>(res);
  const shouldRetry =
    !parsed.ok &&
    (res.status === 502 ||
      res.status === 503 ||
      res.status === 504 ||
      parsed.empty ||
      (res.status !== 404 && res.status !== 405 && !parsed.isJson));

  if (shouldRetry) {
    await new Promise((r) => window.setTimeout(r, 550));
    try {
      res = await fetch(url, requestInit);
      parsed = await parseJsonBody<T & { error?: string }>(res);
    } catch {
      throw new Error(fallbackError);
    }
  }

  if (!parsed.ok || parsed.data === null) {
    if (res.status === 401) {
      const err: HttpError = new Error(
        'Staff session expired. Please unlock again with your PIN.'
      );
      err.status = 401;
      throw err;
    }
    const err: HttpError = new Error(
      parsed.empty || !parsed.isJson
        ? fallbackError
        : 'Server returned an unexpected response. Please try again.'
    );
    err.status = res.status;
    if (res.status === 404 || res.status === 405 || !parsed.isJson) {
      err.isStaticHost = true;
    }
    throw err;
  }

  return { res, data: parsed.data };
}

function readLocalStockOverrides(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(LOCAL_STOCK_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'boolean') clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

function writeLocalStockOverrides(map: Record<string, boolean>): void {
  try {
    localStorage.setItem(LOCAL_STOCK_OVERRIDES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

const SEEDED_TABLES: TableInfo[] = INITIAL_TABLES.map((t) => ({
  ...t,
  updatedAt: new Date().toISOString(),
}));

const DEFAULT_LEADERBOARD: GamesLeaderboardState = {
  catcher: [
    {
      id: 'fallback_cat_1',
      gameId: 'catcher',
      playerName: 'Aarav S.',
      tableLabel: 'Table 4',
      score: 420,
      metricLabel: '420 pts',
      createdAt: '2026-12-09T12:00:00.000Z',
    },
    {
      id: 'fallback_cat_2',
      gameId: 'catcher',
      playerName: 'Priya Verma',
      tableLabel: 'Table 2',
      score: 315,
      metricLabel: '315 pts',
      createdAt: '2026-12-09T12:00:00.000Z',
    },
  ],
  memory_easy: [
    {
      id: 'fallback_mem_e_1',
      gameId: 'memory_easy',
      playerName: 'Ananya D.',
      tableLabel: 'Table 1',
      score: 7,
      metricLabel: '7 moves',
      createdAt: '2026-12-09T12:00:00.000Z',
    },
  ],
  memory_classic: [
    {
      id: 'fallback_mem_c_1',
      gameId: 'memory_classic',
      playerName: 'Meenakshi V.',
      tableLabel: 'Table 3',
      score: 11,
      metricLabel: '11 moves',
      createdAt: '2026-12-09T12:00:00.000Z',
    },
  ],
  tictactoe: [
    {
      id: 'fallback_ttt_1',
      gameId: 'tictactoe',
      playerName: 'Vikram K.',
      tableLabel: 'Table 6',
      score: 4,
      metricLabel: '4 wins',
      createdAt: '2026-12-09T12:00:00.000Z',
    },
  ],
};

const DEFAULT_REVIEWS: GuestReview[] = [
  {
    id: 'rev_seed_1',
    name: 'Ananya Deshmukh',
    locality: 'Sector 27, Nava Raipur',
    rating: 5,
    dish: 'Paneer Butter Masala & Garlic Naan',
    quote:
      'Every family dinner feels unhurried and warm here. The paneer gravy is rich without being heavy, and ordering right from the table QR saved us so much waiting time.',
    createdAt: '2026-12-09T12:00:00.000Z',
  },
  {
    id: 'rev_seed_2',
    name: 'Raghavendra Patel',
    locality: 'Atal Nagar, Raipur',
    rating: 5,
    dish: 'Veg Special Thali & Kesar Rasmalai',
    quote:
      'Cleanest pure-vegetarian kitchen in Nawagaon. Whether our parents want a classic thali or the kids ask for wood-fired pizza and cold coffee, everyone leaves smiling.',
    createdAt: '2026-12-09T12:00:00.000Z',
  },
  {
    id: 'rev_seed_3',
    name: 'Meenakshi & Vivek Verma',
    locality: 'Sector 29, Nava Raipur',
    rating: 5,
    dish: 'Masala Dosa & Paneer Tikka',
    quote:
      'Crispy dosas, smoky tandoori tikka, and saffron rasmalai that tastes homemade. Swad Sangwari has become our Sunday evening ritual.',
    createdAt: '2026-12-09T12:00:00.000Z',
  },
];

const DEFAULT_STATS: RestaurantStats = {
  ordersServed: 12400,
  totalReviews: 1850,
  averageRating: 4.9,
};

export function RestaurantProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [categories, setCategories] = useState<MenuCategory[]>(INITIAL_CATEGORIES);
  const [items, setItems] = useState<MenuItem[]>(() => {
    const overrides = readLocalStockOverrides();
    if (Object.keys(overrides).length === 0) return INITIAL_ITEMS;
    return INITIAL_ITEMS.map((item) =>
      typeof overrides[item.id] === 'boolean'
        ? { ...item, available: overrides[item.id] }
        : item
    );
  });
  const [tables, setTables] = useState<TableInfo[]>(SEEDED_TABLES);
  const [orders, setOrders] = useState<Order[]>(() => readLocalOrders());
  const [leaderboard, setLeaderboard] = useState<GamesLeaderboardState>(DEFAULT_LEADERBOARD);
  const [reviews, setReviews] = useState<GuestReview[]>(DEFAULT_REVIEWS);
  const [stats, setStats] = useState<RestaurantStats>(DEFAULT_STATS);
  const [isCartOpen, setCartOpen] = useState(false);
  const [activeTableId, setActiveTableId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [trackedOrderIds, setTrackedOrderIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(TRACKED_ORDERS_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(TRACKED_ORDERS_KEY, JSON.stringify(trackedOrderIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [trackedOrderIds]);

  // Keep local preview orders in sync across tabs on the same device
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LOCAL_ORDERS_KEY && !connected) {
        setOrders(readLocalOrders());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [connected]);

  const applyFullState = useCallback((state: RestaurantState) => {
    if (Array.isArray(state.categories) && state.categories.length > 0) {
      setCategories(state.categories);
    }
    if (Array.isArray(state.items) && state.items.length > 0) {
      setItems(state.items);
    }
    if (Array.isArray(state.tables) && state.tables.length > 0) {
      setTables(state.tables);
    }
    if (Array.isArray(state.orders)) {
      setOrders(state.orders);
    }
    if (state.leaderboard) {
      setLeaderboard(state.leaderboard);
    }
    if (Array.isArray(state.reviews) && state.reviews.length > 0) {
      setReviews(state.reviews);
    }
    if (state.stats) {
      setStats(state.stats);
    }
    setLoading(false);
  }, []);

  const handleWsMessage = useCallback(
    (msg: WsServerMessage) => {
      switch (msg.type) {
        case 'sync':
          applyFullState(msg.payload);
          break;
        case 'order:created': {
          const { order, table } = msg.payload;
          setOrders((prev) =>
            prev.some((o) => o.id === order.id) ? prev : [order, ...prev]
          );
          if (table) {
            setTables((prev) =>
              prev.map((t) => (t.id === table.id ? table : t))
            );
          }
          break;
        }
        case 'order:updated': {
          const { order, table } = msg.payload;
          setOrders((prev) =>
            prev.map((o) => (o.id === order.id ? order : o))
          );
          if (table) {
            setTables((prev) =>
              prev.map((t) => (t.id === table.id ? table : t))
            );
          }
          break;
        }
        case 'table:updated': {
          const updated = msg.payload;
          setTables((prev) =>
            prev.map((t) => (t.id === updated.id ? updated : t))
          );
          break;
        }
        case 'tables:changed': {
          setTables(msg.payload);
          break;
        }
        case 'item:created': {
          const newItem = msg.payload;
          setItems((prev) =>
            prev.some((i) => i.id === newItem.id) ? prev : [newItem, ...prev]
          );
          break;
        }
        case 'item:updated': {
          const updated = msg.payload;
          setItems((prev) =>
            prev.map((i) => (i.id === updated.id ? updated : i))
          );
          break;
        }
        case 'item:deleted': {
          const { id } = msg.payload;
          setItems((prev) => prev.filter((i) => i.id !== id));
          break;
        }
        case 'items:changed': {
          setItems(msg.payload);
          break;
        }
        case 'games:leaderboard': {
          setLeaderboard(msg.payload);
          break;
        }
        case 'review:created': {
          const { review, stats: nextStats } = msg.payload;
          setReviews((prev) =>
            prev.some((r) => r.id === review.id) ? prev : [review, ...prev]
          );
          setStats(nextStats);
          break;
        }
        case 'review:deleted': {
          const { id, stats: nextStats } = msg.payload;
          setReviews((prev) => prev.filter((r) => r.id !== id));
          setStats(nextStats);
          break;
        }
      }
    },
    [applyFullState]
  );

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    let apiReachable = false;
    let wsEverOpened = false;
    let reconnectAttempt = 0;

    const clearReconnectTimer = () => {
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };

    const fetchStateSnapshot = async () => {
      const r = await fetch(apiPath('/api/state'), {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const ct = r.headers.get('content-type') || '';
      if (!r.ok || !ct.includes('application/json')) {
        throw new Error('Static host or non-JSON response');
      }
      return (await r.json()) as RestaurantState;
    };

    const connectWs = () => {
      if (!active) return;
      if (
        wsRef.current &&
        (wsRef.current.readyState === WebSocket.OPEN ||
          wsRef.current.readyState === WebSocket.CONNECTING)
      ) {
        return;
      }
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        wsEverOpened = true;
        reconnectAttempt = 0;
        if (active) setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as WsServerMessage;
          handleWsMessage(parsed);
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (!active) return;
        setConnected(false);
        // If running on a static host with no backend, stop reconnecting
        if (apiReachable || wsEverOpened) {
          const delayMs = Math.min(15000, 1500 * Math.pow(1.6, reconnectAttempt));
          reconnectAttempt = Math.min(reconnectAttempt + 1, 6);
          clearReconnectTimer();
          reconnectTimerRef.current = window.setTimeout(connectWs, delayMs);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    const syncWhenAwake = () => {
      if (!active || document.visibilityState === 'hidden') return;
      if (!apiReachable && !wsEverOpened) return;
      fetchStateSnapshot()
        .then((data) => {
          if (!active) return;
          applyFullState(data);
          connectWs();
        })
        .catch(() => {
          // Keep retry timer handling reconnect when connectivity returns
        });
    };

    // Initial REST fetch so UI syncs live backend data when server.ts is running
    fetchStateSnapshot()
      .then((data: RestaurantState) => {
        if (!active) return;
        apiReachable = true;
        applyFullState(data);
        connectWs();
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    window.addEventListener('online', syncWhenAwake);
    document.addEventListener('visibilitychange', syncWhenAwake);

    return () => {
      active = false;
      window.removeEventListener('online', syncWhenAwake);
      document.removeEventListener('visibilitychange', syncWhenAwake);
      clearReconnectTimer();
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [applyFullState, handleWsMessage]);

  const activeTable = useMemo(() => {
    if (!activeTableId) return null;
    return (
      tables.find(
        (t) =>
          t.id.toLowerCase() === activeTableId.toLowerCase() ||
          String(t.number) === activeTableId
      ) || null
    );
  }, [tables, activeTableId]);

  const addToCart = useCallback(
    (item: MenuItem, portionIndex = 0, splitBowl = false) => {
      if (!item.available) return;
      const pIdx =
        portionIndex >= 0 && portionIndex < item.prices.length ? portionIndex : 0;
      const applySplit = Boolean(splitBowl) && isSplittableSoup(item);
      const price = item.prices[pIdx] + (applySplit ? SOUP_SPLIT_BOWL_FEE : 0);
      const basePortionLabel =
        item.prices.length > 1
          ? item.portionLabels?.[pIdx] || (pIdx === 0 ? 'Full' : 'Half')
          : undefined;
      const portionLabel = applySplit
        ? basePortionLabel
          ? `${basePortionLabel} · ${SOUP_SPLIT_LABEL}`
          : SOUP_SPLIT_LABEL
        : basePortionLabel;
      const key = applySplit ? `${item.id}::${pIdx}::split` : `${item.id}::${pIdx}`;

      setCart((prev) => {
        const existing = prev.find((e) => e.key === key);
        if (existing) {
          return prev.map((e) =>
            e.key === key ? { ...e, quantity: e.quantity + 1 } : e
          );
        }
        return [
          ...prev,
          {
            key,
            menuItemId: item.id,
            name: item.name,
            price,
            ...(portionLabel ? { portionLabel } : {}),
            ...(applySplit ? { splitBowl: true } : {}),
            quantity: 1,
          },
        ];
      });
    },
    []
  );

  const setCartQty = useCallback(
    (key: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((e) => e.key !== key));
        return;
      }
      setCart((prev) =>
        prev.map((e) => {
          if (e.key !== key) return e;
          if (quantity > e.quantity) {
            const matched = items.find((m) => m.id === e.menuItemId);
            if (matched && !matched.available) return e;
          }
          return { ...e, quantity };
        })
      );
    },
    [items]
  );

  const removeUnavailableFromCart = useCallback(() => {
    setCart((prev) =>
      prev.filter((entry) => {
        const matched = items.find((m) => m.id === entry.menuItemId);
        return !matched || matched.available;
      })
    );
  }, [items]);

  const toggleCartSoupSplit = useCallback(
    (key: string) => {
      setCart((prev) => {
        const source = prev.find((e) => e.key === key);
        if (!source) return prev;
        const menuItem = items.find((m) => m.id === source.menuItemId);
        if (menuItem && !isSplittableSoup(menuItem) && !source.splitBowl) {
          return prev;
        }
        const parts = source.key.split('::');
        const pIdx = Number(parts[1]) || 0;
        const nextSplit = !source.splitBowl;
        const nextKey = nextSplit
          ? `${source.menuItemId}::${pIdx}::split`
          : `${source.menuItemId}::${pIdx}`;
        const basePrice = menuItem
          ? menuItem.prices[pIdx] ?? menuItem.prices[0]
          : Math.max(0, source.price - (source.splitBowl ? SOUP_SPLIT_BOWL_FEE : 0));
        const nextPrice = basePrice + (nextSplit ? SOUP_SPLIT_BOWL_FEE : 0);
        const basePortionLabel =
          menuItem && menuItem.prices.length > 1
            ? menuItem.portionLabels?.[pIdx] || (pIdx === 0 ? 'Full' : 'Half')
            : undefined;
        const nextPortionLabel = nextSplit
          ? basePortionLabel
            ? `${basePortionLabel} · ${SOUP_SPLIT_LABEL}`
            : SOUP_SPLIT_LABEL
          : basePortionLabel;

        const targetExists = prev.find((e) => e.key === nextKey);
        if (targetExists) {
          return prev
            .filter((e) => e.key !== source.key)
            .map((e) =>
              e.key === nextKey
                ? { ...e, quantity: e.quantity + source.quantity }
                : e
            );
        }

        return prev.map((e) => {
          if (e.key !== source.key) return e;
          const updated: CartEntry = {
            key: nextKey,
            menuItemId: source.menuItemId,
            name: source.name,
            price: nextPrice,
            ...(nextPortionLabel ? { portionLabel: nextPortionLabel } : {}),
            ...(nextSplit ? { splitBowl: true } : {}),
            quantity: source.quantity,
          };
          return updated;
        });
      });
    },
    [items]
  );

  const getCartQty = useCallback(
    (menuItemId: string, portionIndex = 0, splitBowl = false) => {
      const key = splitBowl
        ? `${menuItemId}::${portionIndex}::split`
        : `${menuItemId}::${portionIndex}`;
      return cart.find((e) => e.key === key)?.quantity || 0;
    },
    [cart]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, e) => sum + e.quantity, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((sum, e) => sum + e.price * e.quantity, 0),
    [cart]
  );

  const createLocalOrder = useCallback(
    (
      input: PlaceOrderInput,
      requestedItems: DirectOrderItemInput[]
    ): { order: Order; table?: TableInfo } => {
      const orderType: OrderType =
        input.type === 'dine-in' || input.type === 'takeaway'
          ? input.type
          : input.tableId
            ? 'dine-in'
            : 'takeaway';
      const orderSource: OrderSource =
        input.source || (input.tableId ? 'customer_qr' : 'customer_web');

      let matchedTable: TableInfo | undefined;
      if (orderType === 'dine-in') {
        matchedTable = tables.find(
          (t) =>
            t.id.toLowerCase() === (input.tableId || '').toLowerCase() ||
            String(t.number) === String(input.tableId || '')
        );
      }

      if (orderSource !== 'waiter' && orderType === 'takeaway') {
        if (!input.customerName || input.customerName.trim().length < 2) {
          throw new Error('Please enter your name for pickup.');
        }
        const digits = (input.customerPhone || '').replace(/\D/g, '').slice(-10);
        if (!/^[6-9]\d{9}$/.test(digits)) {
          throw new Error(
            'Please enter a valid 10-digit Indian mobile number to confirm.'
          );
        }
      }

      const verifiedItems = requestedItems.map((reqItem) => {
        const menuItem = items.find((m) => m.id === reqItem.menuItemId);
        if (!menuItem) {
          throw new Error('One of the selected dishes is no longer on the menu.');
        }
        if (!menuItem.available) {
          throw new Error(`"${menuItem.name}" is currently out of stock.`);
        }
        const pIdx =
          typeof reqItem.portionIndex === 'number' &&
          reqItem.portionIndex >= 0 &&
          reqItem.portionIndex < menuItem.prices.length
            ? reqItem.portionIndex
            : 0;
        const applySplit = Boolean(reqItem.splitBowl) && isSplittableSoup(menuItem);
        const price = menuItem.prices[pIdx] + (applySplit ? SOUP_SPLIT_BOWL_FEE : 0);
        const baseLabel =
          menuItem.prices.length > 1
            ? menuItem.portionLabels?.[pIdx] || (pIdx === 0 ? 'Full' : 'Half')
            : undefined;
        const portionLabel = applySplit
          ? baseLabel
            ? `${baseLabel} · ${SOUP_SPLIT_LABEL}`
            : SOUP_SPLIT_LABEL
          : baseLabel;
        return {
          menuItemId: menuItem.id,
          name: menuItem.name,
          price,
          ...(portionLabel ? { portionLabel } : {}),
          ...(applySplit ? { splitBowl: true } : {}),
          quantity: Math.max(1, Math.min(99, Math.floor(Number(reqItem.quantity) || 1))),
        };
      });

      const subtotal = verifiedItems.reduce((s, i) => s + i.price * i.quantity, 0);
      const packagingFee = orderType === 'dine-in' ? 0 : 15;
      const now = new Date().toISOString();
      const orderNumber = nextLocalOrderNumber(orders);
      const newOrder: Order = {
        id: `ord_local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        orderNumber,
        type: orderType,
        source: orderSource,
        ...(orderSource === 'waiter' && input.waiterName?.trim()
          ? { waiterName: input.waiterName.trim() }
          : {}),
        ...(matchedTable
          ? { tableId: matchedTable.id, tableLabel: matchedTable.label }
          : {}),
        ...(input.customerName?.trim()
          ? { customerName: input.customerName.trim() }
          : {}),
        ...(input.customerPhone?.trim()
          ? { customerPhone: input.customerPhone.trim() }
          : {}),
        ...(input.pickupTime?.trim()
          ? { pickupTime: input.pickupTime.trim() }
          : {}),
        ...(orderType === 'takeaway' ? { paymentMethod: 'pay_at_counter' as const } : {}),
        ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
        items: verifiedItems,
        subtotal,
        packagingFee,
        total: subtotal + packagingFee,
        status: orderSource === 'waiter' ? 'confirmed' : 'pending',
        createdAt: now,
        updatedAt: now,
      };

      const nextOrders = [newOrder, ...orders];
      setOrders(nextOrders);
      writeLocalOrders(nextOrders);

      let updatedTable: TableInfo | undefined;
      if (matchedTable) {
        updatedTable = {
          ...matchedTable,
          status: 'ordering',
          activeOrderIds: [newOrder.id, ...matchedTable.activeOrderIds],
          updatedAt: now,
        };
        setTables((prev) =>
          prev.map((t) => (t.id === updatedTable!.id ? updatedTable! : t))
        );
      }

      return { order: newOrder, table: updatedTable };
    },
    [items, orders, tables]
  );

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<Order> => {
      if (cart.length === 0) {
        throw new Error('Your cart is empty.');
      }
      const payloadItems = cart.map((entry) => {
        const parts = entry.key.split('::');
        return {
          menuItemId: entry.menuItemId,
          portionIndex: Number(parts[1]) || 0,
          ...(entry.splitBowl || parts[2] === 'split'
            ? { splitBowl: true }
            : {}),
          quantity: entry.quantity,
        };
      });

      try {
        const { res, data } = await safeJsonFetch<{
          order?: Order;
          table?: TableInfo;
          error?: string;
        }>(
          '/api/orders',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...input,
              items: payloadItems,
            }),
          },
          'Could not reach the live ordering server. Please wait a moment and tap Place Order again.'
        );
        if (!res.ok || !data.order) {
          throw new Error(data.error || 'Could not place order.');
        }
        const created = data.order;
        setOrders((prev) =>
          prev.some((o) => o.id === created.id) ? prev : [created, ...prev]
        );
        if (data.table) {
          const tbl = data.table;
          setTables((prev) => prev.map((t) => (t.id === tbl.id ? tbl : t)));
        }
        setTrackedOrderIds((prev) =>
          prev.includes(created.id) ? prev : [created.id, ...prev]
        );
        setCart([]);
        return created;
      } catch (err) {
        if (!isStaticHostError(err)) throw err;
        const { order: created } = createLocalOrder(input, payloadItems);
        setTrackedOrderIds((prev) =>
          prev.includes(created.id) ? prev : [created.id, ...prev]
        );
        setCart([]);
        return created;
      }
    },
    [cart, createLocalOrder]
  );

  const placeDirectOrder = useCallback(
    async (input: PlaceDirectOrderInput): Promise<Order> => {
      if (!input.items || input.items.length === 0) {
        throw new Error('Select at least one dish to send to kitchen.');
      }
      let staffToken = '';
      try {
        staffToken = sessionStorage.getItem(STAFF_TOKEN_KEY) || '';
      } catch {
        staffToken = '';
      }
      try {
        const { res, data } = await safeJsonFetch<{
          order?: Order;
          table?: TableInfo;
          error?: string;
        }>(
          '/api/orders',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(staffToken ? { 'x-staff-token': staffToken } : {}),
            },
            body: JSON.stringify(input),
          },
          'Could not reach the live ordering server. Please wait a moment and try again.'
        );
        if (!res.ok || !data.order) {
          throw new Error(data.error || 'Could not place order.');
        }
        const created = data.order;
        setOrders((prev) =>
          prev.some((o) => o.id === created.id) ? prev : [created, ...prev]
        );
        if (data.table) {
          const tbl = data.table;
          setTables((prev) => prev.map((t) => (t.id === tbl.id ? tbl : t)));
        }
        return created;
      } catch (err) {
        if (!isStaticHostError(err)) throw err;
        return createLocalOrder(input, input.items).order;
      }
    },
    [createLocalOrder]
  );

  const getStaffHeaders = () => {
    let tok = '';
    try {
      tok = sessionStorage.getItem(STAFF_TOKEN_KEY) || '';
    } catch {
      tok = '';
    }
    return {
      'Content-Type': 'application/json',
      ...(tok ? { 'x-staff-token': tok } : {}),
    };
  };

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (orderId.startsWith('ord_local_')) {
        const now = new Date().toISOString();
        setOrders((prev) => {
          const next = prev.map((o) =>
            o.id === orderId ? { ...o, status, updatedAt: now } : o
          );
          writeLocalOrders(next);
          return next;
        });
        return;
      }
      const { res, data } = await safeJsonFetch<{
        order?: Order;
        table?: TableInfo;
        error?: string;
      }>(
        `/api/orders/${encodeURIComponent(orderId)}/status`,
        {
          method: 'PATCH',
          headers: getStaffHeaders(),
          body: JSON.stringify({ status }),
        },
        'Could not reach the server to update order status.'
      );
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Failed to update order status');
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === data.order!.id ? data.order! : o))
      );
      if (data.table) {
        setTables((prev) =>
          prev.map((t) => (t.id === data.table!.id ? data.table! : t))
        );
      }
    },
    []
  );

  const requestTableBill = useCallback(async (tableId: string) => {
    try {
      const { res, data: updated } = await safeJsonFetch<TableInfo & { error?: string }>(
        `/api/tables/${encodeURIComponent(tableId)}/request-bill`,
        { method: 'POST' },
        'Could not reach the server to request the bill.'
      );
      if (!res.ok) {
        throw new Error(updated.error || 'Could not send bill request');
      }
      setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      if (!isStaticHostError(err)) throw err;
      setTables((prev) =>
        prev.map((t) =>
          t.id.toLowerCase() === tableId.toLowerCase()
            ? { ...t, status: 'bill_requested', updatedAt: new Date().toISOString() }
            : t
        )
      );
    }
  }, []);

  const updateTable = useCallback(
    async (
      tableId: string,
      patch: { status?: TableStatus; label?: string; capacity?: number; zone?: string }
    ) => {
      try {
        const { res, data: updated } = await safeJsonFetch<TableInfo & { error?: string }>(
          `/api/tables/${encodeURIComponent(tableId)}`,
          {
            method: 'PATCH',
            headers: getStaffHeaders(),
            body: JSON.stringify(patch),
          },
          'Could not reach the server to update table.'
        );
        if (!res.ok) {
          throw new Error(updated.error || 'Failed to update table');
        }
        setTables((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } catch (err) {
        if (!isStaticHostError(err)) throw err;
        setTables((prev) =>
          prev.map((t) =>
            t.id === tableId
              ? {
                  ...t,
                  ...patch,
                  updatedAt: new Date().toISOString(),
                }
              : t
          )
        );
      }
    },
    []
  );

  const createTable = useCallback(
    async (data: { label?: string; capacity?: number; zone?: string }) => {
      const { res, data: created } = await safeJsonFetch<TableInfo & { error?: string }>(
        '/api/tables',
        {
          method: 'POST',
          headers: getStaffHeaders(),
          body: JSON.stringify(data),
        },
        'Could not reach the server to create table.'
      );
      if (!res.ok) throw new Error(created.error || 'Failed to create table');
      setTables((prev) =>
        prev.some((t) => t.id === created.id) ? prev : [...prev, created]
      );
      return created;
    },
    []
  );

  const deleteTable = useCallback(async (tableId: string) => {
    const res = await fetch(apiPath(`/api/tables/${encodeURIComponent(tableId)}`), {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: getStaffHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete table');
    setTables((prev) => prev.filter((t) => t.id !== tableId));
  }, []);

  const createMenuItem = useCallback(
    async (data: {
      name: string;
      categoryId: string;
      prices: number[];
      description?: string;
      note?: string;
      popular?: boolean;
    }) => {
      const { res, data: json } = await safeJsonFetch<MenuItem & { error?: string }>(
        '/api/menu',
        {
          method: 'POST',
          headers: getStaffHeaders(),
          body: JSON.stringify(data),
        },
        'Could not reach the server to add dish.'
      );
      if (!res.ok) throw new Error(json.error || 'Failed to add dish');
      const created = json as MenuItem;
      setItems((prev) =>
        prev.some((i) => i.id === created.id) ? prev : [created, ...prev]
      );
      return created;
    },
    []
  );

  const getStaffToken = (): string => {
    try {
      return sessionStorage.getItem(STAFF_TOKEN_KEY) || '';
    } catch {
      return '';
    }
  };

  const applyLocalStockPatch = useCallback((id: string, available: boolean) => {
    const overrides = readLocalStockOverrides();
    overrides[id] = available;
    writeLocalStockOverrides(overrides);
    let updatedItem: MenuItem | undefined;
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        updatedItem = { ...i, available };
        return updatedItem;
      })
    );
    return updatedItem;
  }, []);

  const updateMenuItem = useCallback(
    async (id: string, patch: Partial<MenuItem>) => {
      const tok = getStaffToken();
      const headers = getStaffHeaders();
      const isStockOnly =
        Object.keys(patch).length === 1 && typeof patch.available === 'boolean';

      const tryFallbackLocalStock = (status: number, ct: string) => {
        if (
          isStockOnly &&
          typeof patch.available === 'boolean' &&
          (status === 404 || status === 405 || !ct.includes('application/json')) &&
          tok === 'static-preview'
        ) {
          return applyLocalStockPatch(id, patch.available);
        }
        return undefined;
      };

      const makeHttpError = (status: number, message: string) => {
        const err = new Error(message) as Error & { status?: number };
        err.status = status;
        return err;
      };

      let res: Response;
      if (isStockOnly) {
        // Use dedicated POST endpoint first so proxies/firewalls that restrict PATCH never block 1-tap stock toggles
        res = await fetch(apiPath(`/api/menu/${encodeURIComponent(id)}/stock`), {
          method: 'POST',
          credentials: 'same-origin',
          headers: { ...headers, Accept: 'application/json' },
          body: JSON.stringify({ available: patch.available }),
        });
        if (res.status === 404 || res.status === 405) {
          res = await fetch(apiPath(`/api/menu/${encodeURIComponent(id)}`), {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: { ...headers, Accept: 'application/json' },
            body: JSON.stringify(patch),
          });
        }
      } else {
        res = await fetch(apiPath(`/api/menu/${encodeURIComponent(id)}`), {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { ...headers, Accept: 'application/json' },
          body: JSON.stringify(patch),
        });
      }

      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        const localUpdated = tryFallbackLocalStock(res.status, ct);
        if (localUpdated) return localUpdated;
        if (res.status === 401) {
          throw makeHttpError(
            401,
            'Staff session expired. Please unlock again with your PIN.'
          );
        }
        throw makeHttpError(
          res.status,
          'Unable to reach the live server to save stock change. Please refresh and try again.'
        );
      }

      const json = (await res.json().catch(() => ({}))) as Partial<MenuItem> & {
        error?: string;
      };
      if (!res.ok) {
        if (res.status === 401) {
          throw makeHttpError(
            401,
            'Staff session expired. Please unlock again with your PIN.'
          );
        }
        const localUpdated = tryFallbackLocalStock(res.status, ct);
        if (localUpdated) return localUpdated;
        throw makeHttpError(res.status, json.error || 'Failed to update dish');
      }

      const updated = json as MenuItem;
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      return updated;
    },
    [applyLocalStockPatch]
  );

  const bulkUpdateStock = useCallback(
    async (input: { available: boolean; categoryId?: string; ids?: string[] }) => {
      const tok = getStaffToken();
      const res = await fetch(apiPath('/api/menu/bulk-stock'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { ...getStaffHeaders(), Accept: 'application/json' },
        body: JSON.stringify(input),
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        if (tok === 'static-preview') {
          const idSet = Array.isArray(input.ids) ? new Set(input.ids) : null;
          const overrides = readLocalStockOverrides();
          let count = 0;
          setItems((prev) =>
            prev.map((item) => {
              const matches = idSet
                ? idSet.has(item.id)
                : input.categoryId && input.categoryId !== 'all'
                  ? item.categoryId === input.categoryId
                  : true;
              if (matches && item.available !== input.available) {
                overrides[item.id] = input.available;
                count += 1;
                return { ...item, available: input.available };
              }
              return item;
            })
          );
          writeLocalStockOverrides(overrides);
          return count;
        }
        throw new Error(
          'Unable to reach the live server to update stock. Please refresh and try again.'
        );
      }

      const parsedBulk = await parseJsonBody<{
        error?: string;
        updatedCount?: number;
        items?: MenuItem[];
      }>(res);
      const json = parsedBulk.data || {};
      if (!res.ok) {
        if (res.status === 401) {
          const err = new Error(
            'Staff session expired. Please unlock again with your PIN.'
          ) as Error & { status?: number };
          err.status = 401;
          throw err;
        }
        throw new Error(json.error || 'Failed to update stock');
      }
      if (!parsedBulk.ok) {
        throw new Error(
          'Unable to reach the live server to update stock. Please refresh and try again.'
        );
      }
      if (Array.isArray(json.items)) {
        setItems(json.items);
      }
      return json.updatedCount || 0;
    },
    []
  );

  const deleteMenuItem = useCallback(async (id: string) => {
    const res = await fetch(apiPath(`/api/menu/${encodeURIComponent(id)}`), {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: getStaffHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete dish');
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const submitGameScore = useCallback(
    async (input: {
      gameId: GameId;
      playerName: string;
      tableLabel?: string;
      score: number;
    }) => {
      try {
        const res = await fetch(apiPath('/api/games/score'), {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(input),
        });
        const parsed = await parseJsonBody<{
          ok: boolean;
          rank: number | null;
          leaderboard?: GamesLeaderboardState;
        }>(res);
        if (!res.ok || !parsed.ok || !parsed.data) {
          return { ok: false, rank: null, synced: false };
        }
        const json = parsed.data;
        if (json.leaderboard) {
          setLeaderboard(json.leaderboard);
        }
        return {
          ok: Boolean(json.ok),
          rank: json.rank ?? null,
          synced: true,
        };
      } catch {
        return { ok: false, rank: null, synced: false };
      }
    },
    []
  );

  const submitReview = useCallback(
    async (input: {
      name: string;
      locality: string;
      rating: number;
      dish: string;
      quote: string;
    }) => {
      const { res, data: json } = await safeJsonFetch<{
        ok?: boolean;
        review?: GuestReview;
        stats?: RestaurantStats;
        error?: string;
      }>(
        '/api/reviews',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        },
        'Could not reach the server to submit your review. Please try again.'
      );
      if (!res.ok || !json.review) {
        throw new Error(json.error || 'Could not submit review right now.');
      }
      setReviews((prev) =>
        prev.some((r) => r.id === json.review!.id) ? prev : [json.review!, ...prev]
      );
      if (json.stats) setStats(json.stats);
      return json.review;
    },
    []
  );

  const deleteReview = useCallback(async (id: string) => {
    const { res, data: json } = await safeJsonFetch<{
      stats?: RestaurantStats;
      error?: string;
    }>(
      `/api/reviews/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: getStaffHeaders(),
      },
      'Could not reach the server to delete review.'
    );
    if (!res.ok) throw new Error(json.error || 'Failed to delete review');
    setReviews((prev) => prev.filter((r) => r.id !== id));
    if (json.stats) setStats(json.stats);
  }, []);

  const resetLeaderboard = useCallback(async () => {
    const { res, data: json } = await safeJsonFetch<{
      leaderboard?: GamesLeaderboardState;
      error?: string;
    }>(
      '/api/games/leaderboard',
      {
        method: 'DELETE',
        headers: getStaffHeaders(),
      },
      'Could not reach the server to reset leaderboard.'
    );
    if (!res.ok) throw new Error(json.error || 'Failed to reset leaderboard');
    if (json.leaderboard) setLeaderboard(json.leaderboard);
  }, []);

  const trackOnlineOrder = useCallback(
    async (orderNumber: string, phone: string): Promise<Order> => {
      const cleanOrd = orderNumber.trim().toUpperCase();
      const cleanPhone = phone.replace(/\D/g, '');
      const res = await fetch(
        apiPath(
          `/api/orders/track?orderNumber=${encodeURIComponent(cleanOrd)}&phone=${encodeURIComponent(cleanPhone)}`
        ),
        { credentials: 'same-origin', headers: { Accept: 'application/json' } }
      );
      const parsed = await parseJsonBody<{ order?: Order; error?: string }>(res);
      if (!parsed.ok || !parsed.data) {
        const local = orders.find((o) => o.orderNumber.toUpperCase() === cleanOrd);
        if (local) return local;
        throw new Error('Order tracking requires the live restaurant server.');
      }
      if (!res.ok || !parsed.data.order) {
        throw new Error(parsed.data.error || 'Order not found.');
      }
      return parsed.data.order;
    },
    [orders]
  );

  const value: RestaurantContextValue = {
    loading,
    connected,
    categories,
    items,
    tables,
    orders,
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    setCartOpen,
    activeTableId,
    setActiveTableId,
    activeTable,
    trackedOrderIds,
    addToCart,
    setCartQty,
    toggleCartSoupSplit,
    removeUnavailableFromCart,
    getCartQty,
    clearCart,
    placeOrder,
    placeDirectOrder,
    updateOrderStatus,
    requestTableBill,
    updateTable,
    createTable,
    deleteTable,
    createMenuItem,
    updateMenuItem,
    bulkUpdateStock,
    deleteMenuItem,
    leaderboard,
    reviews,
    stats,
    submitGameScore,
    submitReview,
    deleteReview,
    resetLeaderboard,
    trackOnlineOrder,
  };

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const ctx = useContext(RestaurantContext);
  if (!ctx) {
    throw new Error('useRestaurant must be used inside RestaurantProvider');
  }
  return ctx;
}
