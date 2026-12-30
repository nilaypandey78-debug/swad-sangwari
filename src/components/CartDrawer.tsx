import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChefHat,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type { Order, OrderStatus, OrderType, PaymentMethod } from '../types.ts';
import { isSplittableSoup } from '../utils/soupSplit.ts';
import { getAreaLabel, getTableArea, partitionTables } from '../utils/tableZones.ts';

const STATUS_META: Record<
  OrderStatus,
  { label: string; step: number; colorClass: string }
> = {
  pending: {
    label: 'Order Sent to Kitchen',
    step: 1,
    colorClass: 'text-amber-300',
  },
  confirmed: {
    label: 'Confirmed by Kitchen',
    step: 2,
    colorClass: 'text-[var(--primary)]',
  },
  preparing: {
    label: 'Being Freshly Prepared',
    step: 3,
    colorClass: 'text-amber-400',
  },
  ready: {
    label: 'Ready for Pickup / Table',
    step: 4,
    colorClass: 'text-emerald-400',
  },
  served: {
    label: 'Completed / Served',
    step: 5,
    colorClass: 'text-emerald-400',
  },
  cancelled: {
    label: 'Cancelled',
    step: 0,
    colorClass: 'text-rose-400',
  },
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  pay_at_counter: 'UPI / Cash at Counter',
};

interface CartDrawerProps {
  onNavigate: (path: string) => void;
}

