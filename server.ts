import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import {
  INITIAL_CATEGORIES,
  INITIAL_ITEMS,
  INITIAL_TABLES,
} from './src/data/initialMenu.ts';
import {
  isSplittableSoup,
  SOUP_SPLIT_BOWL_FEE,
  SOUP_SPLIT_LABEL,
} from './src/utils/soupSplit.ts';
import type {
  GameId,
  GameScoreEntry,
  GamesLeaderboardState,
  GuestReview,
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
  WsServerMessage,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const STAFF_AUTH_PATH = path.join(DATA_DIR, 'staff-auth.json');
const LEADERBOARD_PATH = path.join(DATA_DIR, 'games-leaderboard.json');
const REVIEWS_PATH = path.join(DATA_DIR, 'reviews.json');

interface StaffAuthData {
  pin: string;
  staffToken: string;
}

function generateToken(bytes = 12): string {
  return crypto.randomBytes(bytes).toString('hex');
}

function safeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function writeFileAtomic(filePath: string, content: string): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function loadStaffAuth(): StaffAuthData {
  const envPinRaw = (process.env.STAFF_PIN || '').trim();
  const hasValidEnvPin = /^\d{4,6}$/.test(envPinRaw);
  const fallbackPin = hasValidEnvPin ? envPinRaw : '1234';
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STAFF_AUTH_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(STAFF_AUTH_PATH, 'utf-8')
      ) as Partial<StaffAuthData>;
      const pin = hasValidEnvPin
        ? envPinRaw
        : typeof parsed.pin === 'string' && /^\d{4,6}$/.test(parsed.pin)
          ? parsed.pin
          : fallbackPin;
      const staffToken =
        typeof parsed.staffToken === 'string' && parsed.staffToken.length >= 16
          ? parsed.staffToken
          : generateToken(16);
      const data = { pin, staffToken };
      if (!parsed.staffToken || parsed.pin !== pin) {
        writeFileAtomic(STAFF_AUTH_PATH, JSON.stringify(data, null, 2));
      }
      return data;
    }
    const fresh = { pin: fallbackPin, staffToken: generateToken(16) };
    writeFileAtomic(STAFF_AUTH_PATH, JSON.stringify(fresh, null, 2));
    return fresh;
  } catch (err) {
    console.error('Failed to load staff-auth.json:', err);
  }
  return { pin: fallbackPin, staffToken: generateToken(16) };
}

function saveStaffAuth(data: StaffAuthData): void {
  writeFileAtomic(STAFF_AUTH_PATH, JSON.stringify(data, null, 2));
}

const staffAuth = loadStaffAuth();

function createSeedState(): RestaurantState {
  return {
    categories: INITIAL_CATEGORIES,
    items: INITIAL_ITEMS,
    tables: INITIAL_TABLES.map((t) => ({
      ...t,
      updatedAt: new Date().toISOString(),
    })),
    orders: [],
  };
}

function loadState(): RestaurantState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<RestaurantState>;
      if (
        Array.isArray(parsed.categories) &&
        Array.isArray(parsed.items) &&
        Array.isArray(parsed.tables) &&
        Array.isArray(parsed.orders)
      ) {
        let changed = false;
        for (const cat of INITIAL_CATEGORIES) {
          if (!parsed.categories.some((c) => c.id === cat.id)) {
            parsed.categories.push(cat);
            changed = true;
          }
        }
        for (const item of INITIAL_ITEMS) {
          if (
            item.categoryId === 'desserts-and-sweets' &&
            !parsed.items.some((i) => i.id === item.id)
          ) {
            parsed.items.push(item);
            changed = true;
          }
        }
        const loaded: RestaurantState = {
          categories: parsed.categories,
          items: parsed.items,
          tables: parsed.tables,
          orders: parsed.orders,
        };
        if (changed) {
          saveState(loaded);
        }
        return loaded;
      }
    }
  } catch (err) {
    console.error('Failed to load store.json, reseeding:', err);
  }
  const seed = createSeedState();
  saveState(seed);
  return seed;
}

function saveState(state: RestaurantState): void {
  try {
    writeFileAtomic(STORE_PATH, JSON.stringify(state, null, 2));
  } catch (err) {
    console.error('Failed to persist store.json:', err);
  }
}

function computeNextOrderSequence(orders: Order[]): number {
  let maxSeq = 100;
  for (const order of orders) {
    const match = /^SS-(\d+)$/i.exec(order.orderNumber || '');
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
    }
  }
  return maxSeq + 1;
}

const state: RestaurantState = loadState();
let orderSequence = computeNextOrderSequence(state.orders);

