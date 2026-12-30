import {
  CheckCircle2,
  ChefHat,
  Minus,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type { MenuItem, Order, OrderStatus, OrderType, TableStatus } from '../types.ts';
import {
  isSplittableSoup,
  SOUP_SPLIT_BOWL_FEE,
  SOUP_SPLIT_LABEL,
} from '../utils/soupSplit.ts';
import { partitionTables } from '../utils/tableZones.ts';

interface WaiterOrderPadProps {
  initialTableId?: string | null;
  onOrderPlaced?: (order: Order) => void;
  onLock?: () => void;
}

interface KotItem {
  key: string;
  menuItemId: string;
  portionIndex: number;
  splitBowl?: boolean;
  name: string;
  price: number;
  portionLabel?: string;
  quantity: number;
}

const PRESET_WAITERS = ['Ramesh', 'Priya', 'Vikram', 'Ankit', 'Counter'];
const WAITER_NAME_KEY = 'swad_sangwari_waiter_name_v1';

const TABLE_STATUS_LABEL: Record<TableStatus, { label: string; dotClass: string }> = {
  available: { label: 'Free', dotClass: 'bg-emerald-400' },
  occupied: { label: 'Occupied', dotClass: 'bg-sky-400' },
  ordering: { label: 'Ordering', dotClass: 'bg-amber-400' },
  preparing: { label: 'Preparing', dotClass: 'bg-orange-400' },
  ready: { label: 'Ready', dotClass: 'bg-emerald-400' },
  bill_requested: { label: 'Bill', dotClass: 'bg-rose-400' },
};

const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready to Serve',
  served: 'Served',
  cancelled: 'Cancelled',
};