export function CartDrawer({ onNavigate }: CartDrawerProps) {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    cartCount,
    cartTotal,
    items,
    setCartQty,
    toggleCartSoupSplit,
    removeUnavailableFromCart,
    clearCart,
    tables,
    activeTable,
    setActiveTableId,
    placeOrder,
    orders,
    trackedOrderIds,
    requestTableBill,
    trackOnlineOrder,
  } = useRestaurant();

  const [orderType, setOrderType] = useState<OrderType>(
    activeTable ? 'dine-in' : 'takeaway'
  );
  const [selectedTableId, setSelectedTableId] = useState<string>(
    activeTable?.id || tables[0]?.id || 'T1'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupTime, setPickupTime] = useState('In 25 mins');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pay_at_counter');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [justPlacedOrder, setJustPlacedOrder] = useState<Order | null>(null);
  const [billRequestedDone, setBillRequestedDone] = useState(false);

  // Order lookup state
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupOrderNumber, setLookupOrderNumber] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<Order | null>(null);

  // Inner drawer scroll state
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const [scrollInfo, setScrollInfo] = useState({
    progress: 0,
    canScroll: false,
    nearBottom: false,
    scrolled: false,
  });

  const updateScrollInfo = useCallback(() => {
    const el = scrollBodyRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
    const canScroll = maxScroll > 24;
    const progress = canScroll ? Math.min(1, Math.max(0, el.scrollTop / maxScroll)) : 0;
    setScrollInfo({
      progress,
      canScroll,
      scrolled: el.scrollTop > 120,
      nearBottom: el.scrollTop >= maxScroll - 80,
    });
  }, []);

  useEffect(() => {
    if (!isCartOpen) return;
    const id = window.requestAnimationFrame(updateScrollInfo);
    const timer = window.setTimeout(updateScrollInfo, 320);
    window.addEventListener('resize', updateScrollInfo);
    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(timer);
      window.removeEventListener('resize', updateScrollInfo);
    };
  }, [
    isCartOpen,
    cart.length,
    lookupOpen,
    justPlacedOrder,
    orders.length,
    orderType,
    updateScrollInfo,
  ]);

  const scrollDrawerTo = (edge: 'top' | 'bottom') => {
    const el = scrollBodyRef.current;
    if (!el) return;
    el.scrollTo({
      top: edge === 'top' ? 0 : el.scrollHeight,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    if (activeTable) {
      setOrderType('dine-in');
      setSelectedTableId(activeTable.id);
    }
  }, [activeTable]);

  useEffect(() => {
    if (orderType === 'takeaway') {
      setPaymentMethod('pay_at_counter');
    }
  }, [orderType]);

  useEffect(() => {
    if (!selectedTableId && tables.length > 0) {
      setSelectedTableId(tables[0].id);
    }
  }, [tables, selectedTableId]);

  const packagingFee = orderType === 'dine-in' || cart.length === 0 ? 0 : 15;
  const grandTotal = cartTotal + packagingFee;

  const livePlacedOrder = justPlacedOrder
    ? orders.find((o) => o.id === justPlacedOrder.id) || justPlacedOrder
    : null;

  const liveLookupOrder = lookupResult
    ? orders.find((o) => o.id === lookupResult.id) || lookupResult
    : null;

  const myTrackedOrders = orders.filter(
    (o) =>
      trackedOrderIds.includes(o.id) ||
      (activeTable && o.tableId === activeTable.id && o.status !== 'cancelled')
  );

  const unavailableCartItems = cart.filter((e) => {
    const matched = items.find((m) => m.id === e.menuItemId);
    return Boolean(matched && !matched.available);
  });
  const hasUnavailableItems = unavailableCartItems.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (hasUnavailableItems) {
      setErrorMsg('Remove out-of-stock dishes from your cart before placing the order.');
      return;
    }

    if (orderType === 'takeaway') {
      if (!customerName.trim() || customerName.trim().length < 2) {
        setErrorMsg('Please enter your name for your pickup order.');
        return;
      }
      const digits = customerPhone.replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(digits)) {
        setErrorMsg(
          'Please enter a valid 10-digit Indian mobile number to confirm.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const created = await placeOrder({
        type: orderType,
        source: orderType === 'dine-in' ? 'customer_qr' : 'customer_web',
        tableId: orderType === 'dine-in' ? selectedTableId : undefined,
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        pickupTime: orderType === 'takeaway' ? pickupTime.trim() : undefined,
        paymentMethod: orderType === 'dine-in' ? undefined : paymentMethod,
        notes: notes.trim() || undefined,
      });
      if (orderType === 'dine-in' && selectedTableId) {
        setActiveTableId(selectedTableId);
      }
      setJustPlacedOrder(created);
      setNotes('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    setLookupBusy(true);
    try {
      const found = await trackOnlineOrder(lookupOrderNumber, lookupPhone);
      setLookupResult(found);
    } catch (err) {
      setLookupError(
        err instanceof Error ? err.message : 'Could not locate that order.'
      );
    } finally {
      setLookupBusy(false);
    }
  };

  const handleWhatsAppShare = (order: Order) => {
    const lines = [
      `*Swad Sangwari – Order ${order.orderNumber}*`,
      order.tableLabel || order.tableId
        ? `${order.type === 'takeaway' ? 'Pickup Table' : 'Dine-In Table'}: ${
            order.tableLabel || order.tableId
          } (${getAreaLabel(
            getTableArea(
              tables.find((t) => t.id === order.tableId) || order.tableLabel
            )
          )})`
        : 'Type: Self Pickup',
      order.pickupTime ? `Pickup: ${order.pickupTime}` : '',
      ...order.items.map(
        (i) =>
          `• ${i.name}${i.portionLabel ? ` (${i.portionLabel})` : ''} × ${i.quantity} = ₹${
            i.price * i.quantity
          }`
      ),
      `*Total: ₹${order.total}*`,
      order.paymentMethod ? `Payment: ${PAYMENT_LABELS[order.paymentMethod]}` : '',
      order.notes ? `Notes: ${order.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const url = `https://wa.me/918103777209?text=${encodeURIComponent(lines)}`;
    window.location.href = url;
  };

  const handleRequestBill = async () => {
    const tId = activeTable?.id || selectedTableId;
    if (!tId) return;
    await requestTableBill(tId);
    setBillRequestedDone(true);
    setTimeout(() => setBillRequestedDone(false), 4000);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          key="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Online Order & Cart"
          onClick={() => setCartOpen(false)}
        >
          <motion.div
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-[100dvh] w-full max-w-full flex-col overflow-hidden border-l border-[var(--border)] bg-[var(--card)] text-[var(--card-foreground)] shadow-2xl sm:max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="relative shrink-0 flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[var(--primary)]" />
                <h2 className="font-display text-2xl font-semibold">
                  Your Order ({cartCount})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLookupOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>Track</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
                  aria-label="Close order drawer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {scrollInfo.canScroll && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] transition-transform duration-100"
                  style={{ transform: `scaleX(${scrollInfo.progress})` }}
                />
              )}
            </div>

            <div
              ref={scrollBodyRef}
              onScroll={updateScrollInfo}
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
              className="gold-scrollbar safe-bottom min-h-0 flex-1 overflow-y-auto overscroll-y-contain touch-pan-y scroll-smooth px-4 py-4 pb-16 space-y-6 sm:px-5 sm:py-5 sm:pb-16"
            >
              {/* Online Order Tracking Lookup */}
              {lookupOpen && (
                <div className="rounded-xl border border-[var(--primary)]/35 bg-[var(--background)] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                      Track Existing Online Order
                    </p>
                    <button
                      type="button"
                      onClick={() => setLookupOpen(false)}
                      className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    >
                      Close
                    </button>
                  </div>
                  <form onSubmit={handleTrackLookup} className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={lookupOrderNumber}
                        onChange={(e) => setLookupOrderNumber(e.target.value)}
                        placeholder="Order # (e.g. SS-101)"
                        className="field py-1.5 text-xs uppercase"
                      />
                      <input
                        type="tel"
                        value={lookupPhone}
                        onChange={(e) => setLookupPhone(e.target.value)}
                        placeholder="Last 4 digits phone"
                        className="field py-1.5 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={lookupBusy}
                      className="btn-gold-sm w-full py-2 text-xs"
                    >
                      {lookupBusy ? 'Checking…' : 'Check Live Status'}
                    </button>
                  </form>

                  {lookupError && (
                    <p className="text-xs text-rose-400">{lookupError}</p>
                  )}

                  {liveLookupOrder && (
                    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-xs space-y-1.5">
                      <div className="flex items-center justify-between font-semibold">
                        <span>{liveLookupOrder.orderNumber}</span>
                        <span className={STATUS_META[liveLookupOrder.status].colorClass}>
                          {STATUS_META[liveLookupOrder.status].label}
                        </span>
                      </div>
                      <p className="text-[var(--muted-foreground)]">
                        {liveLookupOrder.items
                          .map((i) => `${i.quantity}× ${i.name}`)
                          .join(', ')}
                      </p>
                      <p className="font-semibold text-[var(--primary)] tabular-nums">
                        Total: ₹{liveLookupOrder.total}
                      </p>
                      {liveLookupOrder.type === 'takeaway' && (
                        liveLookupOrder.tableLabel ? (
                          <p className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-1.5 text-xs font-semibold text-emerald-300">
                            Pick up from {liveLookupOrder.tableLabel} (
                            {getAreaLabel(
                              getTableArea(
                                tables.find((t) => t.id === liveLookupOrder.tableId) ||
                                  liveLookupOrder.tableLabel
                              )
                            )}
                            )
                          </p>
                        ) : (
                          <p className="text-[11px] text-[var(--muted-foreground)]">
                            Waiting for Admin to assign your pickup table.
                          </p>
                        )
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Just Placed Live Tracker */}
              {livePlacedOrder && (
                <div className="rounded-xl border border-[var(--primary)]/40 bg-[var(--background)] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-[var(--primary)]">
                        Live Order Tracker
                      </p>
                      <h3 className="font-display text-xl font-semibold">
                        {livePlacedOrder.orderNumber}
                        {livePlacedOrder.tableLabel
                          ? ` · ${
                              livePlacedOrder.type === 'takeaway'
                                ? 'Pickup at '
                                : ''
                            }${livePlacedOrder.tableLabel}`
                          : ' · Self Pickup'}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        STATUS_META[livePlacedOrder.status].colorClass
                      }`}
                    >
                      {STATUS_META[livePlacedOrder.status].label}
                    </span>
                  </div>

                  {/* Admin Pickup Table Instruction Banner */}
                  {livePlacedOrder.type === 'takeaway' &&
                    livePlacedOrder.status !== 'cancelled' && (
                      livePlacedOrder.tableLabel ? (
                        <div
                          className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                            livePlacedOrder.status === 'ready'
                              ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-200'
                              : 'border-[var(--primary)]/45 bg-[var(--primary)]/10 text-[var(--foreground)]'
                          }`}
                        >
                          <p className="font-semibold text-[13px]">
                            {livePlacedOrder.status === 'ready'
                              ? `Ready! Please pick up from ${livePlacedOrder.tableLabel}`
                              : `Assigned Pickup Table: ${livePlacedOrder.tableLabel}`}
                            <span className="ml-1.5 text-[11px] font-medium opacity-85">
                              (
                              {getAreaLabel(
                                getTableArea(
                                  tables.find((t) => t.id === livePlacedOrder.tableId) ||
                                    livePlacedOrder.tableLabel
                                )
                              )}
                              )
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] opacity-80">
                            {livePlacedOrder.status === 'ready'
                              ? 'Your order is placed on this table and ready to collect.'
                              : 'Wait here — we will mark it Ready as soon as it is placed on the table.'}
                          </p>
                        </div>
                      ) : (
                        <p className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-[11px] text-[var(--muted-foreground)]">
                          Our admin will assign your <strong className="text-[var(--foreground)]">Pickup Table</strong>{' '}
                          (Inside or Outside) and show it right here when ready.
                        </p>
                      )
                    )}

                  {/* 4-step progress indicator */}
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {(['pending', 'confirmed', 'preparing', 'ready'] as const).map(
                      (stepKey, idx) => {
                        const active =
                          STATUS_META[livePlacedOrder.status].step >= idx + 1;
                        return (
                          <div key={stepKey} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                active
                                  ? 'bg-[var(--primary)]'
                                  : 'bg-[var(--muted)]'
                              }`}
                            />
                            <p className="text-[11px] text-[var(--muted-foreground)] capitalize">
                              {stepKey === 'pending' ? 'Sent' : stepKey}
                            </p>
                          </div>
                        );
                      }
                    )}
                  </div>

                  <div className="border-t border-[var(--border)] pt-2.5 text-xs text-[var(--muted-foreground)] space-y-1">
                    {livePlacedOrder.items.map((item, idx) => (
                      <div
                        key={`${item.menuItemId}-${idx}`}
                        className="flex justify-between"
                      >
                        <span>
                          {item.quantity} × {item.name}
                          {item.portionLabel ? ` (${item.portionLabel})` : ''}
                        </span>
                        <span className="tabular-nums">
                          ₹{item.price * item.quantity}
                        </span>
                      </div>
                    ))}
                    {Boolean(livePlacedOrder.packagingFee) && (
                      <div className="flex justify-between text-[11px]">
                        <span>Eco Packaging</span>
                        <span className="tabular-nums">
                          ₹{livePlacedOrder.packagingFee}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1.5 font-semibold text-[var(--foreground)]">
                      <span>Total</span>
                      <span className="tabular-nums text-[var(--primary)]">
                        ₹{livePlacedOrder.total}
                      </span>
                    </div>
                    {livePlacedOrder.paymentMethod && (
                      <p className="pt-1 text-[11px] text-[var(--primary)]">
                        Payment: {PAYMENT_LABELS[livePlacedOrder.paymentMethod]}
                      </p>
                    )}
                  </div>

                  {livePlacedOrder.id.startsWith('ord_local_') && (
                    <p className="rounded-lg border border-amber-500/35 bg-amber-950/25 px-3 py-2 text-[11px] leading-relaxed text-amber-200/90">
                      Preview mode — saved on this device only. Tap{' '}
                      <strong>Send Copy on WhatsApp</strong> below so the kitchen
                      receives your order directly.
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleWhatsAppShare(livePlacedOrder)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        livePlacedOrder.id.startsWith('ord_local_')
                          ? 'bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90'
                          : 'border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--primary)]'
                      }`}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Send Copy on WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setJustPlacedOrder(null)}
                      className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] px-2 py-1"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {/* Empty Cart State */}
              {cart.length === 0 ? (
                <div className="py-8 text-center space-y-4">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--primary)]">
                    <UtensilsCrossed className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-display text-2xl font-semibold">
                      Your cart is empty
                    </p>
                    <p className="text-sm text-[var(--muted-foreground)]">
                      Add dishes and pick up from one of our 5 Pickup Tables
                      (4 Inside · 1 Outside), or order Dine-In.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      onNavigate(
                        activeTable ? `/menu?table=${activeTable.id}` : '/menu'
                      );
                    }}
                    className="btn-gold-sm"
                  >
                    Browse Full Menu
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--muted-foreground)]">
                        Selected Dishes
                      </span>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="inline-flex items-center gap-1 text-xs text-[var(--muted-foreground)] hover:text-[var(--destructive)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Clear</span>
                      </button>
                    </div>

                    {hasUnavailableItems && (
                      <div className="rounded-xl border border-rose-500/45 bg-rose-950/30 p-3 space-y-2">
                        <p className="text-xs font-semibold text-rose-200">
                          {unavailableCartItems.length === 1
                            ? `${unavailableCartItems[0].name} just went Out of Stock.`
                            : `${unavailableCartItems.length} dishes in your cart are currently Out of Stock.`}
                        </p>
                        <button
                          type="button"
                          onClick={removeUnavailableFromCart}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-900/40 px-2.5 py-1 text-xs font-semibold text-rose-100 hover:bg-rose-800/60 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove Unavailable Items</span>
                        </button>
                      </div>
                    )}

                    {cart.map((entry) => {
                      const matchedMenu = items.find(
                        (m) => m.id === entry.menuItemId
                      );
                      const isUnavailable = Boolean(matchedMenu && !matchedMenu.available);
                      const canSplitSoup =
                        !isUnavailable &&
                        (Boolean(entry.splitBowl) ||
                          (matchedMenu ? isSplittableSoup(matchedMenu) : false));
                      return (
                        <div
                          key={entry.key}
                          className={`flex flex-col gap-2.5 rounded-xl border bg-[var(--background)] p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 ${
                            isUnavailable
                              ? 'border-rose-500/45 opacity-80'
                              : 'border-[var(--border)]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="veg-mark" aria-hidden="true">
                                <span />
                              </span>
                              <p
                                className={`truncate text-sm font-semibold ${
                                  isUnavailable ? 'line-through text-[var(--muted-foreground)]' : ''
                                }`}
                              >
                                {entry.name}
                              </p>
                              {isUnavailable && (
                                <span className="shrink-0 rounded border border-rose-500/40 bg-rose-950/40 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                                  Out of Stock
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                              {entry.portionLabel ? `${entry.portionLabel} · ` : ''}₹
                              {entry.price} each
                            </p>
                            {canSplitSoup && (
                              <button
                                type="button"
                                onClick={() => toggleCartSoupSplit(entry.key)}
                                className={`mt-1.5 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                                  entry.splitBowl
                                    ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
                                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
                                }`}
                              >
                                <span>
                                  {entry.splitBowl
                                    ? '✓ 2 Bowls (1/2 · +₹20) — Tap for 1 Bowl'
                                    : entry.quantity > 1
                                      ? '+ Extra Bowl to Divide (+₹20/soup)'
                                      : '+ Divide into 2 Bowls (+₹20)'}
                                </span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-3 shrink-0 sm:justify-end">
                            <div className="qty-pill">
                              <button
                                type="button"
                                onClick={() => setCartQty(entry.key, entry.quantity - 1)}
                                aria-label={`Decrease ${entry.name}`}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                disabled={isUnavailable}
                                onClick={() => setCartQty(entry.key, entry.quantity + 1)}
                                aria-label={`Increase ${entry.name}`}
                                className="disabled:opacity-35 disabled:cursor-not-allowed"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="w-14 text-right text-sm font-semibold text-[var(--primary)] tabular-nums">
                              ₹{entry.price * entry.quantity}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Order Placement Form */}
                  <form
                    onSubmit={handleSubmit}
                    className="space-y-4 border-t border-[var(--border)] pt-4"
                  >
                    <div>
                      <label className="mb-2 block text-xs font-medium text-[var(--muted-foreground)]">
                        Order Mode
                      </label>
                      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-1">
                        {(
                          [
                            { id: 'takeaway', label: 'Pickup Table' },
                            { id: 'dine-in', label: 'Dine-In' },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setOrderType(mode.id)}
                            className={`rounded-lg py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                              orderType === mode.id
                                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {orderType === 'dine-in' ? (() => {
                      const { inside, outside } = partitionTables(tables);
                      const renderTableOption = (t: (typeof tables)[number]) => {
                        const isSelected = selectedTableId === t.id;
                        const isBusy = t.status !== 'available';
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setSelectedTableId(t.id)}
                            className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                              isSelected
                                ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--foreground)]'
                                : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[var(--primary)]/50 hover:text-[var(--foreground)]'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-1.5">
                              <span className="text-xs font-bold text-[var(--foreground)] truncate">
                                {t.label}
                              </span>
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${
                                  isBusy ? 'bg-amber-400' : 'bg-emerald-400'
                                }`}
                                title={isBusy ? 'Active order' : 'Available'}
                              />
                            </div>
                            <span className="mt-0.5 text-[11px] opacity-80">
                              {t.zone} · {t.capacity} seats
                            </span>
                          </button>
                        );
                      };
                      return (
                        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-3">
                          <p className="text-xs font-semibold text-[var(--foreground)]">
                            Choose Your Dine-In Table
                          </p>
                          <div>
                            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--primary)]">
                              Inside Restaurant ({inside.length})
                            </p>
                            <div className="grid grid-cols-2 gap-1.5">
                              {inside.map(renderTableOption)}
                            </div>
                          </div>
                          {outside.length > 0 && (
                            <div className="border-t border-[var(--border)] pt-2.5">
                              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                                Outside Restaurant ({outside.length})
                              </p>
                              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {outside.map(renderTableOption)}
                              </div>
                            </div>
                          )}
                          <p className="text-[11px] text-[var(--muted-foreground)]">
                            Your order goes straight to the kitchen for your table — no packaging fee.
                          </p>
                        </div>
                      );
                    })() : (
                      <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/8 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--foreground)]/90">
                        After you place your order, our <strong className="text-[var(--primary)]">admin will assign your Pickup Table</strong>{' '}
                        (4 Inside or 1 Outside) and instruct you live in your order tracker.
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="cart-name"
                          className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]"
                        >
                          Your Name {orderType === 'dine-in' ? '(Optional)' : '*'}
                        </label>
                        <input
                          id="cart-name"
                          type="text"
                          required={orderType !== 'dine-in'}
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Aarav"
                          className="field"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="cart-phone"
                          className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]"
                        >
                          Mobile Number {orderType === 'dine-in' ? '(Optional)' : '*'}
                        </label>
                        <input
                          id="cart-phone"
                          type="tel"
                          required={orderType !== 'dine-in'}
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="10-digit mobile"
                          className="field"
                        />
                      </div>
                    </div>

                    {orderType === 'takeaway' && (
                      <div>
                        <label
                          htmlFor="cart-pickup-time"
                          className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]"
                        >
                          Preferred Pickup Time
                        </label>
                        <select
                          id="cart-pickup-time"
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          className="field"
                        >
                          <option value="In 20 mins">In 20 mins</option>
                          <option value="In 30 mins">In 30 mins</option>
                          <option value="In 45 mins">In 45 mins</option>
                          <option value="In 1 hour">In 1 hour</option>
                        </select>
                      </div>
                    )}

                    {orderType === 'takeaway' && (
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">
                          Payment Option
                        </label>
                        <div className="rounded-xl border border-[var(--primary)]/35 bg-[var(--primary)]/10 px-3 py-2 text-xs font-semibold text-[var(--primary)]">
                          Pay via UPI or Cash at Pickup Counter
                        </div>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="cart-notes"
                        className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]"
                      >
                        Cooking Instructions (Optional)
                      </label>
                      <input
                        id="cart-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Less spicy, Jain preparation, extra butter..."
                        className="field"
                      />
                    </div>

                    {errorMsg && (
                      <p className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs text-rose-200 leading-relaxed">
                        {errorMsg}
                      </p>
                    )}

                    {/* Breakdown + Submit */}
                    <div className="border-t border-[var(--border)] pt-3 space-y-2.5">
                      <div className="space-y-1 text-xs text-[var(--muted-foreground)]">
                        <div className="flex justify-between">
                          <span>Items Subtotal</span>
                          <span className="tabular-nums">₹{cartTotal}</span>
                        </div>
                        {packagingFee > 0 && (
                          <div className="flex justify-between">
                            <span>Eco Packaging</span>
                            <span className="tabular-nums">₹{packagingFee}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-base font-semibold pt-1">
                        <span>Total Payable</span>
                        <span className="font-display text-2xl text-[var(--primary)] tabular-nums">
                          ₹{grandTotal}
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting || hasUnavailableItems}
                        className="btn-gold w-full disabled:opacity-50"
                      >
                        <ChefHat className="h-4 w-4" />
                        <span>
                          {submitting
                            ? 'Sending to Kitchen…'
                            : orderType === 'takeaway'
                            ? `Place Pickup Order · ₹${grandTotal}`
                            : (() => {
                                const sel = tables.find((t) => t.id === selectedTableId);
                                const zoneTag = sel ? ` (${getAreaLabel(getTableArea(sel))})` : '';
                                return `Dine-In · ${sel?.label || selectedTableId}${zoneTag} · ₹${grandTotal}`;
                              })()}
                        </span>
                      </button>
                    </div>
                  </form>
                </>
              )}

              {/* Active Table / Session Orders */}
              {myTrackedOrders.length > 0 && (
                <div className="border-t border-[var(--border)] pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      Your Active Orders
                    </h3>
                    {activeTable && (
                      <button
                        type="button"
                        onClick={handleRequestBill}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        <span>
                          {billRequestedDone || activeTable.status === 'bill_requested'
                            ? 'Bill Requested'
                            : 'Request Table Bill'}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {myTrackedOrders.slice(0, 4).map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[var(--foreground)]">
                            {ord.orderNumber}
                            {ord.tableLabel ? ` · ${ord.tableLabel}` : ' · Pickup'}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[var(--muted-foreground)]">
                            {ord.status === 'ready' || ord.status === 'served' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 text-[var(--primary)]" />
                            )}
                            <span className={STATUS_META[ord.status].colorClass}>
                              {STATUS_META[ord.status].label}
                            </span>
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums text-[var(--primary)]">
                          ₹{ord.total}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {scrollInfo.canScroll && (
              <button
                type="button"
                onClick={() => scrollDrawerTo(scrollInfo.nearBottom ? 'top' : 'bottom')}
                aria-label={scrollInfo.nearBottom ? 'Scroll to top of cart' : 'Scroll down to checkout'}
                className="absolute right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-10 inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--primary)]/55 bg-[var(--card)]/95 px-3 py-1.5 text-xs font-semibold text-[var(--primary)] shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] sm:right-5"
              >
                {scrollInfo.nearBottom ? (
                  <>
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>Top</span>
                  </>
                ) : (
                  <>
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>{cart.length > 0 ? 'Checkout' : 'Scroll'}</span>
                  </>
                )}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