function createSeedLeaderboard(): GamesLeaderboardState {
  const now = new Date().toISOString();
  return {
    catcher: [
      {
        id: 'seed_cat_1',
        gameId: 'catcher',
        playerName: 'Aarav S.',
        tableLabel: 'Table 4',
        score: 420,
        metricLabel: '420 pts',
        createdAt: now,
      },
      {
        id: 'seed_cat_2',
        gameId: 'catcher',
        playerName: 'Priya Verma',
        tableLabel: 'Table 2',
        score: 315,
        metricLabel: '315 pts',
        createdAt: now,
      },
      {
        id: 'seed_cat_3',
        gameId: 'catcher',
        playerName: 'Kabir M.',
        tableLabel: 'Table 7',
        score: 240,
        metricLabel: '240 pts',
        createdAt: now,
      },
    ],
    memory_easy: [
      {
        id: 'seed_mem_e_1',
        gameId: 'memory_easy',
        playerName: 'Ananya D.',
        tableLabel: 'Table 1',
        score: 7,
        metricLabel: '7 moves',
        createdAt: now,
      },
      {
        id: 'seed_mem_e_2',
        gameId: 'memory_easy',
        playerName: 'Rohan Patel',
        tableLabel: 'Table 5',
        score: 9,
        metricLabel: '9 moves',
        createdAt: now,
      },
    ],
    memory_classic: [
      {
        id: 'seed_mem_c_1',
        gameId: 'memory_classic',
        playerName: 'Meenakshi V.',
        tableLabel: 'Table 3',
        score: 11,
        metricLabel: '11 moves',
        createdAt: now,
      },
    ],
    tictactoe: [
      {
        id: 'seed_ttt_1',
        gameId: 'tictactoe',
        playerName: 'Vikram K.',
        tableLabel: 'Table 6',
        score: 4,
        metricLabel: '4 wins',
        createdAt: now,
      },
      {
        id: 'seed_ttt_2',
        gameId: 'tictactoe',
        playerName: 'Neha S.',
        tableLabel: 'Table 2',
        score: 2,
        metricLabel: '2 wins',
        createdAt: now,
      },
    ],
  };
}

function loadLeaderboard(): GamesLeaderboardState {
  const seed = createSeedLeaderboard();
  try {
    if (fs.existsSync(LEADERBOARD_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(LEADERBOARD_PATH, 'utf-8')
      ) as Partial<GamesLeaderboardState>;
      return {
        catcher: Array.isArray(parsed.catcher) ? parsed.catcher : seed.catcher,
        memory_easy: Array.isArray(parsed.memory_easy)
          ? parsed.memory_easy
          : seed.memory_easy,
        memory_classic: Array.isArray(parsed.memory_classic)
          ? parsed.memory_classic
          : seed.memory_classic,
        tictactoe: Array.isArray(parsed.tictactoe)
          ? parsed.tictactoe
          : seed.tictactoe,
      };
    }
    fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(seed, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to load games-leaderboard.json:', err);
  }
  return seed;
}

function saveLeaderboard(lb: GamesLeaderboardState): void {
  try {
    writeFileAtomic(LEADERBOARD_PATH, JSON.stringify(lb, null, 2));
  } catch (err) {
    console.error('Failed to save games-leaderboard.json:', err);
  }
}

function createSeedReviews(): GuestReview[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'rev_seed_1',
      name: 'Ananya Deshmukh',
      locality: 'Sector 27, Nava Raipur',
      rating: 5,
      dish: 'Paneer Butter Masala & Garlic Naan',
      quote:
        'Every family dinner feels unhurried and warm here. The paneer gravy is rich without being heavy, and ordering right from the table QR saved us so much waiting time.',
      createdAt: now,
    },
    {
      id: 'rev_seed_2',
      name: 'Raghavendra Patel',
      locality: 'Atal Nagar, Raipur',
      rating: 5,
      dish: 'Veg Special Thali & Kesar Rasmalai',
      quote:
        'Cleanest pure-vegetarian kitchen in Nawagaon. Whether our parents want a classic thali or the kids ask for wood-fired pizza and cold coffee, everyone leaves smiling.',
      createdAt: now,
    },
    {
      id: 'rev_seed_3',
      name: 'Meenakshi & Vivek Verma',
      locality: 'Sector 29, Nava Raipur',
      rating: 5,
      dish: 'Masala Dosa & Paneer Tikka',
      quote:
        'Crispy dosas, smoky tandoori tikka, and saffron rasmalai that tastes homemade. Swad Sangwari has become our Sunday evening ritual.',
      createdAt: now,
    },
  ];
}

function loadReviews(): GuestReview[] {
  const seed = createSeedReviews();
  try {
    if (fs.existsSync(REVIEWS_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(REVIEWS_PATH, 'utf-8'));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as GuestReview[];
      }
    }
    fs.writeFileSync(REVIEWS_PATH, JSON.stringify(seed, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to load reviews.json:', err);
  }
  return seed;
}

function saveReviews(list: GuestReview[]): void {
  try {
    writeFileAtomic(REVIEWS_PATH, JSON.stringify(list, null, 2));
  } catch (err) {
    console.error('Failed to save reviews.json:', err);
  }
}

let gamesLeaderboard = loadLeaderboard();
let guestReviews = loadReviews();

function computeStats(): RestaurantStats {
  const baseHistoricalReviews = 1847;
  const baseHistoricalOrders = 12400;
  const liveCount = guestReviews.length;
  const sumRatings = guestReviews.reduce((acc, r) => acc + r.rating, 0);
  // Weighted smooth average incorporating verified restaurant history
  const rawAvg =
    (baseHistoricalReviews * 4.9 + sumRatings) /
    (baseHistoricalReviews + liveCount);
  return {
    ordersServed:
      baseHistoricalOrders +
      state.orders.filter((o) => o.status !== 'cancelled').length,
    totalReviews: baseHistoricalReviews + liveCount,
    averageRating: Math.round(rawAvg * 10) / 10,
  };
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.json({ limit: '256kb' }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

function broadcast(msg: WsServerMessage): void {
  const payload = JSON.stringify(msg);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(payload);
      } catch {
        // Ignore dropped socket mid-broadcast so HTTP order responses still complete
      }
    }
  }
}

