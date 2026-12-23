import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Delete,
  ExternalLink,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RestaurantProvider,
  STAFF_TOKEN_KEY,
  useRestaurant,
} from './context/RestaurantContext.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { WaiterPage } from './pages/WaiterPage.tsx';
import {
  getStaticPreviewPin,
  setStaticPreviewPin,
  verifyStaffPinRequest,
} from './utils/staffAuth.ts';

type StaffView = 'hub' | 'admin' | 'waiter';

const SESSION_UNLOCK_KEY = 'swad_staff_unlocked';
const RAW_BASE = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/+$/, '');

function stripBase(pathname: string): string {
  if (BASE_PREFIX && pathname.startsWith(BASE_PREFIX)) {
    const rest = pathname.slice(BASE_PREFIX.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
}

function withBase(path: string): string {
  if (!BASE_PREFIX) return path;
  if (path === '/') return `${BASE_PREFIX}/`;
  return `${BASE_PREFIX}${path.startsWith('/') ? path : `/${path}`}`;
}

function parseStaffRoute(): { view: StaffView; table: string | null; tab: string | null } {
  const url = new URL(window.location.href);
  const p = stripBase(url.pathname).toLowerCase();
  const viewParam = url.searchParams.get('view')?.toLowerCase();
  const table = url.searchParams.get('table');
  const tab = url.searchParams.get('tab');

  if (viewParam === 'waiter' || p.startsWith('/waiter') || p.startsWith('/staff/waiter')) {
    return { view: 'waiter', table, tab };
  }
  if (viewParam === 'admin' || p.startsWith('/admin') || p.startsWith('/staff/admin')) {
    return { view: 'admin', table, tab };
  }
  return { view: 'hub', table, tab };
}

function StaffPortalShell() {
  const { connected, orders, tables, items } = useRestaurant();
  const [route, setRoute] = useState(parseStaffRoute);
  const [pinLocked, setPinLocked] = useState<boolean>(() => {
    try {
      return (
        window.sessionStorage.getItem(SESSION_UNLOCK_KEY) !== '1' ||
        !window.sessionStorage.getItem(STAFF_TOKEN_KEY)
      );
    } catch {
      return true;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [isDefaultPin, setIsDefaultPin] = useState(false);
  const [signingOutAll, setSigningOutAll] = useState(false);

  // Change PIN modal state
  const [showChangePin, setShowChangePin] = useState(false);
  const [currentPinVal, setCurrentPinVal] = useState('');
  const [newPinVal, setNewPinVal] = useState('');
  const [confirmPinVal, setConfirmPinVal] = useState('');
  const [pinUpdateError, setPinUpdateError] = useState('');
  const [pinUpdateSuccess, setPinUpdateSuccess] = useState(false);
  const [savingPin, setSavingPin] = useState(false);

  const navigate = useCallback((path: string) => {
    if (
      path === '/' ||
      path.startsWith('/menu') ||
      path.startsWith('/table/')
    ) {
      window.location.href = withBase(path);
      return;
    }
    window.history.pushState({}, '', withBase(path));
    setRoute(parseStaffRoute());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseStaffRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const lockPortal = useCallback(() => {
    try {
      window.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
      window.sessionStorage.removeItem(STAFF_TOKEN_KEY);
    } catch {
      // Ignore storage error
    }
    setPinInput('');
    setPinError('');
    setIsDefaultPin(false);
    setPinLocked(true);
  }, []);

  useEffect(() => {
    if (pinLocked) return;
    let tok = '';
    try {
      tok = window.sessionStorage.getItem(STAFF_TOKEN_KEY) || '';
    } catch {
      tok = '';
    }
    if (!tok) {
      lockPortal();
      return;
    }
    if (tok === 'static-preview') {
      setIsDefaultPin(getStaticPreviewPin() === '1234');
      fetch(withBase('/api/health'), {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      })
        .then(async (res) => {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && ct.includes('application/json')) {
            const data = (await res.json()) as { ok?: boolean };
            if (data.ok) {
              // Live server is available — require fresh PIN unlock so writes get a real staff token
              lockPortal();
            }
          }
        })
        .catch(() => {
          // True static host — keep local preview session active
        });
      return;
    }
    fetch(withBase('/api/staff/session'), {
      credentials: 'same-origin',
      headers: { 'x-staff-token': tok, Accept: 'application/json' },
    })
      .then(async (res) => {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.status === 404 || !ct.includes('application/json')) {
          return;
        }
        if (!res.ok) {
          lockPortal();
          return;
        }
        const data = (await res.json()) as {
          authenticated?: boolean;
          isDefaultPin?: boolean;
        };
        if (!data.authenticated) {
          lockPortal();
          return;
        }
        setIsDefaultPin(Boolean(data.isDefaultPin));
      })
      .catch(() => {
        // Ignore transient offline error; protected API calls still enforce x-staff-token
      });
  }, [pinLocked, lockPortal]);

  const verifyAndUnlock = useCallback(async (candidate: string) => {
    const trimmed = candidate.trim();
    if (!trimmed) {
      setPinError('Enter your staff PIN to continue.');
      return;
    }
    setVerifying(true);
    setPinError('');
    try {
      const result = await verifyStaffPinRequest(trimmed);
      if (!result.ok) {
        setPinError(result.error || 'Incorrect PIN. Please try again.');
        setPinInput('');
        return;
      }
      if (typeof result.isDefaultPin === 'boolean') {
        setIsDefaultPin(result.isDefaultPin);
      }
      try {
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
        if (result.staffToken) {
          window.sessionStorage.setItem(STAFF_TOKEN_KEY, result.staffToken);
        }
      } catch {
        // Ignore storage error
      }
      setPinInput('');
      setPinLocked(false);
    } finally {
      setVerifying(false);
    }
  }, []);

  const handleDigitPress = (digit: string) => {
    if (verifying || pinInput.length >= 6) return;
    const next = pinInput + digit;
    setPinInput(next);
    setPinError('');
    // Auto-submit on 4 digits when using standard 4-digit PINs if desired only on 4th digit? Wait: PIN could be 4-6 digits, so if length === 4 and default PIN is active or let user tap Unlock / press Enter. Let's auto-verify on 4 digits ONLY if isDefaultPin is true, OR let user tap Unlock when 5-6 digits; actually auto-verifying when length === 4 and pin matches is super snappy, and if it fails only if they didn't mean 4 digits — even cleaner: keep explicit Unlock button + Enter key, OR auto-submit when length === 4? Wait: if they set a 6-digit PIN, auto-submit at 4 digits would error prematurely! So keep explicit Unlock button + Enter key + quick 4+ digit enable.
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyAndUnlock(pinInput);
  };

  const handleLogoutAllDevices = async () => {
    setSigningOutAll(true);
    try {
      let tok = '';
      try {
        tok = window.sessionStorage.getItem(STAFF_TOKEN_KEY) || '';
      } catch {
        tok = '';
      }
      if (tok) {
        await fetch('/api/staff/logout-all', {
          method: 'POST',
          headers: { 'x-staff-token': tok },
        });
      }
    } finally {
      setSigningOutAll(false);
      lockPortal();
    }
  };

  const handleChangePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinUpdateError('');
    setPinUpdateSuccess(false);

    if (!/^\d{4,6}$/.test(newPinVal.trim())) {
      setPinUpdateError('New PIN must be 4 to 6 numeric digits.');
      return;
    }
    if (newPinVal.trim() !== confirmPinVal.trim()) {
      setPinUpdateError('New PIN and confirmation do not match.');
      return;
    }

    let tok = '';
    try {
      tok = window.sessionStorage.getItem(STAFF_TOKEN_KEY) || '';
    } catch {
      tok = '';
    }
    if (!tok) {
      lockPortal();
      return;
    }

    setSavingPin(true);
    try {
      if (tok === 'static-preview') {
        const currentExpected = getStaticPreviewPin();
        if (currentPinVal.trim() !== currentExpected) {
          setPinUpdateError('Current PIN is incorrect.');
          return;
        }
        setStaticPreviewPin(newPinVal.trim());
        setIsDefaultPin(newPinVal.trim() === '1234');
        setPinUpdateSuccess(true);
        setCurrentPinVal('');
        setNewPinVal('');
        setConfirmPinVal('');
        setTimeout(() => {
          setShowChangePin(false);
          setPinUpdateSuccess(false);
        }, 1200);
        return;
      }

      const res = await fetch(withBase('/api/staff/pin'), {
        method: 'PUT',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'x-staff-token': tok,
        },
        body: JSON.stringify({
          currentPin: currentPinVal.trim(),
          newPin: newPinVal.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        isDefaultPin?: boolean;
        staffToken?: string;
      };
      if (!res.ok || !data.ok) {
        setPinUpdateError(data.error || 'Could not update staff PIN.');
        return;
      }
      if (data.staffToken) {
        try {
          window.sessionStorage.setItem(STAFF_TOKEN_KEY, data.staffToken);
        } catch {
          // Ignore storage error
        }
      }
      if (typeof data.isDefaultPin === 'boolean') {
        setIsDefaultPin(data.isDefaultPin);
      }
      setPinUpdateSuccess(true);
      setCurrentPinVal('');
      setNewPinVal('');
      setConfirmPinVal('');
      setTimeout(() => {
        setShowChangePin(false);
        setPinUpdateSuccess(false);
      }, 1200);
    } catch {
      setPinUpdateError('Failed to update PIN. Check your connection.');
    } finally {
      setSavingPin(false);
    }
  };

  const summary = useMemo(() => {
    const activeOrders = orders.filter(
      (o) => !['served', 'cancelled'].includes(o.status)
    ).length;
    const occupiedTables = tables.filter((t) => t.status !== 'available').length;
    const availableItems = items.filter((i) => i.available).length;
    return { activeOrders, occupiedTables, availableItems };
  }, [orders, tables, items]);

  if (pinLocked) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 py-10 text-[var(--foreground)]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-7 text-center space-y-5"
          >
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <a
                href="/"
                className="inline-flex items-center gap-1 hover:text-[var(--primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Customer Site</span>
              </a>
              <span className="font-semibold text-[var(--primary)]">
                Swad Sangwari
              </span>
            </div>

            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-[var(--primary)]/50 bg-[var(--secondary)] text-[var(--primary)]">
              <Lock className="h-6 w-6" />
            </div>

            <div>
              <h1 className="font-display text-3xl font-semibold">
                Authorized Staff Only
              </h1>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Restricted to Swad Sangwari staff. Enter your 4–6 digit PIN to
                access kitchen, waiter, and management controls.
              </p>
            </div>

            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              {/* Visual PIN Dots + Keyboard Input */}
              <div className="space-y-2">
                <div
                  className="flex justify-center gap-2.5 py-1"
                  aria-hidden="true"
                >
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const filled = idx < pinInput.length;
                    if (idx >= 4 && pinInput.length <= 4) return null;
                    return (
                      <span
                        key={idx}
                        className={`h-3.5 w-3.5 rounded-full border transition-colors ${
                          filled
                            ? 'border-[var(--primary)] bg-[var(--primary)]'
                            : 'border-[var(--border)] bg-[var(--background)]'
                        }`}
                      />
                    );
                  })}
                </div>

                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setPinError('');
                  }}
                  placeholder="Enter 4–6 digit PIN"
                  className="field text-center text-base tracking-[0.4em]"
                  aria-label="Staff PIN"
                  autoFocus
                />
              </div>

              {/* Touch Keypad for Waiter Phones & Counter Tablets */}
              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleDigitPress(num)}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 font-display text-xl font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] active:scale-95"
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setPinInput('');
                    setPinError('');
                  }}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => handleDigitPress('0')}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 font-display text-xl font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] active:scale-95"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPinInput((p) => p.slice(0, -1))}
                  className="flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)] py-3 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  aria-label="Backspace"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>

              {pinError && (
                <p className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-300">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifying || pinInput.length < 4}
                className="btn-gold w-full disabled:opacity-50"
              >
                {verifying ? 'Verifying…' : 'Unlock Staff Portal'}
              </button>
            </form>
          </motion.div>
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {route.view === 'admin' ? (
          <motion.div
            key="staff-admin"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <AdminPage
              onNavigate={navigate}
              initialTab={
                route.tab === 'tables' ||
                route.tab === 'menu' ||
                route.tab === 'waiter' ||
                route.tab === 'guard'
                  ? route.tab
                  : 'orders'
              }
              onLock={lockPortal}
            />
          </motion.div>
        ) : route.view === 'waiter' ? (
          <motion.div
            key="staff-waiter"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <WaiterPage
              initialTableId={route.table}
              onNavigate={navigate}
              onLock={lockPortal}
            />
          </motion.div>
        ) : (
          <motion.div
            key="staff-hub"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="min-h-screen bg-[var(--background)] text-[var(--foreground)]"
          >
            {/* Dedicated Staff Portal Top Bar */}
            <header className="border-b border-[var(--border)] bg-[var(--card)]">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <span className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[var(--primary)]/65 bg-[#191919]">
                    <img
                      src="/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png"
                      alt="Swad Sangwari brand crest"
                      className="h-full w-full scale-[1.06] object-cover"
                    />
                  </span>
                  <div>
                    <p className="font-display text-2xl font-semibold leading-none">
                      Swad Sangwari · Staff Portal
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          connected ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                      <span>
                        {connected
                          ? 'Real-time kitchen & table sync active'
                          : 'Connecting to server…'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPinUpdateError('');
                      setPinUpdateSuccess(false);
                      setShowChangePin(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-xs font-medium text-[var(--foreground)] hover:border-[var(--primary)]"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-[var(--primary)]" />
                    <span>Change PIN</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogoutAllDevices}
                    disabled={signingOutAll}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:border-rose-500/60 hover:text-rose-300 disabled:opacity-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{signingOutAll ? 'Signing Out…' : 'Sign Out All Devices'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={lockPortal}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)]"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Lock Screen</span>
                  </button>
                  <a
                    href="/"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--primary)]" />
                    <span>Customer Website</span>
                  </a>
                </div>
              </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-10">
              {/* Portal Hero */}
              <div className="max-w-2xl space-y-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Staff-Only Operations Workspace</span>
                </p>
                <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                  Choose Your Staff Station
                </h1>
                <p className="text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
                  Private internal staff portal for Swad Sangwari, Nava Raipur.
                  All orders from customer table QR scans, online orders, and
                  waiters synchronize live across every station.
                </p>
              </div>

              {isDefaultPin && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/40 bg-amber-950/25 px-5 py-4">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                    <div>
                      <p className="text-sm font-semibold text-amber-200">
                        Initial Staff PIN Is Still Active
                      </p>
                      <p className="text-xs text-amber-200/80">
                        Set a private 4–6 digit manager PIN now so only authorized
                        Swad Sangwari staff can enter this portal.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPinUpdateError('');
                      setPinUpdateSuccess(false);
                      setShowChangePin(true);
                    }}
                    className="btn-gold-sm shrink-0"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Set Private PIN</span>
                  </button>
                </div>
              )}

              {/* Live Shift Snapshot */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Active Kitchen Orders
                  </p>
                  <p className="mt-1 font-display text-4xl font-semibold text-[var(--primary)] tabular-nums">
                    {summary.activeOrders}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Occupied Tables
                  </p>
                  <p className="mt-1 font-display text-4xl font-semibold tabular-nums">
                    {summary.occupiedTables} / {tables.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Menu Items In Stock
                  </p>
                  <p className="mt-1 font-display text-4xl font-semibold tabular-nums">
                    {summary.availableItems} / {items.length}
                  </p>
                </div>
              </div>

              {/* Staff Workspaces Grid */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => navigate('/staff/admin')}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--primary)]/40 bg-[var(--card)] p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]"
                >
                  <div>
                    <div className="grid h-12 w-12 place-items-center rounded-xl border border-[var(--primary)]/40 bg-[var(--secondary)] text-[var(--primary)]">
                      <ClipboardList className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 font-display text-3xl font-semibold group-hover:text-[var(--primary)]">
                      Admin Panel &amp; Kitchen Console
                    </h2>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                      Manage live incoming orders from QR tables and waiters,
                      progress cooking stages, and oversee daily revenue.
                    </p>
                  </div>
                  <span className="mt-6 text-sm font-semibold text-[var(--primary)]">
                    Open Admin Panel →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/staff/waiter')}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]"
                >
                  <div>
                    <div className="grid h-12 w-12 place-items-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--primary)]">
                      <UserCheck className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 font-display text-3xl font-semibold group-hover:text-[var(--primary)]">
                      Waiter Handheld Terminal
                    </h2>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                      Fast table-side order pad for waiters. Pick a table, add
                      Full/Half dishes with notes, and fire KOTs straight to the
                      kitchen.
                    </p>
                  </div>
                  <span className="mt-6 text-sm font-semibold text-[var(--primary)]">
                    Open Waiter Terminal →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/staff/admin?tab=tables')}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]"
                >
                  <div>
                    <div className="grid h-12 w-12 place-items-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--primary)]">
                      <LayoutGrid className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 font-display text-3xl font-semibold group-hover:text-[var(--primary)]">
                      Table Floor &amp; QR Studio
                    </h2>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                      Track real-time table occupancy, handle bill requests, add
                      dining tables, and print scannable table QR tents.
                    </p>
                  </div>
                  <span className="mt-6 text-sm font-semibold text-[var(--primary)]">
                    Open Table Floor →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/staff/admin?tab=menu')}
                  className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]"
                >
                  <div>
                    <div className="grid h-12 w-12 place-items-center rounded-xl border border-[var(--border)] bg-[var(--background)] text-[var(--primary)]">
                      <UtensilsCrossed className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 font-display text-3xl font-semibold group-hover:text-[var(--primary)]">
                      Menu &amp; Stock Manager
                    </h2>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                      Add new dishes, edit Full/Half prices, feature popular
                      items, or toggle Out-of-Stock instantaneously on customer
                      QR menus.
                    </p>
                  </div>
                  <span className="mt-6 text-sm font-semibold text-[var(--primary)]">
                    Open Menu Manager →
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/staff/admin?tab=guard')}
                  className="group flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-[var(--card)] p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)] md:col-span-2"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-emerald-500/40 bg-emerald-950/30 text-emerald-400">
                        <ShieldAlert className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="font-display text-3xl font-semibold group-hover:text-[var(--primary)]">
                          In-Hotel Guard &amp; Anti-Prank Shield
                        </h2>
                        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                          Blocks fun/fake orders placed from outside the hotel.
                          View blocked online attempts, manage Today&apos;s Dining
                          Code, and set GPS proximity rules.
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-[var(--primary)]">
                      Open Hotel Guard →
                    </span>
                  </div>
                </button>
              </div>
            </main>

            {/* Change Staff PIN Modal */}
            {showChangePin && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
                role="dialog"
                aria-modal="true"
                onClick={() => setShowChangePin(false)}
              >
                <form
                  onSubmit={handleChangePinSubmit}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-[var(--primary)]" />
                      <h2 className="font-display text-2xl font-semibold">
                        Change Staff PIN
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowChangePin(false)}
                      className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted-foreground)]">
                      Current PIN
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={currentPinVal}
                      onChange={(e) =>
                        setCurrentPinVal(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="Enter current PIN"
                      className="field tracking-[0.25em]"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted-foreground)]">
                      New PIN (4–6 digits)
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={newPinVal}
                      onChange={(e) =>
                        setNewPinVal(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="New 4–6 digit PIN"
                      className="field tracking-[0.25em]"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-[var(--muted-foreground)]">
                      Confirm New PIN
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={confirmPinVal}
                      onChange={(e) =>
                        setConfirmPinVal(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="Re-enter new PIN"
                      className="field tracking-[0.25em]"
                      required
                    />
                  </div>

                  {pinUpdateError && (
                    <p className="text-xs text-rose-300">{pinUpdateError}</p>
                  )}
                  {pinUpdateSuccess && (
                    <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Staff PIN updated successfully.</span>
                    </p>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowChangePin(false)}
                      className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingPin}
                      className="btn-gold-sm"
                    >
                      {savingPin ? 'Saving…' : 'Save New PIN'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default function StaffApp() {
  return (
    <RestaurantProvider>
      <StaffPortalShell />
    </RestaurantProvider>
  );
}