export function WaiterOrderPad({
  initialTableId,
  onOrderPlaced,
  onLock,
}: WaiterOrderPadProps) {
  const {
    categories,
    items,
    tables,
    orders,
    placeDirectOrder,
    updateOrderStatus,
    updateMenuItem,
  } = useRestaurant();

  const [waiterName, setWaiterName] = useState<string>(() => {
    try {
      return localStorage.getItem(WAITER_NAME_KEY) || 'Ramesh';
    } catch {
      return 'Ramesh';
    }
  });
  const [orderType, setOrderType] = useState<OrderType>('dine-in');
  const [selectedTableId, setSelectedTableId] = useState<string>(
    initialTableId || tables[0]?.id || 'T1'
  );
  const [guestName, setGuestName] = useState('');
  const [notes, setNotes] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('popular');
  const [hideOutOfStock, setHideOutOfStock] = useState(false);
  const [portionChoices, setPortionChoices] = useState<Record<string, number>>({});
  const [splitChoices, setSplitChoices] = useState<Record<string, boolean>>({});
  const [kot, setKot] = useState<KotItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<Order | null>(null);
  const [stockUpdatingId, setStockUpdatingId] = useState<string | null>(null);
  const [stockError, setStockError] = useState('');
  const [stockAuthExpired, setStockAuthExpired] = useState(false);

  const handleToggleStock = async (item: MenuItem) => {
    setStockUpdatingId(item.id);
    setStockError('');
    setStockAuthExpired(false);
    try {
      await updateMenuItem(item.id, { available: !item.available });
    } catch (err) {
      const status = (err as { status?: number } | null)?.status;
      if (status === 401) {
        setStockAuthExpired(true);
      }
      setStockError(
        err instanceof Error
          ? err.message
          : 'Could not update stock status. Please try again.'
      );
    } finally {
      setStockUpdatingId(null);
    }
  };

  useEffect(() => {
    if (initialTableId) {
      setOrderType('dine-in');
      setSelectedTableId(initialTableId);
    }
  }, [initialTableId]);

  useEffect(() => {
    if (!selectedTableId && tables.length > 0) {
      setSelectedTableId(tables[0].id);
    }
  }, [tables, selectedTableId]);

  useEffect(() => {
    try {
      localStorage.setItem(WAITER_NAME_KEY, waiterName);
    } catch {
      // ignore storage errors
    }
  }, [waiterName]);

  const outOfStockCount = useMemo(
    () => items.filter((i) => !i.available).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (hideOutOfStock && !item.available) return false;
      if (!q) {
        if (selectedCategory === 'popular') return Boolean(item.popular);
        if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
          return false;
        }
        return true;
      }
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, selectedCategory, hideOutOfStock]);

  const getPortionIdx = (item: MenuItem) => portionChoices[item.id] ?? 0;
  const getSplitChoice = (item: MenuItem) =>
    isSplittableSoup(item) && Boolean(splitChoices[item.id]);

  const getKotKey = (menuItemId: string, portionIndex: number, splitBowl = false) =>
    splitBowl
      ? `${menuItemId}::${portionIndex}::split`
      : `${menuItemId}::${portionIndex}`;

  const getKotQty = (menuItemId: string, portionIndex: number, splitBowl = false) =>
    kot.find((k) => k.key === getKotKey(menuItemId, portionIndex, splitBowl))?.quantity || 0;

  const addKotItem = (item: MenuItem, portionIndex: number, splitBowl = false) => {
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
    const key = getKotKey(item.id, pIdx, applySplit);

    setKot((prev) => {
      const existing = prev.find((k) => k.key === key);
      if (existing) {
        return prev.map((k) =>
          k.key === key ? { ...k, quantity: k.quantity + 1 } : k
        );
      }
      return [
        ...prev,
        {
          key,
          menuItemId: item.id,
          portionIndex: pIdx,
          ...(applySplit ? { splitBowl: true } : {}),
          name: item.name,
          price,
          ...(portionLabel ? { portionLabel } : {}),
          quantity: 1,
        },
      ];
    });
  };

  const toggleKotSplit = (key: string) => {
    setKot((prev) => {
      const source = prev.find((k) => k.key === key);
      if (!source) return prev;
      const menuItem = items.find((m) => m.id === source.menuItemId);
      if (menuItem && !isSplittableSoup(menuItem) && !source.splitBowl) return prev;
      const nextSplit = !source.splitBowl;
      const nextKey = getKotKey(source.menuItemId, source.portionIndex, nextSplit);
      const basePrice = menuItem
        ? menuItem.prices[source.portionIndex] ?? menuItem.prices[0]
        : Math.max(0, source.price - (source.splitBowl ? SOUP_SPLIT_BOWL_FEE : 0));
      const nextPrice = basePrice + (nextSplit ? SOUP_SPLIT_BOWL_FEE : 0);
      const basePortionLabel =
        menuItem && menuItem.prices.length > 1
          ? menuItem.portionLabels?.[source.portionIndex] ||
            (source.portionIndex === 0 ? 'Full' : 'Half')
          : undefined;
      const nextPortionLabel = nextSplit
        ? basePortionLabel
          ? `${basePortionLabel} · ${SOUP_SPLIT_LABEL}`
          : SOUP_SPLIT_LABEL
        : basePortionLabel;

      const existingTarget = prev.find((k) => k.key === nextKey);
      if (existingTarget) {
        return prev
          .filter((k) => k.key !== source.key)
          .map((k) =>
            k.key === nextKey
              ? { ...k, quantity: k.quantity + source.quantity }
              : k
          );
      }

      return prev.map((k) =>
        k.key === source.key
          ? {
              key: nextKey,
              menuItemId: source.menuItemId,
              portionIndex: source.portionIndex,
              ...(nextSplit ? { splitBowl: true } : {}),
              name: source.name,
              price: nextPrice,
              ...(nextPortionLabel ? { portionLabel: nextPortionLabel } : {}),
              quantity: source.quantity,
            }
          : k
      );
    });
  };

  const setKotQty = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setKot((prev) => prev.filter((k) => k.key !== key));
      return;
    }
    setKot((prev) =>
      prev.map((k) => (k.key === key ? { ...k, quantity } : k))
    );
  };

  const kotCount = useMemo(
    () => kot.reduce((sum, item) => sum + item.quantity, 0),
    [kot]
  );
  const kotTotal = useMemo(
    () => kot.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [kot]
  );

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) || null,
    [tables, selectedTableId]
  );

  const activeSystemOrders = useMemo(
    () =>
      orders
        .filter((o) => !['served', 'cancelled'].includes(o.status))
        .slice(0, 8),
    [orders]
  );

  const unavailableKotItems = useMemo(
    () =>
      kot.filter((entry) => {
        const matched = items.find((m) => m.id === entry.menuItemId);
        return Boolean(matched && !matched.available);
      }),
    [kot, items]
  );
  const hasUnavailableKotItems = unavailableKotItems.length > 0;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (kot.length === 0) {
      setErrorMsg('Add at least one dish to place the order.');
      return;
    }
    if (hasUnavailableKotItems) {
      setErrorMsg(
        `Remove out-of-stock dishes (${unavailableKotItems
          .map((i) => i.name)
          .join(', ')}) before sending KOT.`
      );
      return;
    }
    if (!waiterName.trim()) {
      setErrorMsg('Enter or select waiter name.');
      return;
    }
    if (orderType === 'dine-in' && !selectedTableId) {
      setErrorMsg('Select a dining table.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await placeDirectOrder({
        type: orderType,
        source: 'waiter',
        waiterName: waiterName.trim(),
        tableId: orderType === 'dine-in' ? selectedTableId : undefined,
        customerName: guestName.trim() || undefined,
        notes: notes.trim() || undefined,
        items: kot.map((k) => ({
          menuItemId: k.menuItemId,
          portionIndex: k.portionIndex,
          ...(k.splitBowl ? { splitBowl: true } : {}),
          quantity: k.quantity,
        })),
      });
      setKot([]);
      setGuestName('');
      setNotes('');
      setLastSubmitted(created);
      onOrderPlaced?.(created);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not place waiter order.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Waiter & Table Selection Bar */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2">
          <label
            htmlFor="waiter-name-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)]"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Waiter on Duty</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_WAITERS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setWaiterName(name)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  waiterName === name
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          <input
            id="waiter-name-input"
            type="text"
            value={waiterName}
            onChange={(e) => setWaiterName(e.target.value)}
            placeholder="Or enter waiter name…"
            className="field py-2 text-xs"
          />
        </div>

        <div className="lg:col-span-8 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--primary)]">
              Select Table or Takeaway
            </span>
            <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--background)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setOrderType('dine-in')}
                className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                  orderType === 'dine-in'
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'text-[var(--muted-foreground)]'
                }`}
              >
                Dine-In
              </button>
              <button
                type="button"
                onClick={() => setOrderType('takeaway')}
                className={`rounded-md px-3 py-1 font-semibold transition-colors ${
                  orderType === 'takeaway'
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'text-[var(--muted-foreground)]'
                }`}
              >
                Pickup Table
              </button>
            </div>
          </div>

          {orderType === 'dine-in' ? (() => {
            const { inside, outside } = partitionTables(tables);
            const renderBtn = (t: (typeof tables)[number]) => {
              const active = selectedTableId === t.id;
              const st = TABLE_STATUS_LABEL[t.status];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTableId(t.id)}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--foreground)]'
                      : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[var(--foreground)] truncate">
                      {t.label}
                    </span>
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${st.dotClass}`}
                      title={st.label}
                    />
                  </div>
                  <span className="mt-0.5 text-[11px] opacity-80">
                    {st.label} · {t.capacity}s
                  </span>
                </button>
              );
            };
            return (
              <div className="space-y-2.5">
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--primary)]">
                    Inside Restaurant ({inside.length})
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {inside.map(renderBtn)}
                  </div>
                </div>
                {outside.length > 0 && (
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                      Outside Restaurant ({outside.length})
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {outside.map(renderBtn)}
                    </div>
                  </div>
                )}
              </div>
            );
          })() : (
            <p className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-xs text-[var(--muted-foreground)]">
              Order goes to the Admin Portal as a <strong className="text-[var(--foreground)]">Pickup Order</strong>{' '}
              — <strong className="text-[var(--primary)]">Admin</strong> will assign the Pickup Table (Inside or Outside)
              and instruct the customer.
            </p>
          )}
        </div>
      </div>

      {/* Main Split: Fast Dish Picker + KOT Order Ticket */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Dish Picker */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="relative w-full min-w-0 sm:min-w-[200px] sm:flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Quick search dish (paneer, roti, dal, dosa, thali…)"
                className="field pl-10 pr-4 py-2.5 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => setHideOutOfStock((v) => !v)}
              className={`min-h-[38px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                hideOutOfStock
                  ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              {hideOutOfStock
                ? `Hiding Out of Stock (${outOfStockCount})`
                : `Hide Out of Stock (${outOfStockCount})`}
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto snap-x pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('popular')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === 'popular'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              Popular
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              All ({items.filter((i) => i.available).length}/{items.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === c.id
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {stockError && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/45 bg-rose-950/35 px-3.5 py-2.5 text-xs text-rose-200">
              <span>{stockError}</span>
              {stockAuthExpired && onLock && (
                <button
                  type="button"
                  onClick={onLock}
                  className="rounded-lg border border-rose-300/60 bg-rose-900/50 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-800/70"
                >
                  Unlock with PIN
                </button>
              )}
            </div>
          )}

          <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
            {filteredItems.length === 0 ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-sm text-[var(--muted-foreground)]">
                No available dishes match &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              filteredItems.map((item) => {
                const pIdx = getPortionIdx(item);
                const splitSelected = getSplitChoice(item);
                const splittableSoup = isSplittableSoup(item);
                const qty = getKotQty(item.id, pIdx, splitSelected);
                const entryKey = getKotKey(item.id, pIdx, splitSelected);
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-2.5 rounded-xl border bg-[var(--card)] px-3.5 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-2.5 ${
                      !item.available
                        ? 'border-rose-500/30 opacity-75'
                        : 'border-[var(--border)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="veg-mark" aria-hidden="true">
                          <span />
                        </span>
                        <p
                          className={`truncate text-sm font-medium ${
                            !item.available
                              ? 'line-through text-[var(--muted-foreground)]'
                              : 'text-[var(--foreground)]'
                          }`}
                        >
                          {item.name}
                        </p>
                        {!item.available && (
                          <span className="shrink-0 rounded border border-rose-500/40 bg-rose-950/40 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                            Out of Stock
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                        {item.categoryName} ·{' '}
                        <span className="font-semibold text-[var(--primary)] tabular-nums">
                          {item.prices.map((p) => `₹${p}`).join(' / ')}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 sm:justify-end">
                      <button
                        type="button"
                        disabled={stockUpdatingId === item.id}
                        onClick={() => void handleToggleStock(item)}
                        title={
                          item.available
                            ? `Mark ${item.name} Out of Stock`
                            : `Restock ${item.name}`
                        }
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all whitespace-nowrap touch-manipulation active:scale-95 disabled:opacity-55 ${
                          item.available
                            ? 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-rose-500/50 hover:text-rose-300'
                            : 'border-emerald-500/45 bg-emerald-950/35 text-emerald-300 hover:bg-emerald-900/50'
                        }`}
                      >
                        {stockUpdatingId === item.id
                          ? 'Saving…'
                          : item.available
                            ? 'Mark Out'
                            : 'Restock'}
                      </button>

                      {item.available && (
                        <>
                          {item.prices.length > 1 && (
                            <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--background)] p-0.5 text-[11px]">
                              {item.prices.map((price, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    setPortionChoices((prev) => ({
                                      ...prev,
                                      [item.id]: idx,
                                    }))
                                  }
                                  className={`rounded px-1.5 py-0.5 font-medium ${
                                    pIdx === idx
                                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                                      : 'text-[var(--muted-foreground)]'
                                  }`}
                                >
                                  {item.portionLabels?.[idx] ||
                                    (idx === 0 ? 'Full' : 'Half')}{' '}
                                  ₹{price}
                                </button>
                              ))}
                            </div>
                          )}

                          {splittableSoup && (
                            <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--background)] p-0.5 text-[11px]">
                              <button
                                type="button"
                                onClick={() =>
                                  setSplitChoices((prev) => ({
                                    ...prev,
                                    [item.id]: false,
                                  }))
                                }
                                className={`rounded px-1.5 py-0.5 font-medium ${
                                  !splitSelected
                                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                                    : 'text-[var(--muted-foreground)]'
                                }`}
                              >
                                1 Bowl
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setSplitChoices((prev) => ({
                                    ...prev,
                                    [item.id]: true,
                                  }))
                                }
                                className={`rounded px-1.5 py-0.5 font-medium ${
                                  splitSelected
                                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                                    : 'text-[var(--muted-foreground)]'
                                }`}
                              >
                                2 Bowls +₹20
                              </button>
                            </div>
                          )}

                          {qty > 0 ? (
                            <div className="qty-pill">
                              <button
                                type="button"
                                onClick={() => setKotQty(entryKey, qty - 1)}
                                aria-label={`Remove one ${item.name}`}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => addKotItem(item, pIdx, splitSelected)}
                                aria-label={`Add one more ${item.name}`}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addKotItem(item, pIdx, splitSelected)}
                              className="btn-gold-sm min-h-[36px] px-3 text-xs"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Add</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: KOT Order Ticket & Live System Confirmation */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={handleSubmitOrder}
            className="rounded-2xl border border-[var(--primary)]/35 bg-[var(--card)] p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <p className="text-xs font-semibold text-[var(--primary)]">
                  Waiter Kitchen Ticket (KOT)
                </p>
                <h2 className="font-display text-2xl font-semibold">
                  {orderType === 'dine-in'
                    ? selectedTable?.label || 'Select Table'
                    : 'Counter Takeaway'}
                </h2>
              </div>
              {kot.length > 0 && (
                <button
                  type="button"
                  onClick={() => setKot([])}
                  className="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)] hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {lastSubmitted && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Order {lastSubmitted.orderNumber} sent to Kitchen
                  </p>
                  <p className="opacity-85">
                    {lastSubmitted.tableLabel || 'Takeaway'} · Waiter:{' '}
                    {lastSubmitted.waiterName || waiterName} · ₹
                    {lastSubmitted.total}
                  </p>
                </div>
              </div>
            )}

            {kot.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <UtensilsCrossed className="mx-auto h-7 w-7 text-[var(--muted-foreground)]" />
                <p className="text-sm text-[var(--muted-foreground)]">
                  Tap dishes on the left to add them to this table&apos;s order.
                </p>
              </div>
            ) : (
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {hasUnavailableKotItems && (
                  <div className="rounded-lg border border-rose-500/45 bg-rose-950/35 px-3 py-2 text-xs text-rose-200 flex items-center justify-between gap-2">
                    <span>
                      {unavailableKotItems.length} item
                      {unavailableKotItems.length > 1 ? 's' : ''} went Out of Stock
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setKot((prev) =>
                          prev.filter((k) => {
                            const matched = items.find((m) => m.id === k.menuItemId);
                            return !matched || matched.available;
                          })
                        )
                      }
                      className="rounded border border-rose-400/50 bg-rose-900/50 px-2 py-0.5 text-[11px] font-semibold text-rose-100 hover:bg-rose-800/70"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {kot.map((entry) => {
                  const matchedMenu = items.find((m) => m.id === entry.menuItemId);
                  const isUnavailable = Boolean(matchedMenu && !matchedMenu.available);
                  const canSplit =
                    !isUnavailable &&
                    (Boolean(entry.splitBowl) ||
                      (matchedMenu ? isSplittableSoup(matchedMenu) : false));
                  return (
                    <div
                      key={entry.key}
                      className={`flex flex-col gap-2 rounded-xl border bg-[var(--background)] px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:py-2 ${
                        isUnavailable ? 'border-rose-500/45 opacity-80' : 'border-[var(--border)]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p
                            className={`truncate font-semibold ${
                              isUnavailable
                                ? 'line-through text-[var(--muted-foreground)]'
                                : 'text-[var(--foreground)]'
                            }`}
                          >
                            {entry.name}
                            {entry.portionLabel ? ` (${entry.portionLabel})` : ''}
                          </p>
                          {isUnavailable && (
                            <span className="shrink-0 rounded border border-rose-500/40 bg-rose-950/40 px-1 py-0.5 text-[10px] font-semibold text-rose-300">
                              Out
                            </span>
                          )}
                        </div>
                        <p className="text-[var(--muted-foreground)] tabular-nums">
                          ₹{entry.price} each
                        </p>
                        {canSplit && (
                          <button
                            type="button"
                            onClick={() => toggleKotSplit(entry.key)}
                            className={`mt-1 inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                              entry.splitBowl
                                ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
                                : 'border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50'
                            }`}
                          >
                            {entry.splitBowl
                              ? '✓ 2 Bowls (1/2 · +₹20)'
                              : '+ Divide 2 Bowls (+₹20)'}
                          </button>
                        )}
                      </div>
                      <div className="flex w-full items-center justify-between gap-2 shrink-0 sm:w-auto sm:justify-end">
                        <div className="qty-pill">
                          <button
                            type="button"
                            onClick={() => setKotQty(entry.key, entry.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-4 text-center text-xs font-bold tabular-nums">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isUnavailable}
                            onClick={() =>
                              setKotQty(entry.key, entry.quantity + 1)
                            }
                            className="disabled:opacity-35 disabled:cursor-not-allowed"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="min-w-12 text-right font-semibold text-[var(--primary)] tabular-nums">
                          ₹{entry.price * entry.quantity}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Guest name (optional)"
                className="field py-2 text-xs"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes: less spicy, Jain…"
                className="field py-2 text-xs"
              />
            </div>

            {errorMsg && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                {errorMsg}
              </p>
            )}

            <div className="border-t border-[var(--border)] pt-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--muted-foreground)] tabular-nums">
                  {kotCount} {kotCount === 1 ? 'item' : 'items'}
                </span>
                <span className="font-display text-2xl font-semibold text-[var(--primary)] tabular-nums">
                  Total ₹{kotTotal}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || kot.length === 0 || hasUnavailableKotItems}
                className="btn-gold w-full disabled:opacity-50"
              >
                <ChefHat className="h-4 w-4" />
                <span>
                  {submitting
                    ? 'Sending to Kitchen…'
                    : `Send Order · ${
                        orderType === 'dine-in'
                          ? selectedTable?.label || selectedTableId
                          : 'Takeaway'
                      }`}
                </span>
              </button>
            </div>
          </form>

          {/* Live System Feed visible directly to Waiters */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                Live Kitchen &amp; Floor Feed
              </h3>
              <span className="text-xs text-[var(--muted-foreground)] tabular-nums">
                {activeSystemOrders.length} active
              </span>
            </div>

            {activeSystemOrders.length === 0 ? (
              <p className="text-xs text-[var(--muted-foreground)] py-3">
                No active kitchen orders right now.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {activeSystemOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-xs sm:flex-nowrap"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[var(--foreground)] truncate">
                        {ord.orderNumber} · {ord.tableLabel || 'Takeaway'}
                        {ord.waiterName ? ` · Waiter ${ord.waiterName}` : ''}
                      </p>
                      <p className="mt-0.5 text-[var(--muted-foreground)] truncate">
                        {ORDER_STATUS_LABEL[ord.status]} ·{' '}
                        {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-semibold text-[var(--primary)] tabular-nums">
                        ₹{ord.total}
                      </span>
                      {ord.status === 'ready' && (
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'served')}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                        >
                          Serve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