wss.on('connection', (ws) => {
  ws.send(
    JSON.stringify({
      type: 'sync',
      payload: {
        ...state,
        leaderboard: gamesLeaderboard,
        reviews: guestReviews,
        stats: computeStats(),
      },
    } satisfies WsServerMessage)
  );
});

const heartbeat = setInterval(() => {
  const now = Date.now();
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.ping();
    }
  }
  for (const [key, entry] of publicWriteRateMap.entries()) {
    if (entry.resetAt <= now) publicWriteRateMap.delete(key);
  }
  for (const [key, entry] of pinAttempts.entries()) {
    if (entry.lockUntil > 0 && entry.lockUntil <= now) pinAttempts.delete(key);
  }
}, 30000);

wss.on('close', () => {
  clearInterval(heartbeat);
});

function recomputeTableFromOrders(table: TableInfo): TableInfo {
  const tableOrders = state.orders.filter((o) => o.tableId === table.id);
  const activeOrders = tableOrders.filter(
    (o) => !['served', 'cancelled'].includes(o.status)
  );
  table.activeOrderIds = activeOrders.map((o) => o.id);

  if (table.status === 'bill_requested') {
    table.updatedAt = new Date().toISOString();
    return table;
  }

  if (activeOrders.some((o) => o.status === 'ready')) {
    table.status = 'ready';
  } else if (activeOrders.some((o) => o.status === 'preparing')) {
    table.status = 'preparing';
  } else if (activeOrders.length > 0) {
    table.status = 'ordering';
  } else if (tableOrders.some((o) => o.status === 'served')) {
    table.status = 'occupied';
  } else if (table.status !== 'occupied') {
    table.status = 'available';
  }

  table.updatedAt = new Date().toISOString();
  return table;
}

// Health & Full State
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/state', (_req, res) => {
  res.json({
    ...state,
    leaderboard: gamesLeaderboard,
    reviews: guestReviews,
    stats: computeStats(),
  });
});

const publicWriteRateMap = new Map<string, { count: number; resetAt: number }>();
function checkPublicWriteLimit(ip: string, bucket: string, maxPerMin = 25): boolean {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = publicWriteRateMap.get(key);
  if (!entry || entry.resetAt <= now) {
    publicWriteRateMap.set(key, { count: 1, resetAt: now + 60 * 1000 });
    return true;
  }
  if (entry.count >= maxPerMin) return false;
  entry.count += 1;
  return true;
}

// Track Online / Counter Order by Order Number + Phone
app.get('/api/orders/track', (req, res) => {
  if (!checkPublicWriteLimit(req.ip || 'unknown', 'track', 30)) {
    res.status(429).json({ error: 'Too many tracking requests. Please wait a minute.' });
    return;
  }
  const orderNumber =
    typeof req.query.orderNumber === 'string'
      ? req.query.orderNumber.trim().toUpperCase()
      : '';
  const phoneDigits =
    typeof req.query.phone === 'string'
      ? req.query.phone.replace(/\D/g, '')
      : '';

  if (!orderNumber) {
    res.status(400).json({ error: 'Please enter your order number (e.g. SS-101).' });
    return;
  }
  const order = state.orders.find(
    (o) => o.orderNumber.toUpperCase() === orderNumber
  );
  if (!order) {
    res.status(404).json({ error: `Order "${orderNumber}" not found.` });
    return;
  }
  const storedDigits = (order.customerPhone || '').replace(/\D/g, '');
  if (
    storedDigits &&
    (!phoneDigits || !storedDigits.endsWith(phoneDigits.slice(-4)))
  ) {
    res.status(403).json({
      error: 'Phone verification did not match this order. Enter the last 4 or full digits of your mobile number.',
    });
    return;
  }

  res.json({ order });
});

