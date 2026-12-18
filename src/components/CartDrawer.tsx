import {
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Receipt,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type { Order, OrderStatus, OrderType, PaymentMethod } from '../types.ts';
import { isSplittableSoup } from '../utils/soupSplit.ts';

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
    label: 'Ready for Dispatch / Pickup',
    step: 4,
    colorClass: 'text-emerald-400',
  },
  served: {
    label: 'Completed / Delivered',
    step: 5,
    colorClass: 'text-emerald-400',
  },
  cancelled: {
    label: 'Cancelled',
    step: 0,
    colorClass: 'text-rose-400',
  },
};

const DELIVERY_ZONES = [
  'Sector 28 · Nawagaon (15–25 mins)',
  'Sector 27 / Sector 29 (20–30 mins)',
  'Atal Nagar / Mantralaya (25–35 mins)',
  'Other Nava Raipur Sector (30–40 mins)',
];

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  upi_on_delivery: 'UPI on Delivery',
  cash_on_delivery: 'Cash on Delivery',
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
    hotelPolicy,
    hotelProof,
    hotelVerified,
    verifyDiningCode,
    verifyHotelGps,
    trackOnlineOrder,
  } = useRestaurant();

  const [orderType, setOrderType] = useState<OrderType>(
    activeTable ? 'dine-in' : 'delivery'
  );
  const [selectedTableId, setSelectedTableId] = useState<string>(
    activeTable?.id || tables[0]?.id || 'T1'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupTime, setPickupTime] = useState('In 25 mins');
  const [deliveryZone, setDeliveryZone] = useState(DELIVERY_ZONES[0]);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi_on_delivery');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [justPlacedOrder, setJustPlacedOrder] = useState<Order | null>(null);
  const [billRequestedDone, setBillRequestedDone] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [verifyingPresence, setVerifyingPresence] = useState(false);
  const [presenceError, setPresenceError] = useState('');

  // Order lookup state
  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupOrderNumber, setLookupOrderNumber] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<Order | null>(null);

  useEffect(() => {
    if (activeTable) {
      setOrderType('dine-in');
      setSelectedTableId(activeTable.id);
    }
  }, [activeTable]);

  useEffect(() => {
    if (orderType === 'takeaway') {
      setPaymentMethod('pay_at_counter');
    } else if (orderType === 'delivery' && paymentMethod === 'pay_at_counter') {
      setPaymentMethod('upi_on_delivery');
    }
  }, [orderType, paymentMethod]);

  useEffect(() => {
    if (!selectedTableId && tables.length > 0) {
      setSelectedTableId(tables[0].id);
    }
  }, [tables, selectedTableId]);

  const packagingFee = orderType === 'dine-in' || cart.length === 0 ? 0 : 15;
  const deliveryFee =
    orderType === 'delivery' && cart.length > 0 ? (cartTotal >= 299 ? 0 : 30) : 0;
  const grandTotal = cartTotal + packagingFee + deliveryFee;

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

    if (orderType === 'takeaway' || orderType === 'delivery') {
      if (!customerName.trim() || customerName.trim().length < 2) {
        setErrorMsg('Please enter your name for your online order.');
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

    if (orderType === 'delivery' && (!address.trim() || address.trim().length < 8)) {
      setErrorMsg('Please enter your complete Nava Raipur delivery address.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await placeOrder({
        type: orderType,
        source: orderType === 'dine-in' ? 'customer_qr' : 'customer_web',
        tableId: orderType === 'dine-in' ? selectedTableId : undefined,
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        address: orderType === 'delivery' ? address.trim() : undefined,
        deliveryZone: orderType === 'delivery' ? deliveryZone : undefined,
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
      order.type === 'dine-in'
        ? `Table: ${order.tableLabel || order.tableId}`
        : `Type: ${order.type === 'takeaway' ? 'Express Pickup' : 'Home Delivery'}`,
      order.address ? `Address: ${order.address} (${order.deliveryZone || 'Nava Raipur'})` : '',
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

  const handleVerifyCode = async () => {
    if (!codeInput.trim()) {
      setPresenceError('Enter the 4-digit code printed on your table card.');
      return;
    }
    setVerifyingPresence(true);
    setPresenceError('');
    setErrorMsg('');
    try {
      await verifyDiningCode(codeInput.trim());
      setCodeInput('');
    } catch (err) {
      setPresenceError(
        err instanceof Error ? err.message : 'Incorrect table code.'
      );
    } finally {
      setVerifyingPresence(false);
    }
  };

  const handleVerifyGps = async () => {
    setVerifyingPresence(true);
    setPresenceError('');
    setErrorMsg('');
    try {
      await verifyHotelGps();
    } catch (err) {
      setPresenceError(
        err instanceof Error ? err.message : 'Location check failed.'
      );
    } finally {
      setVerifyingPresence(false);
    }
  };

  const needsInHotelVerification =
    !hotelVerified &&
    ((orderType === 'dine-in' && hotelPolicy.inHotelOnlyMode) ||
      ((orderType === 'takeaway' || orderType === 'delivery') &&
        !hotelPolicy.allowOnlineTakeawayDelivery));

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
            className="flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--card)] text-[var(--card-foreground)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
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
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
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
                          ? ` · ${livePlacedOrder.tableLabel}`
                          : livePlacedOrder.type === 'delivery'
                            ? ' · Home Delivery'
                            : ' · Express Pickup'}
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
                    {livePlacedOrder.type === 'delivery' && (
                      <div className="flex justify-between text-[11px]">
                        <span>Delivery Charge</span>
                        <span className="tabular-nums">
                          {livePlacedOrder.deliveryFee
                            ? `₹${livePlacedOrder.deliveryFee}`
                            : 'Free'}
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

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleWhatsAppShare(livePlacedOrder)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] hover:border-[var(--primary)]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[var(--primary)]" />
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
                      Add dishes to order online for Home Delivery, Express
                      Pickup, or Dine-In table service.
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
                  {/* Free Delivery Incentive Strip */}
                  {orderType === 'delivery' && (
                    <div className="flex items-center gap-2.5 rounded-xl border border-[var(--primary)]/30 bg-[var(--background)] px-3.5 py-2.5 text-xs">
                      <Truck className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                      {cartTotal >= 299 ? (
                        <span className="font-semibold text-emerald-400">
                          Free Home Delivery unlocked across Nava Raipur!
                        </span>
                      ) : (
                        <span className="text-[var(--muted-foreground)]">
                          Add{' '}
                          <strong className="text-[var(--primary)] tabular-nums">
                            ₹{299 - cartTotal}
                          </strong>{' '}
                          more for <strong>Free Delivery</strong> (saves ₹30)
                        </span>
                      )}
                    </div>
                  )}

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
                          className={`flex items-center justify-between gap-3 rounded-xl border bg-[var(--background)] p-3 ${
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

                          <div className="flex items-center gap-3 shrink-0">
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
                      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-1">
                        {(
                          [
                            { id: 'delivery', label: 'Delivery' },
                            { id: 'takeaway', label: 'Self Pickup' },
                            { id: 'dine-in', label: 'Dine-In QR' },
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

                    {orderType === 'dine-in' && (
                      <div>
                        <label
                          htmlFor="cart-table-select"
                          className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]"
                        >
                          Select Your Table
                        </label>
                        <select
                          id="cart-table-select"
                          value={selectedTableId}
                          onChange={(e) => setSelectedTableId(e.target.value)}
                          className="field"
                        >
                          {tables.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.label} · {t.zone} ({t.capacity} seats)
                            </option>
                          ))}
                        </select>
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
                          Preferred Pickup Time (Sector 28 Counter)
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

                    {orderType === 'delivery' && (
                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor="cart-zone"
                            className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]"
                          >
                            Nava Raipur Delivery Area
                          </label>
                          <select
                            id="cart-zone"
                            value={deliveryZone}
                            onChange={(e) => setDeliveryZone(e.target.value)}
                            className="field"
                          >
                            {DELIVERY_ZONES.map((z) => (
                              <option key={z} value={z}>
                                {z}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="cart-address"
                            className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]"
                          >
                            Full Delivery Address *
                          </label>
                          <textarea
                            id="cart-address"
                            rows={2}
                            required
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="House / Flat No., Tower, Sector, Landmark..."
                            className="field"
                          />
                        </div>
                      </div>
                    )}

                    {orderType !== 'dine-in' && (
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[var(--muted-foreground)]">
                          Payment Option
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {orderType === 'delivery' ? (
                            <>
                              {(
                                [
                                  ['upi_on_delivery', 'UPI on Delivery'],
                                  ['cash_on_delivery', 'Cash on Delivery'],
                                ] as const
                              ).map(([val, label]) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => setPaymentMethod(val)}
                                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                                    paymentMethod === val
                                      ? 'border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]'
                                      : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]'
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </>
                          ) : (
                            <div className="col-span-2 rounded-xl border border-[var(--primary)]/35 bg-[var(--primary)]/10 px-3 py-2 text-xs font-semibold text-[var(--primary)]">
                              Pay via UPI or Cash at Pickup Counter
                            </div>
                          )}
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

                    {/* In-Hotel Verification Guard Banner (Applies for Dine-In QR or if staff disables online ordering) */}
                    {hotelVerified ? (
                      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/25 px-3.5 py-2.5 text-xs text-emerald-300">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                        <span>
                          In-Hotel Presence Verified (
                          {hotelProof?.label || 'Seated Guest'})
                        </span>
                      </div>
                    ) : needsInHotelVerification ? (
                      <div className="rounded-xl border border-amber-500/45 bg-amber-950/25 p-3.5 space-y-3">
                        <div className="flex items-start gap-2.5">
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                          <div className="text-xs">
                            <p className="font-semibold text-amber-200">
                              In-Hotel Verification Required for Dine-In Tables
                            </p>
                            <p className="mt-0.5 text-amber-100/80 leading-relaxed">
                              Ordering from outside? Switch to{' '}
                              <button
                                type="button"
                                onClick={() => setOrderType('delivery')}
                                className="font-semibold underline text-[var(--primary)]"
                              >
                                Home Delivery
                              </button>{' '}
                              or{' '}
                              <button
                                type="button"
                                onClick={() => setOrderType('takeaway')}
                                className="font-semibold underline text-[var(--primary)]"
                              >
                                Self Pickup
                              </button>
                              , or verify your table presence below.
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={handleVerifyGps}
                            disabled={verifyingPresence}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--primary)]/50 bg-[var(--background)] px-3 py-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors disabled:opacity-50"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>
                              {verifyingPresence
                                ? 'Checking Location…'
                                : 'Verify I’m at the Hotel (GPS)'}
                            </span>
                          </button>

                          <div className="flex gap-1.5">
                            <input
                              type="password"
                              inputMode="numeric"
                              maxLength={6}
                              value={codeInput}
                              onChange={(e) => {
                                setCodeInput(
                                  e.target.value.replace(/\D/g, '').slice(0, 6)
                                );
                                setPresenceError('');
                              }}
                              placeholder="Table card code (4 digits)"
                              className="field py-1.5 text-xs"
                            />
                            <button
                              type="button"
                              onClick={handleVerifyCode}
                              disabled={verifyingPresence}
                              className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] disabled:opacity-50"
                            >
                              Verify
                            </button>
                          </div>
                        </div>

                        {presenceError && (
                          <p className="text-xs text-rose-300 leading-relaxed">
                            {presenceError}
                          </p>
                        )}
                      </div>
                    ) : null}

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
                        {orderType === 'delivery' && (
                          <div className="flex justify-between">
                            <span>Delivery Charge</span>
                            <span
                              className={`tabular-nums ${
                                deliveryFee === 0 ? 'font-semibold text-emerald-400' : ''
                              }`}
                            >
                              {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                            </span>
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
                            : orderType === 'dine-in'
                            ? `Place Order · ${
                                tables.find((t) => t.id === selectedTableId)?.label ||
                                selectedTableId
                              }`
                            : orderType === 'takeaway'
                            ? `Place Pickup Order · ₹${grandTotal}`
                            : `Place Delivery Order · ₹${grandTotal}`}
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
                            {ord.tableLabel
                              ? ` · ${ord.tableLabel}`
                              : ord.type === 'delivery'
                                ? ' · Delivery'
                                : ' · Pickup'}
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
