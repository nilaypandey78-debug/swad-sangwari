import {
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type { Order, OrderStatus, OrderType } from '../types.ts';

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
    label: 'Ready to Serve',
    step: 4,
    colorClass: 'text-emerald-400',
  },
  served: {
    label: 'Served',
    step: 5,
    colorClass: 'text-emerald-400',
  },
  cancelled: {
    label: 'Cancelled',
    step: 0,
    colorClass: 'text-rose-400',
  },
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
    setCartQty,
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
  } = useRestaurant();

  const [orderType, setOrderType] = useState<OrderType>(
    activeTable ? 'dine-in' : 'dine-in'
  );
  const [selectedTableId, setSelectedTableId] = useState<string>(
    activeTable?.id || tables[0]?.id || 'T1'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupTime, setPickupTime] = useState('In 25 mins');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [justPlacedOrder, setJustPlacedOrder] = useState<Order | null>(null);
  const [billRequestedDone, setBillRequestedDone] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [verifyingPresence, setVerifyingPresence] = useState(false);
  const [presenceError, setPresenceError] = useState('');

  useEffect(() => {
    if (activeTable) {
      setOrderType('dine-in');
      setSelectedTableId(activeTable.id);
    }
  }, [activeTable]);

  useEffect(() => {
    if (!selectedTableId && tables.length > 0) {
      setSelectedTableId(tables[0].id);
    }
  }, [tables, selectedTableId]);

  const livePlacedOrder = justPlacedOrder
    ? orders.find((o) => o.id === justPlacedOrder.id) || justPlacedOrder
    : null;

  const myTrackedOrders = orders.filter(
    (o) =>
      trackedOrderIds.includes(o.id) ||
      (activeTable && o.tableId === activeTable.id && o.status !== 'cancelled')
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (orderType === 'takeaway' && !customerName.trim()) {
      setErrorMsg('Please enter your name for pickup.');
      return;
    }
    if (orderType === 'delivery' && (!customerName.trim() || !address.trim())) {
      setErrorMsg('Please enter your name and Nava Raipur delivery address.');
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
        pickupTime: orderType === 'takeaway' ? pickupTime.trim() : undefined,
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

  const handleWhatsAppShare = (order: Order) => {
    const lines = [
      `*Swad Sangwari – Order ${order.orderNumber}*`,
      order.type === 'dine-in'
        ? `Table: ${order.tableLabel || order.tableId}`
        : `Type: ${order.type === 'takeaway' ? 'Self Pickup' : 'Home Delivery'}`,
      ...order.items.map(
        (i) =>
          `• ${i.name}${i.portionLabel ? ` (${i.portionLabel})` : ''} × ${i.quantity} = ₹${
            i.price * i.quantity
          }`
      ),
      `*Total: ₹${order.total}*`,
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
          aria-label="Your Order"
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
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
            aria-label="Close order drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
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
                      : ''}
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
                <div className="flex justify-between pt-1.5 font-semibold text-[var(--foreground)]">
                  <span>Total</span>
                  <span className="tabular-nums text-[var(--primary)]">
                    ₹{livePlacedOrder.total}
                  </span>
                </div>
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
                  Add dishes from the menu to place a table, pickup, or delivery order.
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
                Explore Menu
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

                {cart.map((entry) => (
                  <div
                    key={entry.key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="veg-mark" aria-hidden="true">
                          <span />
                        </span>
                        <p className="truncate text-sm font-semibold">
                          {entry.name}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                        {entry.portionLabel ? `${entry.portionLabel} · ` : ''}₹
                        {entry.price} each
                      </p>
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
                          onClick={() => setCartQty(entry.key, entry.quantity + 1)}
                          aria-label={`Increase ${entry.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="w-14 text-right text-sm font-semibold text-[var(--primary)] tabular-nums">
                        ₹{entry.price * entry.quantity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Placement Form */}
              <form onSubmit={handleSubmit} className="space-y-4 border-t border-[var(--border)] pt-4">
                <div>
                  <label className="mb-2 block text-xs font-medium text-[var(--muted-foreground)]">
                    Order Mode
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-1">
                    {(
                      [
                        { id: 'dine-in', label: 'Dine-In QR' },
                        { id: 'takeaway', label: 'Pickup' },
                        { id: 'delivery', label: 'Delivery' },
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
                      Mobile Number
                    </label>
                    <input
                      id="cart-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98..."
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

                {orderType === 'delivery' && (
                  <div>
                    <label
                      htmlFor="cart-address"
                      className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]"
                    >
                      Delivery Address (Nava Raipur) *
                    </label>
                    <textarea
                      id="cart-address"
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Sector, House/Flat No., Landmark..."
                      className="field"
                    />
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

                {/* In-Hotel Verification Guard Banner */}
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
                          In-Hotel Verification Required
                        </p>
                        <p className="mt-0.5 text-amber-100/80 leading-relaxed">
                          To stop fake online fun orders, we only take orders
                          from guests physically inside Swad Sangwari. Scan your
                          table QR tent, verify GPS, or enter the table card
                          code.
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
                            setCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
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

                <div className="border-t border-[var(--border)] pt-3 space-y-3">
                  <div className="flex items-center justify-between text-base font-semibold">
                    <span>Order Total</span>
                    <span className="font-display text-2xl text-[var(--primary)] tabular-nums">
                      ₹{cartTotal}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-gold w-full"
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
                        ? 'Confirm Pickup Order'
                        : 'Confirm Delivery Order'}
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
                  Active Orders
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
                        {ord.tableLabel ? ` · ${ord.tableLabel}` : ''}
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