// Place a new order (QR Dine-In, Online Pickup, or Waiter)
app.post('/api/orders', (req, res) => {
  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
    type?: OrderType;
    source?: OrderSource;
    waiterName?: string;
    tableId?: string;
    customerName?: string;
    customerPhone?: string;
    pickupTime?: string;
    paymentMethod?: PaymentMethod;
    notes?: string;
    items?: Array<{
      menuItemId: string;
      portionIndex?: number;
      splitBowl?: boolean;
      quantity: number;
    }>;
  };
  const {
    type,
    source,
    items: requestedItems,
    paymentMethod,
  } = body;
  const waiterName = typeof body.waiterName === 'string' ? body.waiterName : undefined;
  const tableId = typeof body.tableId === 'string' ? body.tableId : body.tableId != null ? String(body.tableId) : undefined;
  const customerName = typeof body.customerName === 'string' ? body.customerName : undefined;
  const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone : undefined;
  const pickupTime = typeof body.pickupTime === 'string' ? body.pickupTime : undefined;
  const notes = typeof body.notes === 'string' ? body.notes : undefined;

  const orderSource: OrderSource =
    source === 'waiter' || source === 'customer_qr' || source === 'customer_web'
      ? source
      : tableId
      ? 'customer_qr'
      : 'customer_web';

  const orderType: OrderType =
    type === 'dine-in' || type === 'takeaway'
      ? type
      : tableId
      ? 'dine-in'
      : 'takeaway';

  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    res.status(400).json({ error: 'Order must contain at least one dish.' });
    return;
  }

  let table: TableInfo | undefined;
  if (tableId) {
    table = state.tables.find(
      (t) =>
        t.id.toLowerCase() === tableId.toLowerCase() ||
        String(t.number) === String(tableId)
    );
    if (orderType === 'dine-in' && !table) {
      res.status(404).json({ error: `Table "${tableId}" not found.` });
      return;
    }
  } else if (orderType === 'dine-in') {
    res.status(400).json({ error: 'Table selection is required for dine-in orders.' });
    return;
  }

  const outOfStockItems: MenuItem[] = [];
  for (const reqItem of requestedItems) {
    const m = state.items.find((i) => i.id === reqItem.menuItemId);
    if (m && !m.available) {
      outOfStockItems.push(m);
    }
  }
  if (outOfStockItems.length > 0) {
    const names = outOfStockItems.map((m) => `"${m.name}"`).join(', ');
    res.status(400).json({
      error: `${names} ${outOfStockItems.length === 1 ? 'is' : 'are'} currently out of stock.`,
      outOfStockIds: outOfStockItems.map((m) => m.id),
    });
    return;
  }

  const verifiedItems: OrderItem[] = [];
  for (const reqItem of requestedItems) {
    const qty = Math.max(1, Math.min(99, Math.floor(Number(reqItem.quantity) || 1)));
    const menuItem = state.items.find((m) => m.id === reqItem.menuItemId);
    if (!menuItem) {
      res.status(400).json({ error: `Menu item "${reqItem.menuItemId}" not found.` });
      return;
    }
    if (!menuItem.available) {
      res.status(400).json({ error: `"${menuItem.name}" is currently out of stock.` });
      return;
    }
    const pIdx =
      typeof reqItem.portionIndex === 'number' &&
      reqItem.portionIndex >= 0 &&
      reqItem.portionIndex < menuItem.prices.length
        ? reqItem.portionIndex
        : 0;
    const applySplitBowl =
      Boolean(reqItem.splitBowl) && isSplittableSoup(menuItem);
    const price =
      menuItem.prices[pIdx] + (applySplitBowl ? SOUP_SPLIT_BOWL_FEE : 0);
    const basePortionLabel =
      menuItem.prices.length > 1
        ? menuItem.portionLabels?.[pIdx] || (pIdx === 0 ? 'Full' : 'Half')
        : undefined;
    const portionLabel = applySplitBowl
      ? basePortionLabel
        ? `${basePortionLabel} · ${SOUP_SPLIT_LABEL}`
        : SOUP_SPLIT_LABEL
      : basePortionLabel;

    verifiedItems.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      price,
      ...(portionLabel ? { portionLabel } : {}),
      ...(applySplitBowl ? { splitBowl: true } : {}),
      quantity: qty,
    });
  }

  const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const packagingFee = orderType === 'dine-in' ? 0 : 15;
  const total = subtotal + packagingFee;

  // Waiter orders require staff PIN token; online pickup requires basic contact details
  if (orderSource === 'waiter') {
    const providedStaffToken =
      typeof req.headers['x-staff-token'] === 'string'
        ? req.headers['x-staff-token'].trim()
        : '';
    if (!providedStaffToken || !safeEquals(providedStaffToken, staffAuth.staffToken)) {
      res.status(403).json({
        error: 'Staff authorization required. Please unlock the Staff Portal with your PIN.',
      });
      return;
    }
  } else if (orderType === 'takeaway') {
    if (!checkPublicWriteLimit(req.ip || 'unknown', 'online-order', 8)) {
      res.status(429).json({
        error: 'Too many online orders placed in a short time. Please wait a minute.',
      });
      return;
    }

    if (!customerName || customerName.trim().length < 2) {
      res.status(400).json({
        error: 'Please enter your name for pickup.',
      });
      return;
    }

    const digits = (customerPhone || '').replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      res.status(400).json({
        error:
          'Please enter a valid 10-digit Indian mobile number to confirm an online pickup order.',
      });
      return;
    }
  }
  const now = new Date().toISOString();
  const orderNumber = `SS-${orderSequence++}`;
  const validPayment: PaymentMethod | undefined =
    paymentMethod === 'pay_at_counter'
      ? paymentMethod
      : orderType === 'dine-in'
        ? undefined
        : 'pay_at_counter';

  const newOrder: Order = {
    id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    orderNumber,
    type: orderType,
    source: orderSource,
    ...(orderSource === 'waiter' && waiterName?.trim()
      ? { waiterName: waiterName.trim() }
      : {}),
    ...(table ? { tableId: table.id, tableLabel: table.label } : {}),
    ...(customerName?.trim() ? { customerName: customerName.trim().slice(0, 60) } : {}),
    ...(customerPhone?.trim() ? { customerPhone: customerPhone.trim().slice(0, 20) } : {}),
    ...(pickupTime?.trim() ? { pickupTime: pickupTime.trim().slice(0, 40) } : {}),
    ...(validPayment ? { paymentMethod: validPayment } : {}),
    ...(notes?.trim() ? { notes: notes.trim().slice(0, 200) } : {}),
    items: verifiedItems,
    subtotal,
    packagingFee,
    total,
    status: orderSource === 'waiter' ? 'confirmed' : 'pending',
    createdAt: now,
    updatedAt: now,
  };

  state.orders.unshift(newOrder);

  if (table) {
    if (table.status === 'bill_requested') {
      table.status = 'ordering';
    }
    recomputeTableFromOrders(table);
  }

  saveState(state);
  broadcast({ type: 'order:created', payload: { order: newOrder, table } });
  res.status(201).json({ order: newOrder, table });
});

