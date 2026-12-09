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
import type {
  BlockedOrderAttempt,
  HotelPublicPolicy,
  MenuItem,
  Order,
  OrderItem,
  OrderSource,
  OrderStatus,
  OrderType,
  RestaurantState,
  StaffHotelGuardState,
  TableInfo,
  TableStatus,
  WsServerMessage,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const STAFF_AUTH_PATH = path.join(DATA_DIR, 'staff-auth.json');
const HOTEL_GUARD_PATH = path.join(DATA_DIR, 'hotel-guard.json');

interface StaffAuthData {
  pin: string;
  staffToken: string;
}

function generateToken(bytes = 12): string {
  return crypto.randomBytes(bytes).toString('hex');
}

function loadStaffAuth(): StaffAuthData {
  const fallbackPin = (process.env.STAFF_PIN || '1234').trim() || '1234';
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STAFF_AUTH_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(STAFF_AUTH_PATH, 'utf-8')
      ) as Partial<StaffAuthData>;
      const pin =
        typeof parsed.pin === 'string' && /^\d{4,6}$/.test(parsed.pin)
          ? parsed.pin
          : fallbackPin;
      const staffToken =
        typeof parsed.staffToken === 'string' && parsed.staffToken.length >= 16
          ? parsed.staffToken
          : generateToken(16);
      const data = { pin, staffToken };
      if (!parsed.staffToken) {
        fs.writeFileSync(STAFF_AUTH_PATH, JSON.stringify(data, null, 2), 'utf-8');
      }
      return data;
    }
    const fresh = { pin: fallbackPin, staffToken: generateToken(16) };
    fs.writeFileSync(STAFF_AUTH_PATH, JSON.stringify(fresh, null, 2), 'utf-8');
    return fresh;
  } catch (err) {
    console.error('Failed to load staff-auth.json:', err);
  }
  return { pin: fallbackPin, staffToken: generateToken(16) };
}

function saveStaffAuth(data: StaffAuthData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STAFF_AUTH_PATH, JSON.stringify(data, null, 2), 'utf-8');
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
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist store.json:', err);
  }
}

const state: RestaurantState = loadState();
let orderSequence = state.orders.length + 101;

