import {
  CheckCircle2,
  Clock,
  Gamepad2,
  QrCode,
  Receipt,
  Search,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { DishAddControl } from '../components/DishAddControl.tsx';
import { TableGamesModal } from '../components/games/TableGamesLounge.tsx';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type { MenuItem, OrderStatus } from '../types.ts';
import { getAreaLabel, getTableArea, partitionTables } from '../utils/tableZones.ts';

interface MenuPageProps {
  initialCategory?: string | null;
  tableParam?: string | null;
  onNavigate: (path: string) => void;
}

const ORDER_STATUS_TEXT: Record<OrderStatus, string> = {
  pending: 'Sent to Kitchen',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready to Serve',
  served: 'Served',
  cancelled: 'Cancelled',
};

export function MenuPage({
  initialCategory,
  tableParam,
  onNavigate,
}: MenuPageProps) {
  const {
    categories,
    items,
    tables,
    orders,
    activeTable,
    setActiveTableId,
    cartCount,
    cartTotal,
    setCartOpen,
    trackedOrderIds,
    requestTableBill,
  } = useRestaurant();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory || 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [hideOutOfStock, setHideOutOfStock] = useState(false);
  const [billSuccess, setBillSuccess] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  useEffect(() => {
    if (tableParam) {
      setActiveTableId(tableParam);
    }
  }, [tableParam, setActiveTableId]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories
      .map((cat) => {
        if (selectedCategory !== 'all' && cat.id !== selectedCategory) {
          return null;
        }
        const matched = items.filter((item) => {
          if (item.categoryId !== cat.id) return false;
          if (hideOutOfStock && !item.available) return false;
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            item.categoryName.toLowerCase().includes(q) ||
            (item.description && item.description.toLowerCase().includes(q))
          );
        });
        if (matched.length === 0) return null;
        return { category: cat, items: matched };
      })
      .filter((x): x is { category: (typeof categories)[number]; items: MenuItem[] } =>
        Boolean(x)
      );
  }, [categories, items, selectedCategory, searchQuery, hideOutOfStock]);

  const totalVisibleDishes = useMemo(
    () => filteredCategories.reduce((sum, g) => sum + g.items.length, 0),
    [filteredCategories]
  );

  const outOfStockCount = useMemo(
    () => items.filter((i) => !i.available).length,
    [items]
  );

  const liveTableOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status === 'cancelled') return false;
      if (activeTable && o.tableId === activeTable.id) return true;
      return trackedOrderIds.includes(o.id) && o.status !== 'served';
    });
  }, [orders, activeTable, trackedOrderIds]);

  const handleBillRequest = async () => {
    if (!activeTable) return;
    await requestTableBill(activeTable.id);
    setBillSuccess(true);
    setTimeout(() => setBillSuccess(false), 4000);
  };

  return (
    <div className="min-h-screen pt-18 sm:pt-20 pb-32">
      {/* QR Dine-In Table Banner */}
      {activeTable ? (
        <div className="border-b border-[var(--primary)]/30 bg-[var(--secondary)]/35">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--primary)]/40 bg-[var(--background)] text-[var(--primary)]">
                <QrCode className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  Table Pickup · {activeTable.label}{' '}
                  <span className="text-[var(--muted-foreground)] font-normal">
                    · {getAreaLabel(getTableArea(activeTable))} · {activeTable.capacity} seats
                  </span>
                </p>
                <p className="text-xs text-[var(--primary)]">
                  Orders sent directly to Swad Sangwari Kitchen for {activeTable.label}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {liveTableOrders.length > 0 && (
                <button
                  type="button"
                  onClick={handleBillRequest}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)]/50 bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors whitespace-nowrap"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  <span>
                    {billSuccess || activeTable.status === 'bill_requested'
                      ? 'Bill Requested'
                      : 'Request Bill'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveTableId(null);
                  onNavigate('/menu');
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] whitespace-nowrap"
              >
                <X className="h-3.5 w-3.5" />
                <span>Switch Table</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-b border-[var(--border)] bg-[var(--card)]/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--foreground)]/90">
              <ShoppingBag className="h-4 w-4 shrink-0 text-[var(--primary)]" />
              <span>
                <strong className="text-[var(--primary)]">
                  Pickup Tables &amp; Dine-In Open
                </strong>
                {' · '}
                4 Inside Pickup Tables · 1 Outside Pickup Table
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--primary)]/45 bg-[var(--background)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{cartCount > 0 ? `Checkout (${cartCount})` : 'Track / Cart'}</span>
              </button>
              <label htmlFor="quick-table-pick" className="sr-only">
                Select table for Table Pickup
              </label>
              <select
                id="quick-table-pick"
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    setActiveTableId(e.target.value);
                    onNavigate(`/menu?table=${e.target.value}`);
                  }
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-xs text-[var(--foreground)]"
              >
                <option value="">Select Table Pickup…</option>
                {(() => {
                  const { inside, outside } = partitionTables(tables);
                  return (
                    <>
                      {inside.length > 0 && (
                        <optgroup label={`Inside Restaurant (${inside.length})`}>
                          {inside.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.label} (Inside · {t.capacity} seats)
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {outside.length > 0 && (
                        <optgroup label={`Outside Restaurant (${outside.length})`}>
                          {outside.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.label} (Outside · {t.capacity} seats)
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </>
                  );
                })()}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Live Kitchen Status Strip for Current Table / Phone */}
      {liveTableOrders.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
          <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--card)] px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5 text-sm font-semibold">
                  <Clock className="h-4 w-4 text-[var(--primary)]" />
                  <span>Live Kitchen Status</span>
                </div>
                <button
                  type="button"
                  onClick={() => setGamesOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)]/45 bg-[var(--background)] px-3 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors whitespace-nowrap"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  <span>Bored? Play Table Games</span>
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {liveTableOrders.slice(0, 3).map((ord) => (
                  <div key={ord.id} className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[var(--foreground)]">
                      {ord.orderNumber}
                    </span>
                    <span aria-hidden="true" className="text-[var(--muted-foreground)]">
                      ·
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        ord.status === 'ready' || ord.status === 'served'
                          ? 'text-emerald-400'
                          : 'text-[var(--primary)]'
                      }`}
                    >
                      {(ord.status === 'ready' || ord.status === 'served') && (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {ord.type === 'takeaway' && ord.status === 'ready'
                        ? 'Ready for Pickup'
                        : ORDER_STATUS_TEXT[ord.status]}
                    </span>
                    {ord.type === 'takeaway' && ord.tableLabel && (
                      <span className="rounded border border-emerald-500/40 bg-emerald-950/30 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                        Pick up: {ord.tableLabel} (
                        {getAreaLabel(
                          getTableArea(
                            tables.find((t) => t.id === ord.tableId) || ord.tableLabel
                          )
                        )}
                        )
                      </span>
                    )}
                    <span className="tabular-nums text-[var(--muted-foreground)]">
                      (₹{ord.total})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Header + Search */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
              Pure Vegetarian Kitchen
            </p>
            <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Swad Sangwari Menu
            </h1>
            <p className="mt-1 text-sm text-[var(--muted-foreground)] tabular-nums">
              Showing {totalVisibleDishes} dishes across {filteredCategories.length}{' '}
              categories
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search paneer, dosa, biryani, momo…"
                className="field pl-10 pr-4 py-2.5 text-sm"
                aria-label="Search menu dishes"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--muted-foreground)] select-none cursor-pointer">
              <input
                type="checkbox"
                checked={hideOutOfStock}
                onChange={(e) => setHideOutOfStock(e.target.checked)}
                className="h-4 w-4 accent-[var(--primary)] rounded"
              />
              <span>
                In stock only
                {outOfStockCount > 0 ? ` (${outOfStockCount} out of stock)` : ''}
              </span>
            </label>

            <button
              type="button"
              onClick={() => setGamesOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--primary)]/40 bg-[var(--card)] px-3.5 py-2 text-xs font-semibold text-[var(--primary)] hover:border-[var(--primary)] transition-colors whitespace-nowrap shrink-0"
            >
              <Gamepad2 className="h-4 w-4" />
              <span>Play Table Games</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs (Horizontal Scroll on Mobile) */}
        <div
          className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-2 snap-x"
          role="tablist"
          aria-label="Menu categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            All Categories ({items.length})
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                    : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Dish Sections */}
        {filteredCategories.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-12 text-center space-y-3">
            <UtensilsCrossed className="mx-auto h-8 w-8 text-[var(--primary)]" />
            <h2 className="font-display text-2xl font-semibold">
              No matching dishes found
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Try clearing your search filter or switching to All Categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setHideOutOfStock(false);
              }}
              className="btn-gold-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-12">
            {filteredCategories.map(({ category, items: catItems }) => (
              <section key={category.id} aria-labelledby={`cat-${category.id}`}>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border)] pb-3"
                >
                  <div>
                    <h2
                      id={`cat-${category.id}`}
                      className="font-display text-3xl font-semibold text-[var(--foreground)]"
                    >
                      {category.name}
                    </h2>
                    {category.notes && category.notes.length > 0 ? (
                      <p className="mt-0.5 text-xs text-[var(--primary)]">
                        {category.notes.join(' · ')}
                      </p>
                    ) : category.id === 'soups' ? (
                      <p className="mt-0.5 text-xs text-[var(--primary)]">
                        Served in 1 full bowl · Need an extra bowl to divide (1/2)? Select 2 Bowls (+₹20).
                      </p>
                    ) : null}
                  </div>
                  <span className="text-xs text-[var(--muted-foreground)] tabular-nums">
                    {catItems.length} items
                  </span>
                </motion.div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {catItems.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{
                        duration: 0.28,
                        delay: (idx % 2) * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`flex flex-col gap-3 rounded-xl border bg-[var(--card)] px-4 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                        !item.available
                          ? 'border-rose-500/25 opacity-65'
                          : 'border-[var(--border)] hover:border-[var(--primary)]/40'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="veg-mark" aria-hidden="true">
                            <span />
                          </span>
                          <h3
                            className={`truncate font-medium ${
                              !item.available
                                ? 'line-through text-[var(--muted-foreground)]'
                                : 'text-[var(--foreground)]'
                            }`}
                          >
                            {item.name}
                          </h3>
                        </div>
                        {item.description && (
                          <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                            {item.description}
                          </p>
                        )}
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="font-display text-xl font-semibold text-[var(--primary)] tabular-nums">
                            {item.prices.map((p) => `₹${p}`).join(' / ')}
                          </span>
                          {item.note && (
                            <span className="text-xs text-[var(--muted-foreground)]">
                              · {item.note}
                            </span>
                          )}
                        </div>
                      </div>

                      <DishAddControl item={item} compact />
                    </motion.div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)]">
          <p>© 2026 Swad Sangwari · Open daily till 10:00 PM</p>
          <p>Pure Vegetarian Family Restaurant · Nava Raipur</p>
        </footer>
      </div>

      {/* Compact Sticky Bottom Cart Bar (Mobile & Desktop when cart has items) */}
      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div
            key="sticky-cart-bar"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[var(--primary)]/40 bg-[oklch(18%_0.012_40/0.96)] backdrop-blur-md"
          >
            <div className="safe-bottom mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-2.5 sm:px-6">
              <div className="flex items-center gap-3 min-w-0">
                <ShoppingBag className="h-5 w-5 shrink-0 text-[var(--primary)]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--foreground)] tabular-nums">
                    {cartCount} {cartCount === 1 ? 'dish' : 'dishes'} · ₹{cartTotal}
                  </p>
                  <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                    {activeTable
                      ? `${activeTable.label} · Ready to send to kitchen`
                      : 'Tap to confirm order'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="btn-gold-sm shrink-0"
              >
                <span>View Order</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <TableGamesModal open={gamesOpen} onClose={() => setGamesOpen(false)} />
    </div>
  );
}