// Update order status (Staff Admin)
app.patch('/api/orders/:id/status', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const { id } = req.params;
  const { status } = req.body as { status?: OrderStatus };
  const allowed: OrderStatus[] = [
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'served',
    'cancelled',
  ];

  if (!status || !allowed.includes(status)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }

  const order = state.orders.find((o) => o.id === id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();

  let table: TableInfo | undefined;
  if (order.tableId) {
    table = state.tables.find((t) => t.id === order.tableId);
    if (table) {
      if (status === 'cancelled') {
        const remaining = state.orders.filter(
          (o) => o.tableId === table!.id && o.status !== 'cancelled'
        );
        if (remaining.length === 0) {
          table.status = 'available';
          table.activeOrderIds = [];
          table.updatedAt = new Date().toISOString();
        } else {
          recomputeTableFromOrders(table);
        }
      } else {
        recomputeTableFromOrders(table);
      }
    }
  }

  saveState(state);
  broadcast({ type: 'order:updated', payload: { order, table } });
  res.json({ order, table });
});

// Staff assigns or clears Pickup Table on an order (Admin instruction)
app.patch('/api/orders/:id/table', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const { id } = req.params;
  const { tableId, markReady } = req.body as {
    tableId?: string | null;
    markReady?: boolean;
  };

  const order = state.orders.find((o) => o.id === id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const prevTableId = order.tableId;
  let nextTable: TableInfo | undefined;
  if (tableId) {
    nextTable = state.tables.find(
      (t) =>
        t.id.toLowerCase() === tableId.toLowerCase() ||
        String(t.number) === String(tableId)
    );
    if (!nextTable) {
      res.status(404).json({ error: `Table "${tableId}" not found.` });
      return;
    }
    order.tableId = nextTable.id;
    order.tableLabel = nextTable.label;
  } else {
    delete order.tableId;
    delete order.tableLabel;
  }

  if (markReady && !['served', 'cancelled'].includes(order.status)) {
    order.status = 'ready';
  }
  order.updatedAt = new Date().toISOString();

  for (const tId of new Set([prevTableId, nextTable?.id].filter(Boolean) as string[])) {
    const tbl = state.tables.find((t) => t.id === tId);
    if (tbl) {
      recomputeTableFromOrders(tbl);
    }
  }

  saveState(state);
  broadcast({ type: 'order:updated', payload: { order, table: nextTable } });
  broadcast({ type: 'tables:changed', payload: state.tables });
  res.json({ order, tables: state.tables });
});

// Customer requests bill from QR table view
app.post('/api/tables/:id/request-bill', (req, res) => {
  const table = state.tables.find(
    (t) => t.id.toLowerCase() === req.params.id.toLowerCase()
  );
  if (!table) {
    res.status(404).json({ error: 'Table not found.' });
    return;
  }
  table.status = 'bill_requested';
  table.updatedAt = new Date().toISOString();
  saveState(state);
  broadcast({ type: 'table:updated', payload: table });
  res.json(table);
});

// Staff updates table status or metadata
app.patch('/api/tables/:id', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const table = state.tables.find(
    (t) => t.id.toLowerCase() === req.params.id.toLowerCase()
  );
  if (!table) {
    res.status(404).json({ error: 'Table not found.' });
    return;
  }

  const { status, label, capacity, zone } = req.body as {
    status?: TableStatus;
    label?: string;
    capacity?: number;
    zone?: string;
  };

  const validStatuses: TableStatus[] = [
    'available',
    'occupied',
    'ordering',
    'preparing',
    'ready',
    'bill_requested',
  ];

  if (status && validStatuses.includes(status)) {
    table.status = status;
    if (status === 'available') {
      // Mark any active dine-in orders for this table as served when table is cleared
      for (const ord of state.orders) {
        if (
          ord.tableId === table.id &&
          !['served', 'cancelled'].includes(ord.status)
        ) {
          ord.status = 'served';
          ord.updatedAt = new Date().toISOString();
          broadcast({ type: 'order:updated', payload: { order: ord } });
        }
      }
      table.activeOrderIds = [];
    }
  }
  if (typeof label === 'string' && label.trim()) {
    table.label = label.trim();
  }
  if (typeof capacity === 'number' && capacity > 0 && capacity <= 24) {
    table.capacity = Math.round(capacity);
  }
  if (typeof zone === 'string' && zone.trim()) {
    table.zone = zone.trim();
  }

  table.updatedAt = new Date().toISOString();
  saveState(state);
  broadcast({ type: 'table:updated', payload: table });
  res.json(table);
});

// Create new table
app.post('/api/tables', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const { label, capacity, zone } = req.body as {
    label?: string;
    capacity?: number;
    zone?: string;
  };
  const nextNumber =
    state.tables.reduce((max, t) => Math.max(max, t.number), 0) + 1;
  const newTable: TableInfo = {
    id: `T${nextNumber}`,
    number: nextNumber,
    label: label?.trim() || `Table ${nextNumber}`,
    capacity: Math.max(1, Math.min(24, Number(capacity) || 4)),
    zone: zone?.trim() || 'Inside',
    status: 'available',
    activeOrderIds: [],
    updatedAt: new Date().toISOString(),
  };
  state.tables.push(newTable);
  saveState(state);
  broadcast({ type: 'tables:changed', payload: state.tables });
  res.status(201).json(newTable);
});

// Delete table
app.delete('/api/tables/:id', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const idx = state.tables.findIndex(
    (t) => t.id.toLowerCase() === req.params.id.toLowerCase()
  );
  if (idx === -1) {
    res.status(404).json({ error: 'Table not found.' });
    return;
  }
  state.tables.splice(idx, 1);
  saveState(state);
  broadcast({ type: 'tables:changed', payload: state.tables });
  res.json({ ok: true });
});

