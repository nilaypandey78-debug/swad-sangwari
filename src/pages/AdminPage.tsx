import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Gamepad2,
  LayoutGrid,
  Lock,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Trophy,
  UserCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  downloadAllTablesQrSheetPng,
  downloadPrintableTableCardPng,
  downloadTableQrPng,
  QrCodeGraphic,
} from '../components/QrCodeGraphic.tsx';
import { WaiterOrderPad } from '../components/WaiterOrderPad.tsx';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type {
  MenuItem,
  Order,
  OrderSource,
  OrderStatus,
  OrderType,
  TableInfo,
  TableStatus,
} from '../types.ts';
import {
  getAreaLabel,
  getTableArea,
  INSIDE_ZONE_LABEL,
  OUTSIDE_ZONE_LABEL,
  partitionTables,
  type TableArea,
} from '../utils/tableZones.ts';

type AdminTab = 'orders' | 'waiter' | 'tables' | 'menu' | 'community';

interface AdminPageProps {
  onNavigate: (path: string) => void;
  initialTab?: AdminTab;
  onLock?: () => void;
}

const ORDER_STATUS_INFO: Record<
  OrderStatus,
  { label: string; badgeClass: string; nextLabel?: string; nextStatus?: OrderStatus }
> = {
  pending: {
    label: 'Pending',
    badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    nextLabel: 'Confirm Order',
    nextStatus: 'confirmed',
  },
  confirmed: {
    label: 'Confirmed',
    badgeClass: 'border-[var(--primary)]/40 bg-[var(--primary)]/10 text-[var(--primary)]',
    nextLabel: 'Start Preparing',
    nextStatus: 'preparing',
  },
  preparing: {
    label: 'Preparing',
    badgeClass: 'border-orange-400/40 bg-orange-500/10 text-orange-300',
    nextLabel: 'Mark Ready',
    nextStatus: 'ready',
  },
  ready: {
    label: 'Ready to Serve',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    nextLabel: 'Mark Served',
    nextStatus: 'served',
  },
  served: {
    label: 'Served',
    badgeClass: 'border-emerald-700/40 bg-emerald-950/30 text-emerald-400',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-300',
  },
};

const TABLE_STATUS_INFO: Record<
  TableStatus,
  { label: string; cardClass: string; textClass: string }