function loadHotelGuard(tables: TableInfo[]): StaffHotelGuardState {
  const defaultTokens: Record<string, string> = {};
  for (const t of tables) {
    defaultTokens[t.id] = generateToken(6);
  }
  const fallback: StaffHotelGuardState = {
    inHotelOnlyMode: true,
    allowOnlineTakeawayDelivery: false,
    hotelDiningCode: '4820',
    hotelLat: 21.1619,
    hotelLng: 81.7892,
    hotelRadiusMeters: 250,
    tableTokens: defaultTokens,
    blockedAttempts: [],
  };
  try {
    if (fs.existsSync(HOTEL_GUARD_PATH)) {
      const parsed = JSON.parse(
        fs.readFileSync(HOTEL_GUARD_PATH, 'utf-8')
      ) as Partial<StaffHotelGuardState>;
      const merged: StaffHotelGuardState = {
        inHotelOnlyMode:
          typeof parsed.inHotelOnlyMode === 'boolean'
            ? parsed.inHotelOnlyMode
            : fallback.inHotelOnlyMode,
        allowOnlineTakeawayDelivery:
          typeof parsed.allowOnlineTakeawayDelivery === 'boolean'
            ? parsed.allowOnlineTakeawayDelivery
            : fallback.allowOnlineTakeawayDelivery,
        hotelDiningCode:
          typeof parsed.hotelDiningCode === 'string' &&
          /^\d{4,6}$/.test(parsed.hotelDiningCode)
            ? parsed.hotelDiningCode
            : fallback.hotelDiningCode,
        hotelLat:
          typeof parsed.hotelLat === 'number' && Number.isFinite(parsed.hotelLat)
            ? parsed.hotelLat
            : fallback.hotelLat,
        hotelLng:
          typeof parsed.hotelLng === 'number' && Number.isFinite(parsed.hotelLng)
            ? parsed.hotelLng
            : fallback.hotelLng,
        hotelRadiusMeters:
          typeof parsed.hotelRadiusMeters === 'number' &&
          parsed.hotelRadiusMeters >= 50
            ? parsed.hotelRadiusMeters
            : fallback.hotelRadiusMeters,
        tableTokens: {
          ...defaultTokens,
          ...(parsed.tableTokens || {}),
        },
        blockedAttempts: Array.isArray(parsed.blockedAttempts)
          ? parsed.blockedAttempts.slice(0, 30)
          : [],
      };
      return merged;
    }
    fs.writeFileSync(HOTEL_GUARD_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to load hotel-guard.json:', err);
  }
  return fallback;
}

function saveHotelGuard(guard: StaffHotelGuardState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(HOTEL_GUARD_PATH, JSON.stringify(guard, null, 2), 'utf-8');
}

const hotelGuard = loadHotelGuard(state.tables);
const validGpsPasses = new Map<string, number>();

function getPublicHotelPolicy(): HotelPublicPolicy {
  return {
    inHotelOnlyMode: hotelGuard.inHotelOnlyMode,
    allowOnlineTakeawayDelivery: hotelGuard.allowOnlineTakeawayDelivery,
    hotelRadiusMeters: hotelGuard.hotelRadiusMeters,
  };
}

function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function recordBlockedAttempt(
  orderType: OrderType,
  tableId: string | undefined,
  reason: string,
  itemCount: number,
  attemptedTotal: number
): BlockedOrderAttempt {
  const attempt: BlockedOrderAttempt = {
    id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    orderType,
    ...(tableId ? { tableId } : {}),
    reason,
    itemCount,
    attemptedTotal,
  };
  hotelGuard.blockedAttempts.unshift(attempt);
  if (hotelGuard.blockedAttempts.length > 30) {
    hotelGuard.blockedAttempts = hotelGuard.blockedAttempts.slice(0, 30);
  }
  saveHotelGuard(hotelGuard);
  broadcast({ type: 'hotel:blocked', payload: attempt });
  return attempt;
}

const app = express();
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

function broadcast(msg: WsServerMessage): void {
  const payload = JSON.stringify(msg);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

wss.on('connection', (ws) => {
  ws.send(
    JSON.stringify({
      type: 'sync',
      payload: { ...state, hotelPolicy: getPublicHotelPolicy() },
    } satisfies WsServerMessage)
  );
});

const heartbeat = setInterval(() => {
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.ping();
    }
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
  res.json({ ...state, hotelPolicy: getPublicHotelPolicy() });
});

// Place a new order (QR Dine-In, Takeaway, Delivery, or Waiter)
app.post('/api/orders', (req, res) => {
  const {
    type,
    source,
    waiterName,
    tableId,
    customerName,
    customerPhone,
    address,
    pickupTime,
    notes,
    verification,
    items: requestedItems,
  } = req.body as {
    type?: OrderType;
    source?: OrderSource;
    waiterName?: string;
    tableId?: string;
    customerName?: string;
    customerPhone?: string;
    address?: string;
    pickupTime?: string;
    notes?: string;
    verification?: {
      method?: 'qr' | 'code' | 'gps';
      token?: string;
      code?: string;
      tableId?: string;
      passToken?: string;
    };
    items?: Array<{
      menuItemId: string;
      portionIndex?: number;
      quantity: number;
    }>;
  };

  const orderSource: OrderSource =
    source === 'waiter' || source === 'customer_qr' || source === 'customer_web'
      ? source
      : tableId
      ? 'customer_qr'
      : 'customer_web';

  const orderType: OrderType =
    type === 'dine-in' || type === 'takeaway' || type === 'delivery'
      ? type
      : tableId
      ? 'dine-in'
      : 'takeaway';

  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    res.status(400).json({ error: 'Order must contain at least one dish.' });
    return;
  }

  let table: TableInfo | undefined;
  if (orderType === 'dine-in') {
    if (!tableId) {
      res.status(400).json({ error: 'Table selection is required for dine-in orders.' });
      return;
    }
    table = state.tables.find(
      (t) =>
        t.id.toLowerCase() === tableId.toLowerCase() ||
        String(t.number) === String(tableId)
    );
    if (!table) {
      res.status(404).json({ error: `Table "${tableId}" not found.` });
      return;
    }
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
    const price = menuItem.prices[pIdx];
    const portionLabel =
      menuItem.prices.length > 1
        ? menuItem.portionLabels?.[pIdx] || (pIdx === 0 ? 'Full' : 'Half')
        : undefined;

    verifiedItems.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      price,
      ...(portionLabel ? { portionLabel } : {}),
      quantity: qty,
    });
  }

  const total = verifiedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = verifiedItems.reduce((sum, item) => sum + item.quantity, 0);

  // Enforce In-Hotel & Staff Security Verification (blocks fake/fun online orders)
  if (orderSource === 'waiter') {
    const providedStaffToken =
      typeof req.headers['x-staff-token'] === 'string'
        ? req.headers['x-staff-token'].trim()
        : '';
    if (!providedStaffToken || providedStaffToken !== staffAuth.staffToken) {
      recordBlockedAttempt(
        orderType,
        table?.id,
        'Unauthorized waiter order attempt',
        totalCount,
        total
      );
      res.status(403).json({
        error: 'Staff authorization required. Please unlock the Staff Portal with your PIN.',
      });
      return;
    }
  } else {
    const nowMs = Date.now();
    let inHotelVerified = false;

    if (verification?.method === 'qr') {
      const tokenTableId = verification.tableId || table?.id;
      const matchedTable = tokenTableId
        ? state.tables.find(
            (t) => t.id.toLowerCase() === tokenTableId.toLowerCase()
          )
        : undefined;
      if (
        matchedTable &&
        verification.token &&
        hotelGuard.tableTokens[matchedTable.id] === verification.token.trim()
      ) {
        inHotelVerified = true;
      }
    } else if (verification?.method === 'code') {
      if (
        verification.code &&
        verification.code.trim() === hotelGuard.hotelDiningCode
      ) {
        inHotelVerified = true;
      }
    } else if (verification?.method === 'gps' && verification.passToken) {
      const expiresAt = validGpsPasses.get(verification.passToken);
      if (expiresAt && expiresAt > nowMs) {
        inHotelVerified = true;
      }
    }

    if (orderType === 'dine-in' && hotelGuard.inHotelOnlyMode && !inHotelVerified) {
      const reason = 'Outside hotel / unverified dine-in attempt blocked';
      recordBlockedAttempt(orderType, table?.id, reason, totalCount, total);
      res.status(403).json({
        error:
          'Order not taken: Dine-in orders are accepted only from guests inside Swad Sangwari. Scan your physical table QR tent, verify your hotel GPS location, or enter the 4-digit table card code.',
      });
      return;
    }

    if (
      (orderType === 'takeaway' || orderType === 'delivery') &&
      !inHotelVerified
    ) {
      if (!hotelGuard.allowOnlineTakeawayDelivery) {
        const reason = 'Remote online order blocked (In-Hotel Only active)';
        recordBlockedAttempt(orderType, undefined, reason, totalCount, total);
        res.status(403).json({
          error:
            'Order not taken: Online orders from outside the restaurant are currently turned off to prevent fake orders. Please order inside Swad Sangwari or verify your hotel presence.',
        });
        return;
      }

      const digits = (customerPhone || '').replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(digits)) {
        res.status(400).json({
          error:
            'Please enter a valid 10-digit Indian mobile number to confirm an online pickup or delivery order.',
        });
        return;
      }
    }
  }
  const now = new Date().toISOString();
  const orderNumber = `SS-${orderSequence++}`;

  const newOrder: Order = {
    id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    orderNumber,
    type: orderType,
    source: orderSource,
    ...(orderSource === 'waiter' && waiterName?.trim()
      ? { waiterName: waiterName.trim() }
      : {}),
    ...(table ? { tableId: table.id, tableLabel: table.label } : {}),
    ...(customerName?.trim() ? { customerName: customerName.trim() } : {}),
    ...(customerPhone?.trim() ? { customerPhone: customerPhone.trim() } : {}),
    ...(address?.trim() ? { address: address.trim() } : {}),
    ...(pickupTime?.trim() ? { pickupTime: pickupTime.trim() } : {}),
    ...(notes?.trim() ? { notes: notes.trim() } : {}),
    items: verifiedItems,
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
    zone: zone?.trim() || 'Main Hall',
    status: 'available',
    activeOrderIds: [],
    updatedAt: new Date().toISOString(),
  };
  state.tables.push(newTable);
  hotelGuard.tableTokens[newTable.id] = generateToken(6);
  saveHotelGuard(hotelGuard);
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