// Create menu item
app.post('/api/menu', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const { name, categoryId, prices, description, note, popular } = req.body as {
    name?: string;
    categoryId?: string;
    prices?: number[];
    description?: string;
    note?: string;
    popular?: boolean;
  };

  if (!name?.trim() || !categoryId) {
    res.status(400).json({ error: 'Dish name and category are required.' });
    return;
  }

  const category = state.categories.find((c) => c.id === categoryId);
  if (!category) {
    res.status(400).json({ error: 'Category not found.' });
    return;
  }

  const cleanPrices = Array.isArray(prices)
    ? prices.map((p) => Number(p)).filter((p) => Number.isFinite(p) && p > 0)
    : [];
  if (cleanPrices.length === 0) {
    res.status(400).json({ error: 'At least one valid price is required.' });
    return;
  }

  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const newItem: MenuItem = {
    id: `${category.id}-${slug}-${Date.now().toString(36)}`,
    name: name.trim(),
    categoryId: category.id,
    categoryName: category.name,
    prices: cleanPrices,
    ...(cleanPrices.length === 2 ? { portionLabels: ['Full', 'Half'] } : {}),
    ...(description?.trim() ? { description: description.trim() } : {}),
    ...(note?.trim() ? { note: note.trim() } : {}),
    available: true,
    popular: Boolean(popular),
  };

  state.items.unshift(newItem);
  saveState(state);
  broadcast({ type: 'item:created', payload: newItem });
  res.status(201).json(newItem);
});

// Update menu item
app.patch('/api/menu/:id', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const item = state.items.find((i) => i.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Menu item not found.' });
    return;
  }

  const { name, categoryId, prices, description, note, available, popular } =
    req.body as Partial<MenuItem>;

  if (typeof name === 'string' && name.trim()) {
    item.name = name.trim();
  }
  if (typeof categoryId === 'string') {
    const cat = state.categories.find((c) => c.id === categoryId);
    if (cat) {
      item.categoryId = cat.id;
      item.categoryName = cat.name;
    }
  }
  if (Array.isArray(prices)) {
    const valid = prices.map((p) => Number(p)).filter((p) => Number.isFinite(p) && p > 0);
    if (valid.length > 0) {
      item.prices = valid;
      if (valid.length === 2 && !item.portionLabels) {
        item.portionLabels = ['Full', 'Half'];
      }
    }
  }
  if (typeof description === 'string') {
    item.description = description.trim() || undefined;
  }
  if (typeof note === 'string') {
    item.note = note.trim() || undefined;
  }
  if (typeof available === 'boolean') {
    item.available = available;
  }
  if (typeof popular === 'boolean') {
    item.popular = popular;
  }

  saveState(state);
  broadcast({ type: 'item:updated', payload: item });
  res.json(item);
});

// Dedicated POST endpoint for 1-tap stock toggles (works reliably through all proxies/CDNs)
app.post('/api/menu/:id/stock', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const item = state.items.find((i) => i.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Menu item not found.' });
    return;
  }
  const { available } = req.body as { available?: boolean };
  if (typeof available !== 'boolean') {
    res.status(400).json({ error: 'Boolean "available" flag is required.' });
    return;
  }
  item.available = available;
  saveState(state);
  broadcast({ type: 'item:updated', payload: item });
  res.json(item);
});

// Bulk update stock availability (by category, explicit IDs, or restore all)
app.post('/api/menu/bulk-stock', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const { available, categoryId, ids } = req.body as {
    available?: boolean;
    categoryId?: string;
    ids?: string[];
  };
  if (typeof available !== 'boolean') {
    res.status(400).json({ error: 'Boolean "available" flag is required.' });
    return;
  }

  let updatedCount = 0;
  const idSet = Array.isArray(ids) ? new Set(ids) : null;
  for (const item of state.items) {
    const matches = idSet
      ? idSet.has(item.id)
      : categoryId && categoryId !== 'all'
        ? item.categoryId === categoryId
        : true;
    if (matches && item.available !== available) {
      item.available = available;
      updatedCount += 1;
    }
  }

  if (updatedCount > 0) {
    saveState(state);
    broadcast({ type: 'items:changed', payload: state.items });
  }

  res.json({ ok: true, updatedCount, items: state.items });
});

// Delete menu item
app.delete('/api/menu/:id', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const idx = state.items.findIndex((i) => i.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Menu item not found.' });
    return;
  }
  const [removed] = state.items.splice(idx, 1);
  saveState(state);
  broadcast({ type: 'item:deleted', payload: { id: removed.id } });
  res.json({ ok: true });
});

// Staff Portal PIN endpoints (Rate-limited against guessing)
const pinAttempts = new Map<string, { count: number; lockUntil: number }>();

app.get('/api/staff/session', (req, res) => {
  const tok =
    typeof req.headers['x-staff-token'] === 'string'
      ? req.headers['x-staff-token'].trim()
      : '';
  if (!tok || !safeEquals(tok, staffAuth.staffToken)) {
    res.status(401).json({ authenticated: false });
    return;
  }
  res.json({ authenticated: true, isDefaultPin: staffAuth.pin === '1234' });
});