> = {
  available: {
    label: 'Available',
    cardClass: 'border-[var(--border)] bg-[var(--card)]',
    textClass: 'text-emerald-400',
  },
  occupied: {
    label: 'Occupied',
    cardClass: 'border-sky-500/40 bg-sky-950/20',
    textClass: 'text-sky-300',
  },
  ordering: {
    label: 'New Order Pending',
    cardClass: 'border-amber-500/50 bg-amber-950/25',
    textClass: 'text-amber-300',
  },
  preparing: {
    label: 'Kitchen Preparing',
    cardClass: 'border-orange-500/50 bg-orange-950/25',
    textClass: 'text-orange-300',
  },
  ready: {
    label: 'Food Ready',
    cardClass: 'border-emerald-500/60 bg-emerald-950/30',
    textClass: 'text-emerald-300',
  },
  bill_requested: {
    label: 'Bill Requested',
    cardClass: 'border-rose-500/60 bg-rose-950/30',
    textClass: 'text-rose-300',
  },
};

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m ago`;
}

export function AdminPage({
  onNavigate,
  initialTab = 'orders',
  onLock,
}: AdminPageProps) {
  const {
    connected,
    categories,
    items,
    tables,
    orders,
    updateOrderStatus,
    assignOrderTable,
    updateTable,
    createTable,
    deleteTable,
    createMenuItem,
    updateMenuItem,
    bulkUpdateStock,
    deleteMenuItem,
    reviews,
    leaderboard,
    deleteReview,
    resetLeaderboard,
  } = useRestaurant();

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [waiterPrefillTableId, setWaiterPrefillTableId] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Orders filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<'active' | 'all' | OrderStatus>('active');
  const [orderTypeFilter, setOrderTypeFilter] = useState<'all' | OrderType>('all');
  const [orderSourceFilter, setOrderSourceFilter] = useState<'all' | OrderSource>('all');
  const [orderAreaFilter, setOrderAreaFilter] = useState<'all' | TableArea>('all');
  const [orderSearch, setOrderSearch] = useState('');

  // Table & QR modals
  const [qrModalTable, setQrModalTable] = useState<TableInfo | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [showAddTable, setShowAddTable] = useState(false);
  const [newTableLabel, setNewTableLabel] = useState('');
  const [newTableSeats, setNewTableSeats] = useState('4');
  const [newTableZone, setNewTableZone] = useState<string>(INSIDE_ZONE_LABEL);
  const [editingTable, setEditingTable] = useState<TableInfo | null>(null);
  const [editTableLabel, setEditTableLabel] = useState('');
  const [editTableSeats, setEditTableSeats] = useState('4');
  const [editTableZone, setEditTableZone] = useState<string>(INSIDE_ZONE_LABEL);
  const [printTableScope, setPrintTableScope] = useState<'all' | string | null>(
    null
  );
  const [qrDownloadingId, setQrDownloadingId] = useState<string | null>(null);
  const [assigningOrderId, setAssigningOrderId] = useState<string | null>(null);
  const [assignError, setAssignError] = useState('');

  // Menu manager state
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState('all');
  const [menuStockFilter, setMenuStockFilter] = useState<'all' | 'in' | 'out'>('all');
  const [stockBusy, setStockBusy] = useState(false);
  const [stockUpdatingId, setStockUpdatingId] = useState<string | null>(null);
  const [stockError, setStockError] = useState('');
  const [stockAuthExpired, setStockAuthExpired] = useState(false);
  const [stockNotice, setStockNotice] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showAddDish, setShowAddDish] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Dish form state
  const [dishName, setDishName] = useState('');
  const [dishCatId, setDishCatId] = useState(categories[0]?.id || 'rice');
  const [dishPrice1, setDishPrice1] = useState('');
  const [dishPrice2, setDishPrice2] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPopular, setDishPopular] = useState(false);
  const [dishFormError, setDishFormError] = useState('');

  // KPI metrics
  const metrics = useMemo(() => {
    const activeOrders = orders.filter(
      (o) => !['served', 'cancelled'].includes(o.status)
    );
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const occupiedTables = tables.filter((t) => t.status !== 'available').length;
    const revenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const availableDishes = items.filter((i) => i.available).length;
    return {
      activeCount: activeOrders.length,
      pendingCount,
      occupiedTables,
      revenue,
      availableDishes,
    };
  }, [orders, tables, items]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter === 'active') {
        if (['served', 'cancelled'].includes(o.status)) return false;
      } else if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) {
        return false;
      }
      if (orderTypeFilter !== 'all' && o.type !== orderTypeFilter) {
        return false;
      }
      if (orderSourceFilter !== 'all' && (o.source || 'customer_web') !== orderSourceFilter) {
        return false;
      }
      if (orderAreaFilter !== 'all') {
        if (!o.tableId && !o.tableLabel) return false;
        const tbl = tables.find((t) => t.id === o.tableId);
        const area = getTableArea(tbl || o.tableLabel);
        if (area !== orderAreaFilter) return false;
      }
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.tableLabel && o.tableLabel.toLowerCase().includes(q)) ||
        (o.waiterName && o.waiterName.toLowerCase().includes(q)) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, orderStatusFilter, orderTypeFilter, orderSourceFilter, orderAreaFilter, orderSearch, tables]);

  const outOfStockItems = useMemo(
    () => items.filter((item) => !item.available),
    [items]
  );

  const handleToggleItemStock = async (item: MenuItem, nextAvailable: boolean) => {
    setStockUpdatingId(item.id);
    setStockError('');
    setStockAuthExpired(false);
    setStockNotice('');
    try {
      await updateMenuItem(item.id, { available: nextAvailable });
      setStockNotice(
        `${item.name} marked ${nextAvailable ? 'In Stock' : 'Out of Stock'}.`
      );
      window.setTimeout(() => setStockNotice(''), 2500);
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

  const handleBulkStock = async (opts: {
    available: boolean;
    categoryId?: string;
    ids?: string[];
  }) => {
    setStockBusy(true);
    setStockError('');
    setStockAuthExpired(false);
    setStockNotice('');
    try {
      const count = await bulkUpdateStock(opts);
      setStockNotice(
        count > 0
          ? `${count} dish${count === 1 ? '' : 'es'} marked ${opts.available ? 'In Stock' : 'Out of Stock'}.`
          : `All matching dishes are already ${opts.available ? 'In Stock' : 'Out of Stock'}.`
      );
      window.setTimeout(() => setStockNotice(''), 2500);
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
      setStockBusy(false);
    }
  };

  const filteredMenuItems = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (menuCatFilter !== 'all' && item.categoryId !== menuCatFilter) {
        return false;
      }
      if (menuStockFilter === 'in' && !item.available) return false;
      if (menuStockFilter === 'out' && item.available) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q)
      );
    });
  }, [items, menuSearch, menuCatFilter, menuStockFilter]);

  const getTableQrUrl = (tableId: string) => {
    if (typeof window === 'undefined') return `/menu?table=${tableId}`;
    return `${window.location.origin}/menu?table=${tableId}`;
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const openAddDishModal = () => {
    setDishName('');
    setDishCatId(categories[0]?.id || 'rice');
    setDishPrice1('');
    setDishPrice2('');
    setDishDesc('');
    setDishPopular(false);
    setDishFormError('');
    setShowAddDish(true);
  };

  const openEditDishModal = (item: MenuItem) => {
    setEditingItem(item);
    setDishName(item.name);
    setDishCatId(item.categoryId);
    setDishPrice1(String(item.prices[0] ?? ''));
    setDishPrice2(item.prices[1] ? String(item.prices[1]) : '');
    setDishDesc(item.description || '');
    setDishPopular(Boolean(item.popular));
    setDishFormError('');
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    setDishFormError('');
    const p1 = Number(dishPrice1);
    const p2 = dishPrice2.trim() ? Number(dishPrice2) : null;
    if (!dishName.trim()) {
      setDishFormError('Dish name is required.');
      return;
    }
    if (!Number.isFinite(p1) || p1 <= 0) {
      setDishFormError('Enter a valid primary price.');
      return;
    }
    const prices = p2 && Number.isFinite(p2) && p2 > 0 ? [p1, p2] : [p1];

    try {
      if (editingItem) {
        await updateMenuItem(editingItem.id, {
          name: dishName.trim(),
          categoryId: dishCatId,
          prices,
          description: dishDesc.trim() || undefined,
          popular: dishPopular,
        });
        setEditingItem(null);
      } else {
        await createMenuItem({
          name: dishName.trim(),
          categoryId: dishCatId,
          prices,
          description: dishDesc.trim() || undefined,
          popular: dishPopular,
        });
        setShowAddDish(false);
      }
    } catch (err) {
      setDishFormError(err instanceof Error ? err.message : 'Failed to save dish');
    }
  };

  const handleAddTableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTable({
      label: newTableLabel.trim() || undefined,
      capacity: Number(newTableSeats) || 4,
      zone: newTableZone.trim() || INSIDE_ZONE_LABEL,
    });
    setNewTableLabel('');
    setNewTableSeats('4');
    setNewTableZone(INSIDE_ZONE_LABEL);
    setShowAddTable(false);
  };

  const openEditTableModal = (table: TableInfo) => {
    setEditingTable(table);
    setEditTableLabel(table.label);
    setEditTableSeats(String(table.capacity));
    setEditTableZone(
      getTableArea(table) === 'outside' ? OUTSIDE_ZONE_LABEL : INSIDE_ZONE_LABEL
    );
  };

  const handleEditTableSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTable) return;
    await updateTable(editingTable.id, {
      label: editTableLabel.trim() || editingTable.label,
      capacity: Math.max(1, Math.min(24, Number(editTableSeats) || 4)),
      zone: editTableZone.trim() || INSIDE_ZONE_LABEL,
    });
    setEditingTable(null);
  };

  const handleAssignPickupTable = async (
    orderId: string,
    tableId: string | null,
    markReady = false
  ) => {
    setAssignError('');
    setAssigningOrderId(orderId);
    try {
      await assignOrderTable(orderId, tableId, { markReady });
    } catch (err) {
      setAssignError(
        err instanceof Error ? err.message : 'Could not assign pickup table.'
      );
    } finally {
      setAssigningOrderId(null);
    }
  };

  const getCustomerPickupWhatsAppUrl = (order: Order) => {
    const digits = (order.customerPhone || '').replace(/\D/g, '').slice(-10);
    if (digits.length !== 10 || !order.tableLabel) return null;
    const tbl = tables.find((t) => t.id === order.tableId);
    const area = getAreaLabel(getTableArea(tbl || order.tableLabel));
    const msg = [
      `Hi${order.customerName ? ` ${order.customerName}` : ''}!`,
      `Your Swad Sangwari order ${order.orderNumber} (₹${order.total}) ${
        order.status === 'ready' ? 'is ready for pickup.' : 'is being prepared.'
      }`,
      `Please pick up your order from: ${order.tableLabel} (${area}).`,
    ].join('\n');
    return `https://wa.me/91${digits}?text=${encodeURIComponent(msg)}`;
  };

  const handlePrintQrs = (scope: 'all' | string = 'all') => {
    setPrintTableScope(scope);
    setTimeout(() => {
      window.print();
    }, 250);
  };

  const handleDownloadPrintableCard = async (table: TableInfo) => {
    setQrDownloadingId(table.id);
    try {
      await downloadPrintableTableCardPng({
        url: getTableQrUrl(table.id),
        tableId: table.id,
        tableLabel: table.label,
        zone: table.zone,
        capacity: table.capacity,
      });
    } finally {
      setQrDownloadingId(null);
    }
  };

  const handleDownloadAllPrintableSheet = async () => {
    setQrDownloadingId('all');
    try {
      await downloadAllTablesQrSheetPng(
        tables.map((t) => ({
          url: getTableQrUrl(t.id),
          tableId: t.id,
          tableLabel: t.label,
          zone: t.zone,
          capacity: t.capacity,
        }))
      );
    } finally {
      setQrDownloadingId(null);
    }
  };

  const tablesToPrint =
    printTableScope === 'all'
      ? tables
      : printTableScope
        ? tables.filter((t) => t.id === printTableScope)
        : [];

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Print-Only Table Tent QR Sheet */}
      {printTableScope && tablesToPrint.length > 0 && (
        <div className="hidden print:block p-6 bg-white text-black">
          <div className="mb-6 flex items-center justify-between border-b border-stone-300 pb-3">
            <div>
              <h1 className="font-display text-3xl font-bold">
                Swad Sangwari – Table QR Codes
              </h1>
              <p className="text-sm text-stone-600">
                Scan to view menu and order directly from your table
              </p>
            </div>
          </div>
          <div
            className={`grid gap-6 ${
              tablesToPrint.length === 1
                ? 'mx-auto max-w-md grid-cols-1'
                : 'grid-cols-2'
            }`}
          >
            {tablesToPrint.map((t) => (
              <div
                key={t.id}
                className="flex flex-col items-center rounded-2xl border-2 border-stone-800 p-6 text-center break-inside-avoid"
              >
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-600">
                  Swad Sangwari · Nava Raipur
                </p>
                <h2 className="mt-1 font-display text-3xl font-bold">{t.label}</h2>
                <p className="text-xs text-stone-500">
                  {t.zone} · {t.capacity} Seats
                </p>
                <div className="my-4">
                  <QrCodeGraphic value={getTableQrUrl(t.id)} size={160} />
                </div>
                <p className="text-sm font-semibold">
                  Scan with phone camera to order
                </p>
                <p className="mt-1 text-[11px] text-stone-500 break-all">
                  {getTableQrUrl(t.id)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Admin Workspace (Hidden while printing all QRs) */}
      <div className="no-print flex min-h-[100dvh] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 border-b border-[var(--border)] bg-[var(--card)] lg:w-64 lg:border-r lg:border-b-0">
          <div className="flex h-full flex-col justify-between p-4 sm:p-5">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--primary)]/65 bg-[#191919]">
                    <img
                      src="/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png"
                      alt="Swad Sangwari brand crest"
                      className="h-full w-full scale-[1.06] object-cover"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold leading-tight">
                      Swad Sangwari
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">
                      Staff Operations
                    </p>
                  </div>
                </div>

                {/* Mobile quick actions (desktop uses sidebar footer) */}
                <div className="flex items-center gap-1.5 shrink-0 lg:hidden">
                  <button
                    type="button"
                    onClick={() => onNavigate('/staff')}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)]"
                    title="Staff Portal Hub"
                    aria-label="Staff Portal Hub"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  {onLock && (
                    <button
                      type="button"
                      onClick={onLock}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
                      title="Lock Terminal"
                      aria-label="Lock Terminal"
                    >
                      <Lock className="h-4 w-4" />
                    </button>
                  )}
                  <a
                    href="/"
                    className="grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--primary)] hover:border-[var(--primary)]"
                    title="Customer Website"
                    aria-label="Customer Website"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>

              <nav
                className="no-scrollbar mt-4 flex flex-row gap-1.5 overflow-x-auto snap-x pb-0.5 lg:flex-col lg:overflow-visible lg:pb-0"
                aria-label="Admin sections"
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'orders'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--foreground)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <ClipboardList className="h-4 w-4" />
                    <span>Live Orders</span>
                  </span>
                  {metrics.activeCount > 0 && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-xs font-bold tabular-nums ${
                        activeTab === 'orders'
                          ? 'bg-[var(--primary-foreground)]/15 text-[var(--primary-foreground)]'
                          : 'bg-[var(--primary)]/15 text-[var(--primary)]'
                      }`}
                    >
                      {metrics.activeCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('waiter')}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'waiter'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--foreground)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <UserCheck className="h-4 w-4" />
                    <span>Waiter Order</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('tables')}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'tables'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--foreground)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <LayoutGrid className="h-4 w-4" />
                    <span>Tables &amp; QR</span>
                  </span>
                  <span className="text-xs opacity-80 tabular-nums">
                    {metrics.occupiedTables}/{tables.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('menu')}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'menu'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--foreground)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <UtensilsCrossed className="h-4 w-4" />
                    <span>Menu Manager</span>
                  </span>
                  <span className="text-xs opacity-80 tabular-nums">
                    {items.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('community')}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'community'
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--foreground)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Gamepad2 className="h-4 w-4" />
                    <span>Reviews &amp; Games</span>
                  </span>
                  <span className="text-xs opacity-80 tabular-nums">
                    {reviews.length}
                  </span>
                </button>
              </nav>
            </div>

            <div className="mt-4 hidden space-y-2 border-t border-[var(--border)] pt-4 lg:block">
              <div className="flex items-center gap-2 pb-1 text-xs text-[var(--muted-foreground)]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    connected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span>{connected ? 'Real-time sync active' : 'Reconnecting…'}</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/staff')}
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium text-[var(--foreground)] hover:border-[var(--primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Staff Portal Hub</span>
              </button>
              {onLock && (
                <button
                  type="button"
                  onClick={onLock}
                  className="flex w-full items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Lock Terminal</span>
                </button>
              )}
              <a
                href="/"
                className="flex w-full items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Customer Website</span>
              </a>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 px-4 py-5 sm:px-8 sm:py-6">
          {/* Top Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div>
              <p className="text-xs text-[var(--muted-foreground)]">
                Swad Sangwari <span aria-hidden="true">/</span> Staff Portal{' '}
                <span aria-hidden="true">/</span>{' '}
                <span className="text-[var(--primary)]">
                  {activeTab === 'orders'
                    ? 'Live Orders'
                    : activeTab === 'waiter'
                    ? 'Waiter Order Terminal'
                    : activeTab === 'tables'
                    ? 'Tables & QR Codes'
                    : activeTab === 'community'
                    ? 'Reviews & Games'
                    : 'Menu Manager'}
                </span>
              </p>
              <h1 className="mt-1 font-display text-3xl font-semibold">
                {activeTab === 'orders'
                  ? 'Kitchen & Counter Orders'
                  : activeTab === 'waiter'
                  ? 'Waiter Order Pad'
                  : activeTab === 'tables'
                  ? 'Real-Time Table Floor & QR Studio'
                  : activeTab === 'community'
                  ? 'Guest Reviews & Table Leaderboard'
                  : 'Menu Items & Availability'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('/staff/waiter')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--primary)]/40 bg-[var(--card)] px-3.5 py-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors whitespace-nowrap"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>Handheld Waiter View</span>
              </button>
              <a
                href={getTableQrUrl('T1')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] whitespace-nowrap"
              >
                <QrCode className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>Preview Table 1 QR</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('/staff')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] lg:hidden whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Staff Hub</span>
              </button>
            </div>
          </div>

          {/* Real-Time KPI Summary Strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="text-xs text-[var(--muted-foreground)]">Active Orders</p>
              <p className="mt-1 font-display text-3xl font-semibold text-[var(--primary)] tabular-nums">
                {metrics.activeCount}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                {metrics.pendingCount} awaiting confirmation
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="text-xs text-[var(--muted-foreground)]">Tables Occupied</p>
              <p className="mt-1 font-display text-3xl font-semibold tabular-nums">
                {metrics.occupiedTables} / {tables.length}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Live floor status
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="text-xs text-[var(--muted-foreground)]">Session Revenue</p>
              <p className="mt-1 font-display text-3xl font-semibold text-emerald-400 tabular-nums">
                ₹{metrics.revenue}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)] tabular-nums">
                {orders.filter((o) => o.status !== 'cancelled').length} valid orders
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="text-xs text-[var(--muted-foreground)]">Menu Availability</p>
              <p className="mt-1 font-display text-3xl font-semibold tabular-nums">
                {metrics.availableDishes} / {items.length}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Dishes in stock
              </p>
            </div>
          </div>

          {/* TAB 1: LIVE ORDERS QUEUE */}
          {activeTab === 'orders' && (
            <section className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'active', label: 'Active Queue' },
                      { id: 'all', label: 'All Orders' },
                      { id: 'pending', label: 'Pending' },
                      { id: 'preparing', label: 'Preparing' },
                      { id: 'ready', label: 'Ready' },
                      { id: 'served', label: 'Served' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setOrderStatusFilter(st.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        orderStatusFilter === st.id
                          ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                          : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={orderSourceFilter}
                    onChange={(e) =>
                      setOrderSourceFilter(e.target.value as 'all' | OrderSource)
                    }
                    className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs text-[var(--foreground)]"
                    aria-label="Filter by order source"
                  >
                    <option value="all">All Sources</option>
                    <option value="waiter">Waiter Taken</option>
                    <option value="customer_qr">Table QR</option>
                    <option value="customer_web">Website</option>
                  </select>

                  <select
                    value={orderTypeFilter}
                    onChange={(e) =>
                      setOrderTypeFilter(e.target.value as 'all' | OrderType)
                    }
                    className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs text-[var(--foreground)]"
                    aria-label="Filter by order type"
                  >
                    <option value="all">All Channels</option>
                    <option value="takeaway">Pickup Tables</option>
                    <option value="dine-in">Dine-In</option>
                  </select>

                  <select
                    value={orderAreaFilter}
                    onChange={(e) =>
                      setOrderAreaFilter(e.target.value as 'all' | TableArea)
                    }
                    className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs text-[var(--foreground)]"
                    aria-label="Filter by table area"
                  >
                    <option value="all">All Areas</option>
                    <option value="inside">Inside Pickup Tables</option>
                    <option value="outside">Outside Pickup Table</option>
                  </select>

                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Order #, waiter, or table…"
                      className="rounded-lg border border-[var(--border)] bg-[var(--card)] pl-8 pr-3 py-1.5 text-xs text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('waiter')}
                    className="btn-gold-sm min-h-[34px] px-3 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New Waiter Order</span>
                  </button>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-12 text-center space-y-3">
                  <ChefHat className="mx-auto h-9 w-9 text-[var(--primary)]" />
                  <h2 className="font-display text-2xl font-semibold">
                    No orders in this queue
                  </h2>
                  <p className="mx-auto max-w-md text-sm text-[var(--muted-foreground)]">
                    When a guest scans a table QR code or places a pickup order,
                    it appears here instantaneously.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('/menu?table=T1')}
                    className="btn-gold-sm"
                  >
                    Place a Test Order on Table 1
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {filteredOrders.map((order: Order) => {
                    const st = ORDER_STATUS_INFO[order.status];
                    return (
                      <article
                        key={order.id}
                        className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
                      >
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
                                <span className="font-semibold text-[var(--primary)]">
                                  {order.type === 'takeaway'
                                    ? order.tableLabel
                                      ? `Pickup Table · ${order.tableLabel}`
                                      : 'Self Pickup'
                                    : `Dine-In · ${order.tableLabel || 'Table'}`}
                                </span>
                                {(order.tableId || order.tableLabel) && (() => {
                                  const tbl = tables.find((t) => t.id === order.tableId);
                                  const area = getTableArea(tbl || order.tableLabel);
                                  return (
                                    <span
                                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                        area === 'outside'
                                          ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                                          : 'border-[var(--primary)]/35 bg-[var(--primary)]/10 text-[var(--primary)]'
                                      }`}
                                    >
                                      {getAreaLabel(area)}
                                    </span>
                                  );
                                })()}
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-[var(--foreground)]/85">
                                  {order.source === 'waiter'
                                    ? `Waiter: ${order.waiterName || 'Staff'}`
                                    : order.source === 'customer_qr'
                                    ? 'Table QR'
                                    : 'Online Order'}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {formatRelativeTime(order.createdAt)}
                                </span>
                              </div>
                              <h3 className="mt-0.5 font-display text-2xl font-semibold">
                                {order.orderNumber}
                                {order.customerName ? ` — ${order.customerName}` : ''}
                              </h3>
                            </div>

                            <span
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${st.badgeClass}`}
                            >
                              {order.type === 'takeaway' && order.status === 'ready'
                                ? 'Ready for Pickup'
                                : order.type === 'takeaway' && order.status === 'served'
                                ? 'Picked Up'
                                : st.label}
                            </span>
                          </div>

                          {(order.customerPhone ||
                            order.pickupTime ||
                            order.paymentMethod) && (
                            <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                              {[
                                order.customerPhone,
                                order.pickupTime,
                                order.paymentMethod === 'pay_at_counter'
                                  ? 'Pay at Counter'
                                  : undefined,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}

                          <div className="mt-4 divide-y divide-[var(--border)] border-y border-[var(--border)] py-2">
                            {order.items.map((line, i) => (
                              <div
                                key={`${line.menuItemId}-${i}`}
                                className="flex items-center justify-between gap-2 py-1.5 text-sm"
                              >
                                <span className="flex flex-wrap items-center gap-1.5">
                                  <strong className="tabular-nums text-[var(--primary)]">
                                    {line.quantity}×
                                  </strong>
                                  <span>{line.name}</span>
                                  {line.portionLabel && (
                                    <span
                                      className={
                                        line.splitBowl
                                          ? 'rounded border border-[var(--primary)]/45 bg-[var(--primary)]/12 px-1.5 py-0.5 text-[11px] font-semibold text-[var(--primary)]'
                                          : 'text-[var(--muted-foreground)]'
                                      }
                                    >
                                      {line.splitBowl ? line.portionLabel : `(${line.portionLabel})`}
                                    </span>
                                  )}
                                </span>
                                <span className="tabular-nums text-[var(--muted-foreground)] shrink-0">
                                  ₹{line.price * line.quantity}
                                </span>
                              </div>
                            ))}
                          </div>

                          {order.notes && (
                            <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
                              Kitchen note: {order.notes}
                            </p>
                          )}

                          {/* Admin-Only Pickup Table Instruction Panel */}
                          {order.type === 'takeaway' &&
                            !['served', 'cancelled'].includes(order.status) && (() => {
                              const { inside, outside } = partitionTables(tables);
                              const busy = assigningOrderId === order.id;
                              const waUrl = getCustomerPickupWhatsAppUrl(order);
                              return (
                                <div className="mt-3 rounded-xl border border-[var(--primary)]/30 bg-[var(--background)]/80 p-3 space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="font-semibold text-[var(--primary)]">
                                      {order.tableLabel
                                        ? `Pickup Instructed: ${order.tableLabel} (${getAreaLabel(
                                            getTableArea(
                                              tables.find((t) => t.id === order.tableId) ||
                                                order.tableLabel
                                            )
                                          )})`
                                        : 'Assign Pickup Table (Admin Only)'}
                                    </span>
                                    {order.tableId && (
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                          void handleAssignPickupTable(order.id, null)
                                        }
                                        className="text-[11px] text-[var(--muted-foreground)] hover:text-rose-300 disabled:opacity-50"
                                      >
                                        Clear
                                      </button>
                                    )}
                                  </div>

                                  <div className="flex flex-wrap gap-1.5">
                                    {inside.map((t) => {
                                      const selected = order.tableId === t.id;
                                      return (
                                        <button
                                          key={t.id}
                                          type="button"
                                          disabled={busy}
                                          onClick={() =>
                                            void handleAssignPickupTable(order.id, t.id)
                                          }
                                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                                            selected
                                              ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
                                              : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)]'
                                          }`}
                                          title={`Inside · ${t.label}`}
                                        >
                                          {t.label}
                                        </button>
                                      );
                                    })}
                                    {outside.map((t) => {
                                      const selected = order.tableId === t.id;
                                      return (
                                        <button
                                          key={t.id}
                                          type="button"
                                          disabled={busy}
                                          onClick={() =>
                                            void handleAssignPickupTable(order.id, t.id)
                                          }
                                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                                            selected
                                              ? 'border-sky-400 bg-sky-400 text-slate-950'
                                              : 'border-sky-500/40 bg-sky-500/10 text-sky-200 hover:border-sky-400'
                                          }`}
                                          title={`Outside · ${t.label}`}
                                        >
                                          {t.label} (Out)
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {(order.tableId || assignError) && (
                                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                      {order.tableId && order.status !== 'ready' && (
                                        <button
                                          type="button"
                                          disabled={busy}
                                          onClick={() =>
                                            void handleAssignPickupTable(
                                              order.id,
                                              order.tableId!,
                                              true
                                            )
                                          }
                                          className="rounded-lg border border-emerald-500/45 bg-emerald-950/35 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-900/40 disabled:opacity-50"
                                        >
                                          Mark Ready &amp; Instruct Customer
                                        </button>
                                      )}
                                      {waUrl && (
                                        <a
                                          href={waUrl}
                                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground)] hover:border-emerald-400 hover:text-emerald-300"
                                        >
                                          <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
                                          <span>WhatsApp Instruction</span>
                                        </a>
                                      )}
                                      {assignError && (
                                        <span className="text-[11px] text-rose-300">
                                          {assignError}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
                          <span className="font-display text-2xl font-semibold text-[var(--primary)] tabular-nums">
                            Total ₹{order.total}
                          </span>

                          <div className="flex flex-wrap items-center gap-2">
                            {!['served', 'cancelled'].includes(order.status) && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(order.id, 'cancelled')}
                                className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:border-rose-500/50 hover:text-rose-300"
                              >
                                Cancel
                              </button>
                            )}
                            {st.nextStatus && st.nextLabel && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(order.id, st.nextStatus!)
                                }
                                className="btn-gold-sm"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                                <span>
                                  {order.type === 'takeaway' && st.nextStatus === 'ready'
                                    ? 'Ready for Pickup'
                                    : order.type === 'takeaway' && st.nextStatus === 'served'
                                    ? 'Mark Picked Up'
                                    : st.nextLabel}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* TAB 2: WAITER ORDER TERMINAL */}
          {activeTab === 'waiter' && (
            <section className="mt-6">
              <WaiterOrderPad initialTableId={waiterPrefillTableId} />
            </section>
          )}

          {/* TAB 3: TABLES & QR STUDIO */}
          {activeTab === 'tables' && (
            <section className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[var(--muted-foreground)]">
                  Table statuses update automatically when QR orders arrive or are
                  served. Click <strong className="text-[var(--foreground)]">QR Code</strong>{' '}
                  on any table to scan or print table tents.
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={qrDownloadingId === 'all' || tables.length === 0}
                    onClick={() => void handleDownloadAllPrintableSheet()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--primary)]/45 bg-[var(--card)] px-3.5 py-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      {qrDownloadingId === 'all'
                        ? 'Preparing A4 Sheet…'
                        : 'Download Printable QR Sheet'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrintQrs('all')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-semibold hover:border-[var(--primary)]"
                  >
                    <Printer className="h-4 w-4 text-[var(--primary)]" />
                    <span>Print All Table QRs</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddTable(true)}
                    className="btn-gold-sm"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Table</span>
                  </button>
                </div>
              </div>

              {(() => {
                const { inside, outside } = partitionTables(tables);
                const insideOccupied = inside.filter((t) => t.status !== 'available').length;
                const outsideOccupied = outside.filter((t) => t.status !== 'available').length;
                const activeTableOrders = orders.filter(
                  (o) =>
                    Boolean(o.tableId || o.tableLabel) &&
                    !['served', 'cancelled'].includes(o.status)
                );
                const activePickupCount = activeTableOrders.filter(
                  (o) => o.type === 'takeaway'
                ).length;
                const activeTableTotal = activeTableOrders.reduce((s, o) => s + o.total, 0);

                const renderTableCard = (table: TableInfo) => {
                  const info = TABLE_STATUS_INFO[table.status];
                  const area = getTableArea(table);
                  const tableOrders = orders.filter(
                    (o) =>
                      o.tableId === table.id &&
                      !['served', 'cancelled'].includes(o.status)
                  );
                  const runningTotal = tableOrders.reduce(
                    (sum, o) => sum + o.total,
                    0
                  );

                  return (
                    <article
                      key={table.id}
                      className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${info.cardClass}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  area === 'outside'
                                    ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                                    : 'border-[var(--primary)]/35 bg-[var(--primary)]/10 text-[var(--primary)]'
                                }`}
                              >
                                {getAreaLabel(area)}
                              </span>
                              <span>· Pickup Table · {table.capacity} Seats</span>
                            </div>
                            <h3 className="mt-1 font-display text-2xl font-semibold">
                              {table.label}
                            </h3>
                          </div>
                          <span className={`text-xs font-semibold ${info.textClass}`}>
                            {table.status === 'bill_requested' && (
                              <Receipt className="mr-1 inline h-3.5 w-3.5" />
                            )}
                            {info.label}
                          </span>
                        </div>

                        <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/80 p-3 text-xs space-y-2">
                          {tableOrders.length === 0 ? (
                            <div className="space-y-2">
                              <p className="text-[var(--muted-foreground)]">
                                No active orders waiting at this pickup table
                              </p>
                              {(() => {
                                const unassignedPickups = orders.filter(
                                  (o) =>
                                    o.type === 'takeaway' &&
                                    !o.tableId &&
                                    !['served', 'cancelled'].includes(o.status)
                                );
                                if (unassignedPickups.length === 0) return null;
                                return (
                                  <select
                                    defaultValue=""
                                    disabled={Boolean(assigningOrderId)}
                                    onChange={(e) => {
                                      const ordId = e.target.value;
                                      if (!ordId) return;
                                      e.target.value = '';
                                      void handleAssignPickupTable(ordId, table.id);
                                    }}
                                    className="w-full rounded-lg border border-[var(--primary)]/40 bg-[var(--card)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--foreground)]"
                                    aria-label={`Assign waiting pickup order to ${table.label}`}
                                  >
                                    <option value="">
                                      Assign Waiting Pickup Order ({unassignedPickups.length})…
                                    </option>
                                    {unassignedPickups.map((p) => (
                                      <option key={p.id} value={p.id}>
                                        {p.orderNumber}
                                        {p.customerName ? ` · ${p.customerName}` : ''} (₹{p.total})
                                      </option>
                                    ))}
                                  </select>
                                );
                              })()}
                            </div>
                          ) : (
                            <>
                              <div className="flex justify-between font-semibold">
                                <span>
                                  {tableOrders.length} active{' '}
                                  {tableOrders.length === 1 ? 'order' : 'orders'}
                                </span>
                                <span className="text-[var(--primary)] tabular-nums">
                                  ₹{runningTotal}
                                </span>
                              </div>
                              <div className="divide-y divide-[var(--border)]/70">
                                {tableOrders.map((ord) => {
                                  const ordMeta = ORDER_STATUS_INFO[ord.status];
                                  return (
                                    <div
                                      key={ord.id}
                                      className="flex flex-wrap items-center justify-between gap-2 py-1.5"
                                    >
                                      <span className="min-w-0 truncate">
                                        <strong className="text-[var(--foreground)]">
                                          {ord.orderNumber}
                                        </strong>
                                        {ord.customerName ? ` · ${ord.customerName}` : ''}
                                        <span className="ml-1.5 text-[10px] uppercase tracking-wide text-[var(--primary)]">
                                          {ord.type === 'takeaway' ? 'Pickup' : 'Dine-In'}
                                        </span>
                                      </span>
                                      {ordMeta.nextStatus && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateOrderStatus(ord.id, ordMeta.nextStatus!)
                                          }
                                          className="rounded-md border border-[var(--primary)]/40 bg-[var(--primary)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors whitespace-nowrap"
                                        >
                                          {ord.type === 'takeaway' && ordMeta.nextStatus === 'ready'
                                            ? 'Ready for Pickup'
                                            : ord.type === 'takeaway' && ordMeta.nextStatus === 'served'
                                            ? 'Picked Up'
                                            : ordMeta.nextLabel}
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setWaiterPrefillTableId(table.id);
                              setActiveTab('waiter');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--primary)]/40 bg-[var(--primary)]/10 px-2.5 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Take Order</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setQrModalTable(table)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] transition-colors"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            <span>QR</span>
                          </button>
                          <button
                            type="button"
                            disabled={qrDownloadingId === table.id}
                            onClick={() => void handleDownloadPrintableCard(table)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs text-[var(--primary)] hover:border-[var(--primary)] disabled:opacity-50"
                            title="Download printable table tent card (PNG)"
                            aria-label={`Download printable QR card for ${table.label}`}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditTableModal(table)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
                            title="Edit table label, seats, or area"
                            aria-label={`Edit ${table.label}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={getTableQrUrl(table.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
                            title="Open customer Table Pickup menu for this table"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {table.status === 'available' ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateTable(table.id, { status: 'occupied' })
                              }
                              className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                            >
                              Seat Guests
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                updateTable(table.id, { status: 'available' })
                              }
                              className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/40"
                            >
                              Clear Table
                            </button>
                          )}
                          {tables.length > 1 && tableOrders.length === 0 && (
                            <button
                              type="button"
                              onClick={() => deleteTable(table.id)}
                              className="rounded-lg p-1.5 text-[var(--muted-foreground)] hover:text-rose-400"
                              aria-label={`Delete ${table.label}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                };

                return (
                  <div className="space-y-6">
                    {/* Pickup Table Area Summary */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--card)] p-4">
                        <p className="text-xs font-medium text-[var(--primary)]">
                          Inside Pickup Tables
                        </p>
                        <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
                          {insideOccupied} / {inside.length}{' '}
                          <span className="text-sm font-normal text-[var(--muted-foreground)]">
                            busy
                          </span>
                        </p>
                      </div>
                      <div className="rounded-xl border border-sky-500/30 bg-[var(--card)] p-4">
                        <p className="text-xs font-medium text-sky-300">
                          Outside Pickup Table
                        </p>
                        <p className="mt-1 font-display text-2xl font-semibold tabular-nums">
                          {outsideOccupied} / {outside.length}{' '}
                          <span className="text-sm font-normal text-[var(--muted-foreground)]">
                            busy
                          </span>
                        </p>
                      </div>
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
                        <p className="text-xs font-medium text-[var(--muted-foreground)]">
                          Orders Waiting at Tables
                        </p>
                        <p className="mt-1 font-display text-2xl font-semibold text-emerald-400 tabular-nums">
                          {activeTableOrders.length}{' '}
                          <span className="text-sm font-normal text-[var(--muted-foreground)]">
                            ({activePickupCount} pickup · ₹{activeTableTotal})
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Inside Pickup Tables */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                        <h2 className="font-display text-2xl font-semibold text-[var(--primary)]">
                          Inside Pickup Tables ({inside.length})
                        </h2>
                        <span className="text-xs text-[var(--muted-foreground)]">
                          Customer Pickup Inside Restaurant
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-2">
                        {inside.map(renderTableCard)}
                      </div>
                    </div>

                    {/* Outside Pickup Table */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                        <h2 className="font-display text-2xl font-semibold text-sky-300">
                          Outside Pickup Table ({outside.length})
                        </h2>
                        <span className="text-xs text-[var(--muted-foreground)]">
                          Customer Pickup Outside Restaurant
                        </span>
                      </div>
                      {outside.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/50 p-6 text-center text-xs text-[var(--muted-foreground)]">
                          No outside tables yet. Click <strong>Add Table</strong> and choose{' '}
                          <strong>Outside</strong>.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-2">
                          {outside.map(renderTableCard)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </section>
          )}

          {/* TAB 3: MENU MANAGER */}
          {activeTab === 'menu' && (
            <section className="mt-6 space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                    <input
                      type="search"
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value)}
                      placeholder="Search menu items…"
                      className="field pl-9 pr-3 py-2 text-sm sm:text-xs"
                    />
                  </div>

                  <select
                    value={menuCatFilter}
                    onChange={(e) => setMenuCatFilter(e.target.value)}
                    className="flex-1 min-w-[140px] sm:flex-none rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--foreground)] min-h-[38px]"
                  >
                    <option value="all">All Categories ({categories.length})</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={menuStockFilter}
                    onChange={(e) =>
                      setMenuStockFilter(e.target.value as 'all' | 'in' | 'out')
                    }
                    className="flex-1 min-w-[140px] sm:flex-none rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--foreground)] min-h-[38px]"
                  >
                    <option value="all">All Stock States ({items.length})</option>
                    <option value="in">
                      In Stock ({items.length - outOfStockItems.length})
                    </option>
                    <option value="out">Out of Stock ({outOfStockItems.length})</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {menuCatFilter !== 'all' && (
                    <>
                      <button
                        type="button"
                        disabled={stockBusy}
                        onClick={() =>
                          void handleBulkStock({
                            available: false,
                            categoryId: menuCatFilter,
                          })
                        }
                        className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-900/40 transition-colors disabled:opacity-50"
                      >
                        Mark Category Out
                      </button>
                      <button
                        type="button"
                        disabled={stockBusy}
                        onClick={() =>
                          void handleBulkStock({
                            available: true,
                            categoryId: menuCatFilter,
                          })
                        }
                        className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-900/40 transition-colors disabled:opacity-50"
                      >
                        Restock Category
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={openAddDishModal}
                    className="btn-gold-sm"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Dish</span>
                  </button>
                </div>
              </div>

              {/* Out-of-Stock Live Inventory Strip */}
              <div
                className={`rounded-2xl border p-4 space-y-3 ${
                  outOfStockItems.length > 0
                    ? 'border-rose-500/35 bg-rose-950/15'
                    : 'border-emerald-500/30 bg-emerald-950/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-semibold text-[var(--foreground)]">
                      Live Stock Status:
                    </span>
                    <span className="rounded-md border border-emerald-500/35 bg-emerald-950/30 px-2 py-0.5 font-semibold text-emerald-300 tabular-nums">
                      {items.length - outOfStockItems.length} In Stock
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 font-semibold tabular-nums ${
                        outOfStockItems.length > 0
                          ? 'border-rose-500/40 bg-rose-950/40 text-rose-300'
                          : 'border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)]'
                      }`}
                    >
                      {outOfStockItems.length} Out of Stock
                    </span>
                  </div>

                  {outOfStockItems.length > 0 && (
                    <button
                      type="button"
                      disabled={stockBusy}
                      onClick={() => void handleBulkStock({ available: true })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Restock All ({outOfStockItems.length})</span>
                    </button>
                  )}
                </div>

                {outOfStockItems.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-rose-200/80 mr-1">
                      Tap to restock:
                    </span>
                    {outOfStockItems.slice(0, 12).map((soldOut) => (
                      <button
                        key={soldOut.id}
                        type="button"
                        disabled={stockBusy || stockUpdatingId === soldOut.id}
                        onClick={() => void handleToggleItemStock(soldOut, true)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-rose-500/40 bg-[var(--background)] px-2.5 py-1 text-xs font-medium text-rose-200 hover:border-emerald-400/60 hover:text-emerald-300 transition-colors disabled:opacity-50 touch-manipulation"
                      >
                        <span className="truncate max-w-[160px]">{soldOut.name}</span>
                        <span className="text-[10px] text-emerald-400 font-semibold">
                          {stockUpdatingId === soldOut.id ? 'Saving…' : '+ Restock'}
                        </span>
                      </button>
                    ))}
                    {outOfStockItems.length > 12 && (
                      <button
                        type="button"
                        onClick={() => setMenuStockFilter('out')}
                        className="text-xs font-semibold text-[var(--primary)] underline px-1.5"
                      >
                        +{outOfStockItems.length - 12} more
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-300/90">
                    All {items.length} menu dishes are currently In Stock across Dine-In, Waiter Pad, and Online Ordering.
                  </p>
                )}

                {stockError && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/50 bg-rose-950/45 px-3.5 py-2.5 text-xs text-rose-200">
                    <span className="inline-flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                      <span>{stockError}</span>
                    </span>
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

                {stockNotice && !stockError && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-3.5 py-2 text-xs text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{stockNotice}</span>
                  </div>
                )}
              </div>

              {/* Mobile Touch-Friendly Dish Cards */}
              <div className="space-y-2.5 md:hidden">
                {filteredMenuItems.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-3.5 transition-colors ${
                      !item.available
                        ? 'border-rose-500/35 bg-rose-950/15'
                        : 'border-[var(--border)] bg-[var(--card)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-medium leading-snug ${
                            !item.available
                              ? 'line-through opacity-70 text-[var(--muted-foreground)]'
                              : 'text-[var(--foreground)]'
                          }`}
                        >
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                          {item.categoryName}
                        </p>
                        {item.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-[var(--muted-foreground)]/90">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <p className="shrink-0 text-sm font-semibold text-[var(--primary)] tabular-nums">
                        {item.prices.map((p) => `₹${p}`).join(' / ')}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/70 pt-2.5">
                      <button
                        type="button"
                        disabled={stockBusy || stockUpdatingId === item.id}
                        onClick={() =>
                          void handleToggleItemStock(item, !item.available)
                        }
                        aria-pressed={!item.available}
                        aria-label={`${item.name} is ${item.available ? 'In Stock' : 'Out of Stock'}. Tap to toggle.`}
                        className={`inline-flex min-h-[38px] min-w-[116px] items-center justify-center rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap touch-manipulation active:scale-95 disabled:opacity-60 ${
                          item.available
                            ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                            : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
                        }`}
                      >
                        {stockUpdatingId === item.id
                          ? 'Saving…'
                          : item.available
                            ? 'In Stock'
                            : 'Out of Stock'}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateMenuItem(item.id, { popular: !item.popular })
                          }
                          aria-label={`Toggle popular status for ${item.name}`}
                          className={`inline-grid h-9 w-9 place-items-center rounded-xl border transition-colors ${
                            item.popular
                              ? 'border-[var(--primary)]/40 text-[var(--primary)] bg-[var(--primary)]/15'
                              : 'border-[var(--border)] text-[var(--muted-foreground)]'
                          }`}
                        >
                          <Star
                            className="h-4 w-4"
                            fill={item.popular ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditDishModal(item)}
                          className="inline-grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--primary)]"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        {confirmDeleteId === item.id ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteMenuItem(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[36px] rounded-xl bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-grid h-9 w-9 place-items-center rounded-xl border border-[var(--border)] text-[var(--muted-foreground)] hover:text-rose-400"
                            aria-label={`Delete ${item.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop / Tablet Table */}
              <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                      <th className="px-4 py-3 font-medium">Dish Name</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium text-right">Price</th>
                      <th className="px-4 py-3 font-medium text-center">Popular</th>
                      <th className="px-4 py-3 font-medium text-center">
                        Availability
                      </th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filteredMenuItems.map((item) => (
                      <tr
                        key={item.id}
                        className={`hover:bg-[var(--background)]/50 transition-colors ${
                          !item.available ? 'bg-rose-950/10' : ''
                        }`}
                      >
                        <td className="px-4 py-3">
                          <p
                            className={`font-medium ${
                              !item.available
                                ? 'line-through opacity-65 text-[var(--muted-foreground)]'
                                : 'text-[var(--foreground)]'
                            }`}
                          >
                            {item.name}
                          </p>
                          {item.description && (
                            <p className="mt-0.5 max-w-md truncate text-xs text-[var(--muted-foreground)]">
                              {item.description}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-[var(--muted-foreground)]">
                          {item.categoryName}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-[var(--primary)] tabular-nums whitespace-nowrap">
                          {item.prices.map((p) => `₹${p}`).join(' / ')}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              updateMenuItem(item.id, { popular: !item.popular })
                            }
                            aria-label={`Toggle popular status for ${item.name}`}
                            className={`inline-grid h-8 w-8 place-items-center rounded-lg transition-colors ${
                              item.popular
                                ? 'text-[var(--primary)] bg-[var(--primary)]/15'
                                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                            }`}
                          >
                            <Star
                              className="h-4 w-4"
                              fill={item.popular ? 'currentColor' : 'none'}
                            />
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            disabled={stockBusy || stockUpdatingId === item.id}
                            onClick={() =>
                              void handleToggleItemStock(item, !item.available)
                            }
                            aria-pressed={!item.available}
                            aria-label={`${item.name} is ${item.available ? 'In Stock' : 'Out of Stock'}. Tap to toggle.`}
                            className={`inline-flex min-h-[36px] min-w-[104px] items-center justify-center rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all whitespace-nowrap touch-manipulation active:scale-95 disabled:opacity-60 ${
                              item.available
                                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300 hover:border-rose-500/50 hover:text-rose-200'
                                : 'border-rose-500/40 bg-rose-950/30 text-rose-300 hover:border-emerald-500/50 hover:text-emerald-200'
                            }`}
                          >
                            {stockUpdatingId === item.id
                              ? 'Saving…'
                              : item.available
                                ? 'In Stock'
                                : 'Out of Stock'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditDishModal(item)}
                              className="rounded-lg p-1.5 text-[var(--muted-foreground)] hover:text-[var(--primary)]"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            {confirmDeleteId === item.id ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteMenuItem(item.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-lg bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="rounded-lg p-1.5 text-[var(--muted-foreground)] hover:text-rose-400"
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'community' && (
            <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Guest Reviews Moderation */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4 lg:col-span-7">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold">
                      Guest Reviews ({reviews.length})
                    </h2>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Live testimonials submitted on the customer website.
                    </p>
                  </div>
                </div>

                {reviews.length === 0 ? (
                  <p className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-6 text-center text-xs text-[var(--muted-foreground)]">
                    No guest reviews yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="flex items-start justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm text-[var(--foreground)]">
                              {rev.name}
                            </span>
                            <span className="text-xs text-[var(--muted-foreground)]">
                              · {rev.locality}
                            </span>
                            <span className="text-xs font-semibold text-[var(--primary)]">
                              · {rev.rating} ★
                            </span>
                          </div>
                          <p className="text-xs text-[var(--primary)]">
                            Dish: {rev.dish}
                          </p>
                          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                            &ldquo;{rev.quote}&rdquo;
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteReview(rev.id)}
                          aria-label={`Delete review by ${rev.name}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] hover:border-rose-500/50 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Table Games Leaderboard Overview + Reset */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4 lg:col-span-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-[var(--primary)]" />
                    <h2 className="font-display text-2xl font-semibold">
                      Table Leaderboard
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => void resetLeaderboard()}
                    className="rounded-lg border border-rose-500/40 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
                  >
                    Reset All Scores
                  </button>
                </div>

                <div className="space-y-4">
                  {(
                    [
                      ['catcher', 'Thali Catcher'],
                      ['memory_easy', 'Spice Match (4×3)'],
                      ['memory_classic', 'Spice Match (4×4)'],
                      ['tictactoe', 'Table X-O'],
                    ] as const
                  ).map(([key, title]) => (
                    <div
                      key={key}
                      className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3.5"
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
                        {title}
                      </p>
                      {leaderboard[key].length === 0 ? (
                        <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                          No entries yet.
                        </p>
                      ) : (
                        <ol className="mt-2 space-y-1.5 text-xs">
                          {leaderboard[key].slice(0, 5).map((entry, idx) => (
                            <li
                              key={entry.id}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="truncate text-[var(--foreground)]">
                                {idx + 1}. {entry.playerName}
                                {entry.tableLabel ? ` (${entry.tableLabel})` : ''}
                              </span>
                              <span className="font-semibold text-[var(--primary)] tabular-nums shrink-0">
                                {entry.metricLabel}
                              </span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* QR Code Studio Modal */}
      {qrModalTable && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setQrModalTable(null)}
        >
          <div
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 text-center space-y-4 sm:space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="text-left">
                <p className="text-xs text-[var(--primary)]">
                  Verified Table QR Code
                </p>
                <h3 className="font-display text-2xl font-semibold">
                  {qrModalTable.label} · {qrModalTable.zone}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQrModalTable(null)}
                className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto w-fit rounded-2xl border border-[var(--border)] bg-[#fdf9f2] p-3">
              <QrCodeGraphic value={getTableQrUrl(qrModalTable.id)} size={210} />
            </div>

            <p className="text-xs text-[var(--muted-foreground)] break-all">
              {getTableQrUrl(qrModalTable.id)}
            </p>

            <div className="space-y-2">
              <button
                type="button"
                disabled={qrDownloadingId === qrModalTable.id}
                onClick={() => void handleDownloadPrintableCard(qrModalTable)}
                className="btn-gold w-full disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                <span>
                  {qrDownloadingId === qrModalTable.id
                    ? 'Rendering Print Card…'
                    : 'Download Printable Card (PNG)'}
                </span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintQrs(qrModalTable.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-2.5 text-xs font-semibold hover:border-[var(--primary)]"
                >
                  <Printer className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>Print</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadTableQrPng(
                      getTableQrUrl(qrModalTable.id),
                      `swad-sangwari-${qrModalTable.id}-qr-only.png`
                    )
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-2.5 text-xs font-semibold hover:border-[var(--primary)]"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>Raw QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyUrl(getTableQrUrl(qrModalTable.id))}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-2.5 text-xs font-semibold hover:border-[var(--primary)]"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <a
              href={getTableQrUrl(qrModalTable.id)}
              onClick={() => setQrModalTable(null)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Table Menu</span>
            </a>
          </div>
        </div>
      )}

      {/* Add Table Modal */}
      {showAddTable && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAddTable(false)}
        >
          <form
            onSubmit={handleAddTableSubmit}
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">Add Dining Table</h3>
              <button
                type="button"
                onClick={() => setShowAddTable(false)}
                className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                Table Label (optional)
              </label>
              <input
                type="text"
                value={newTableLabel}
                onChange={(e) => setNewTableLabel(e.target.value)}
                placeholder={`Table ${tables.length + 1}`}
                className="field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Seats
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={newTableSeats}
                  onChange={(e) => setNewTableSeats(e.target.value)}
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Area
                </label>
                <select
                  value={newTableZone}
                  onChange={(e) => setNewTableZone(e.target.value)}
                  className="field"
                >
                  <option value={INSIDE_ZONE_LABEL}>Inside</option>
                  <option value={OUTSIDE_ZONE_LABEL}>Outside</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-gold w-full">
              Create Table &amp; Generate QR
            </button>
          </form>
        </div>
      )}

      {/* Edit Table Modal */}
      {editingTable && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditingTable(null)}
        >
          <form
            onSubmit={handleEditTableSubmit}
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">
                Edit {editingTable.label}
              </h3>
              <button
                type="button"
                onClick={() => setEditingTable(null)}
                className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                Table Label
              </label>
              <input
                type="text"
                value={editTableLabel}
                onChange={(e) => setEditTableLabel(e.target.value)}
                className="field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Seats
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={editTableSeats}
                  onChange={(e) => setEditTableSeats(e.target.value)}
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Area
                </label>
                <select
                  value={editTableZone}
                  onChange={(e) => setEditTableZone(e.target.value)}
                  className="field"
                >
                  <option value={INSIDE_ZONE_LABEL}>Inside</option>
                  <option value={OUTSIDE_ZONE_LABEL}>Outside</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn-gold w-full">
              Save Table Changes
            </button>
          </form>
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {(showAddDish || editingItem) && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setShowAddDish(false);
            setEditingItem(null);
          }}
        >
          <form
            onSubmit={handleSaveDish}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">
                {editingItem ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddDish(false);
                  setEditingItem(null);
                }}
                className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                Dish Name *
              </label>
              <input
                type="text"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                placeholder="e.g. Paneer Lababdar"
                className="field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                Category
              </label>
              <select
                value={dishCatId}
                onChange={(e) => setDishCatId(e.target.value)}
                className="field"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Full / Standard Price (₹) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={dishPrice1}
                  onChange={(e) => setDishPrice1(e.target.value)}
                  placeholder="240"
                  className="field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Half Price (₹, optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={dishPrice2}
                  onChange={(e) => setDishPrice2(e.target.value)}
                  placeholder="130"
                  className="field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                Description (optional)
              </label>
              <textarea
                rows={2}
                value={dishDesc}
                onChange={(e) => setDishDesc(e.target.value)}
                placeholder="Short dish description or inclusions..."
                className="field"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-[var(--foreground)] cursor-pointer">
              <input
                type="checkbox"
                checked={dishPopular}
                onChange={(e) => setDishPopular(e.target.checked)}
                className="h-4 w-4 accent-[var(--primary)]"
              />
              <span>Feature in Popular Dishes on Homepage</span>
            </label>

            {dishFormError && (
              <p className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{dishFormError}</span>
              </p>
            )}

            <button type="submit" className="btn-gold w-full">
              {editingItem ? 'Save Changes' : 'Add Dish to Menu'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