// In-Hotel Verification endpoints (Public customer verification — never exposes secrets)
app.post('/api/hotel/verify-qr', (req, res) => {
  const tableId =
    typeof req.body?.tableId === 'string' ? req.body.tableId.trim() : '';
  const token =
    typeof req.body?.token === 'string' ? req.body.token.trim() : '';
  const matched = state.tables.find(
    (t) =>
      t.id.toLowerCase() === tableId.toLowerCase() ||
      String(t.number) === tableId
  );
  if (!matched || !token || hotelGuard.tableTokens[matched.id] !== token) {
    res.status(403).json({
      error:
        'Unrecognized table QR link. Please scan the physical QR tent at your table inside Swad Sangwari.',
    });
    return;
  }
  res.json({ ok: true, tableId: matched.id });
});

app.post('/api/hotel/verify-code', (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  if (!code || code !== hotelGuard.hotelDiningCode) {
    res.status(403).json({
      error:
        'Incorrect table dining code. Check the card on your table or ask a Swad Sangwari waiter.',
    });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/hotel/verify-location', (req, res) => {
  const lat = Number(req.body?.lat);
  const lng = Number(req.body?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    res.status(400).json({ error: 'Valid GPS coordinates are required.' });
    return;
  }
  const dist = Math.round(
    distanceMeters(lat, lng, hotelGuard.hotelLat, hotelGuard.hotelLng)
  );
  if (dist > hotelGuard.hotelRadiusMeters) {
    const formattedDist =
      dist >= 1000 ? `${(dist / 1000).toFixed(1)} km` : `${dist} m`;
    res.status(403).json({
      error: `You appear to be ${formattedDist} away from Swad Sangwari. Only guests inside the hotel can place orders.`,
      distanceMeters: dist,
    });
    return;
  }
  const passToken = generateToken(16);
  validGpsPasses.set(passToken, Date.now() + 4 * 60 * 60 * 1000);
  res.json({ ok: true, passToken, distanceMeters: dist });
});

// Staff Portal PIN endpoints (Rate-limited against guessing)
const pinAttempts = new Map<string, { count: number; lockUntil: number }>();

app.get('/api/staff/session', (req, res) => {
  const tok =
    typeof req.headers['x-staff-token'] === 'string'
      ? req.headers['x-staff-token'].trim()
      : '';
  if (!tok || tok !== staffAuth.staffToken) {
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
  if (candidate !== staffAuth.pin) {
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

  if (currentPin !== staffAuth.pin) {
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

// Staff Hotel Guard & Anti-Prank Controls
function requireStaffToken(
  req: express.Request,
  res: express.Response
): boolean {
  const tok =
    typeof req.headers['x-staff-token'] === 'string'
      ? req.headers['x-staff-token'].trim()
      : '';
  if (!tok || tok !== staffAuth.staffToken) {
    res.status(401).json({ error: 'Staff authentication required.' });
    return false;
  }
  return true;
}

app.get('/api/staff/hotel-guard', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  res.json(hotelGuard);
});

app.patch('/api/staff/hotel-guard', (req, res) => {
  if (!requireStaffToken(req, res)) return;
  const {
    inHotelOnlyMode,
    allowOnlineTakeawayDelivery,
    hotelDiningCode,
    hotelLat,
    hotelLng,
    hotelRadiusMeters,
    regenerateCode,
    rotateTableTokens,
    clearBlockedLogs,
  } = req.body as {
    inHotelOnlyMode?: boolean;
    allowOnlineTakeawayDelivery?: boolean;
    hotelDiningCode?: string;
    hotelLat?: number;
    hotelLng?: number;
    hotelRadiusMeters?: number;
    regenerateCode?: boolean;
    rotateTableTokens?: boolean;
    clearBlockedLogs?: boolean;
  };

  if (typeof inHotelOnlyMode === 'boolean') {
    hotelGuard.inHotelOnlyMode = inHotelOnlyMode;
  }
  if (typeof allowOnlineTakeawayDelivery === 'boolean') {
    hotelGuard.allowOnlineTakeawayDelivery = allowOnlineTakeawayDelivery;
  }
  if (typeof hotelDiningCode === 'string' && /^\d{4,6}$/.test(hotelDiningCode.trim())) {
    hotelGuard.hotelDiningCode = hotelDiningCode.trim();
  }
  if (regenerateCode) {
    hotelGuard.hotelDiningCode = String(1000 + Math.floor(Math.random() * 9000));
  }
  if (typeof hotelLat === 'number' && Number.isFinite(hotelLat)) {
    hotelGuard.hotelLat = hotelLat;
  }
  if (typeof hotelLng === 'number' && Number.isFinite(hotelLng)) {
    hotelGuard.hotelLng = hotelLng;
  }
  if (
    typeof hotelRadiusMeters === 'number' &&
    Number.isFinite(hotelRadiusMeters) &&
    hotelRadiusMeters >= 50 &&
    hotelRadiusMeters <= 5000
  ) {
    hotelGuard.hotelRadiusMeters = Math.round(hotelRadiusMeters);
  }
  if (rotateTableTokens) {
    for (const t of state.tables) {
      hotelGuard.tableTokens[t.id] = generateToken(6);
    }
  }
  if (clearBlockedLogs) {
    hotelGuard.blockedAttempts = [];
  }

  saveHotelGuard(hotelGuard);
  broadcast({ type: 'hotel:policy', payload: getPublicHotelPolicy() });
  res.json(hotelGuard);
});

async function startServer() {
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
    app.use(express.static(distDir));
    app.get(['/staff', '/staff/*', '/admin', '/waiter'], (_req, res) => {
      res.sendFile(path.join(distDir, 'staff.html'));
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Swad Sangwari server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