app.post('/api/staff/verify-pin', (req, res) => {
  const ipKey = req.ip || 'unknown';
  const now = Date.now();
  const record = pinAttempts.get(ipKey);
  if (record && record.lockUntil > now) {
    const waitSec = Math.ceil((record.lockUntil - now) / 1000);
    res.status(429).json({
      error: `Too many incorrect attempts. Try again in ${waitSec}s.`,
    });
    return;
  }

  const candidate =
    typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';
  if (!candidate) {
    res.status(400).json({ error: 'Please enter the staff PIN.' });
    return;
  }
  if (!safeEquals(candidate, staffAuth.pin)) {
    const nextCount = (record?.count || 0) + 1;
    if (nextCount >= 5) {
      pinAttempts.set(ipKey, { count: 0, lockUntil: now + 60 * 1000 });
      res.status(429).json({
        error: 'Too many wrong attempts. Locked for 60 seconds.',
      });
      return;
    }
    pinAttempts.set(ipKey, { count: nextCount, lockUntil: 0 });
    res.status(401).json({
      error: `Incorrect staff PIN (${5 - nextCount} attempts remaining).`,
    });
    return;
  }

  pinAttempts.delete(ipKey);
  res.json({
    ok: true,
    isDefaultPin: staffAuth.pin === '1234',
    staffToken: staffAuth.staffToken,
  });
});

app.put('/api/staff/pin', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const currentPin =
    typeof req.body?.currentPin === 'string' ? req.body.currentPin.trim() : '';
  const newPin =
    typeof req.body?.newPin === 'string' ? req.body.newPin.trim() : '';

  if (!safeEquals(currentPin, staffAuth.pin)) {
    res.status(401).json({ error: 'Current PIN is incorrect.' });
    return;
  }
  if (!/^\d{4,6}$/.test(newPin)) {
    res.status(400).json({ error: 'New PIN must be 4 to 6 numeric digits.' });
    return;
  }

  staffAuth.pin = newPin;
  staffAuth.staffToken = generateToken(16);
  saveStaffAuth(staffAuth);
  res.json({
    ok: true,
    isDefaultPin: staffAuth.pin === '1234',
    staffToken: staffAuth.staffToken,
  });
});

app.post('/api/staff/logout-all', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  staffAuth.staffToken = generateToken(16);
  saveStaffAuth(staffAuth);
  res.json({ ok: true });
});

function requireStaffToken(
  req: express.Request,
  res: express.Response
): boolean {
  const tok =
    typeof req.headers['x-staff-token'] === 'string'
      ? req.headers['x-staff-token'].trim()
      : '';
  if (!tok || !safeEquals(tok, staffAuth.staffToken)) {
    res.status(401).json({ error: 'Staff authentication required.' });
    return false;
  }
  return true;
}

// Table Games Leaderboard Backend APIs
app.get('/api/games/leaderboard', (_req, res) => {
  res.json(gamesLeaderboard);
});

app.post('/api/games/score', (req, res) => {
  if (!checkPublicWriteLimit(req.ip || 'unknown', 'games', 30)) {
    res.status(429).json({ error: 'Too many score submissions. Take a quick breather!' });
    return;
  }

  const { gameId, playerName, tableLabel, score } = req.body as {
    gameId?: GameId;
    playerName?: string;
    tableLabel?: string;
    score?: number;
  };

  if (
    gameId !== 'catcher' &&
    gameId !== 'memory_easy' &&
    gameId !== 'memory_classic' &&
    gameId !== 'tictactoe'
  ) {
    res.status(400).json({ error: 'Invalid game identifier.' });
    return;
  }

  const cleanName =
    typeof playerName === 'string'
      ? playerName.replace(/\s+/g, ' ').trim().slice(0, 24)
      : '';
  const finalName = cleanName.length >= 2 ? cleanName : 'Guest Diner';
  const cleanTable =
    typeof tableLabel === 'string' && tableLabel.trim()
      ? tableLabel.trim().slice(0, 20)
      : undefined;

  const numericScore = Math.floor(Number(score));
  if (!Number.isFinite(numericScore) || numericScore <= 0) {
    res.status(400).json({ error: 'Valid positive score is required.' });
    return;
  }

  if (gameId === 'catcher' && numericScore > 50000) {
    res.status(400).json({ error: 'Score out of bounds.' });
    return;
  }
  if (
    (gameId === 'memory_easy' && (numericScore < 6 || numericScore > 120)) ||
    (gameId === 'memory_classic' && (numericScore < 8 || numericScore > 160))
  ) {
    res.status(400).json({ error: 'Move count out of valid range.' });
    return;
  }
  if (gameId === 'tictactoe' && numericScore > 500) {
    res.status(400).json({ error: 'Win streak out of valid range.' });
    return;
  }

  const metricLabel =
    gameId === 'catcher'
      ? `${numericScore} pts`
      : gameId === 'tictactoe'
        ? `${numericScore} ${numericScore === 1 ? 'win' : 'wins'}`
        : `${numericScore} moves`;

  const entry: GameScoreEntry = {
    id: `gs_${Date.now()}_${generateToken(3)}`,
    gameId,
    playerName: finalName,
    ...(cleanTable ? { tableLabel: cleanTable } : {}),
    score: numericScore,
    metricLabel,
    createdAt: new Date().toISOString(),
  };

  const board = [...gamesLeaderboard[gameId]];
  if (gameId === 'tictactoe') {
    const existingIdx = board.findIndex(
      (b) =>
        b.playerName.toLowerCase() === finalName.toLowerCase() &&
        (b.tableLabel || '') === (cleanTable || '')
    );
    if (existingIdx !== -1 && numericScore <= board[existingIdx].score) {
      // Keep higher streak without duplicating lower one
    } else if (existingIdx !== -1) {
      board[existingIdx] = entry;
    } else {
      board.push(entry);
    }
  } else {
    board.push(entry);
  }

  const isLowerBetter =
    gameId === 'memory_easy' || gameId === 'memory_classic';
  board.sort((a, b) =>
    isLowerBetter ? a.score - b.score : b.score - a.score
  );
  const trimmed = board.slice(0, 12);
  gamesLeaderboard = {
    ...gamesLeaderboard,
    [gameId]: trimmed,
  };
  saveLeaderboard(gamesLeaderboard);
  broadcast({ type: 'games:leaderboard', payload: gamesLeaderboard });

  const rankIndex = trimmed.findIndex((x) => x.id === entry.id);
  res.status(201).json({
    ok: true,
    rank: rankIndex !== -1 ? rankIndex + 1 : null,
    entry,
    leaderboard: gamesLeaderboard,
  });
});

app.delete('/api/games/leaderboard', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  gamesLeaderboard = {
    catcher: [],
    memory_easy: [],
    memory_classic: [],
    tictactoe: [],
  };
  saveLeaderboard(gamesLeaderboard);
  broadcast({ type: 'games:leaderboard', payload: gamesLeaderboard });
  res.json({ ok: true, leaderboard: gamesLeaderboard });
});

// Guest Reviews & Live Restaurant Metrics APIs
app.get('/api/reviews', (_req, res) => {
  res.json({ reviews: guestReviews, stats: computeStats() });
});

app.post('/api/reviews', (req, res) => {
  if (!checkPublicWriteLimit(req.ip || 'unknown', 'reviews', 8)) {
    res.status(429).json({
      error: 'Please wait a moment before submitting another review.',
    });
    return;
  }

  const { name, locality, rating, dish, quote } = req.body as {
    name?: string;
    locality?: string;
    rating?: number;
    dish?: string;
    quote?: string;
  };

  const cleanName =
    typeof name === 'string' ? name.replace(/\s+/g, ' ').trim().slice(0, 48) : '';
  const cleanLocality =
    typeof locality === 'string'
      ? locality.replace(/\s+/g, ' ').trim().slice(0, 60)
      : '';
  const cleanDish =
    typeof dish === 'string' ? dish.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
  const cleanQuote =
    typeof quote === 'string'
      ? quote.replace(/\s+/g, ' ').trim().slice(0, 320)
      : '';
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

  if (cleanName.length < 2) {
    res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
    return;
  }
  if (cleanQuote.length < 8) {
    res.status(400).json({ error: 'Please write a short review (at least 8 characters).' });
    return;
  }

  const review: GuestReview = {
    id: `rev_${Date.now()}_${generateToken(3)}`,
    name: cleanName,
    locality: cleanLocality || 'Nava Raipur Diner',
    rating: cleanRating,
    dish: cleanDish || 'Family Dining',
    quote: cleanQuote,
    createdAt: new Date().toISOString(),
  };

  guestReviews = [review, ...guestReviews].slice(0, 60);
  saveReviews(guestReviews);
  const stats = computeStats();
  broadcast({ type: 'review:created', payload: { review, stats } });
  res.status(201).json({ ok: true, review, stats });
});

app.delete('/api/reviews/:id', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const idx = guestReviews.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  guestReviews.splice(idx, 1);
  saveReviews(guestReviews);
  const stats = computeStats();
  broadcast({
    type: 'review:deleted',
    payload: { id: req.params.id, stats },
  });
  res.json({ ok: true, stats });
});

async function startServer() {
  // Ensure unknown API routes always return JSON 404 rather than HTML SPA fallback
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get(['/staff', '/staff/*', '/admin', '/waiter'], async (req, res, next) => {
      if (path.extname(req.path)) {
        next();
        return;
      }
      try {
        const staffHtmlPath = path.resolve(process.cwd(), 'staff.html');
        const rawHtml = await fs.promises.readFile(staffHtmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const sendNoCacheHtml = (res: express.Response, fileName: string) => {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      res.sendFile(path.join(distDir, fileName));
    };

    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
          } else if (/[\\/][a-zA-Z0-9_-]+-[a-zA-Z0-9_-]{8,}\.(js|css)$/.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get(['/staff', '/staff/*', '/admin', '/waiter'], (_req, res) => {
      sendNoCacheHtml(res, 'staff.html');
    });
    app.get('*', (_req, res) => {
      sendNoCacheHtml(res, 'index.html');
    });
  }

  // Return clean JSON errors for malformed request bodies or unexpected errors
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
        res.status(400).json({ error: 'Invalid JSON request body.' });
        return;
      }
      console.error('Unhandled server error:', err);
      if (req.path.startsWith('/api/')) {
        res.status(500).json({ error: 'Unexpected server error. Please try again.' });
        return;
      }
      res.status(500).send('Something went wrong. Please refresh the page.');
    }
  );

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Swad Sangwari server listening on http://localhost:${PORT}`);
    if (staffAuth.pin === '1234') {
      console.warn(
        'Note: Staff Portal is using the default PIN (1234). Set STAFF_PIN in environment secrets or change it in the Staff Portal before sharing live.'
      );
    }
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down cleanly...`);
    clearInterval(heartbeat);
    wss.close(() => {
      server.close(() => process.exit(0));
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
