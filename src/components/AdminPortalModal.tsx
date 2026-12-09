import { ArrowRight, Delete, Lock, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { STAFF_TOKEN_KEY } from '../context/RestaurantContext.tsx';

const SESSION_UNLOCK_KEY = 'swad_staff_unlocked';
const RAW_BASE = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = RAW_BASE === '/' ? '' : RAW_BASE.replace(/\/+$/, '');

interface AdminPortalModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminPortalModal({ open, onClose }: AdminPortalModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (open) {
      setPinInput('');
      setPinError('');
    }
  }, [open]);

  const handleDigitPress = (digit: string) => {
    if (verifying || pinInput.length >= 6) return;
    setPinInput((prev) => prev + digit);
    setPinError('');
  };

  const verifyAndLaunch = async (target: 'hub' | 'admin') => {
    const trimmed = pinInput.trim();
    if (!trimmed) {
      setPinError('Enter your staff PIN to continue.');
      return;
    }

    setVerifying(true);
    setPinError('');

    let isStaticHost = false;
    try {
      const res = await fetch('/api/staff/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: trimmed }),
      });
      const ct = res.headers.get('content-type') || '';

      if (res.status === 404 || !ct.includes('application/json')) {
        isStaticHost = true;
      } else {
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          staffToken?: string;
        };
        if (!res.ok || !data.ok) {
          setPinError(data.error || 'Incorrect PIN. Please try again.');
          setPinInput('');
          setVerifying(false);
          return;
        }
        try {
          window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
          if (data.staffToken) {
            window.sessionStorage.setItem(STAFF_TOKEN_KEY, data.staffToken);
          }
        } catch {
          // Ignore storage errors
        }
        window.location.href =
          target === 'admin'
            ? `${BASE_PREFIX}/staff/admin`
            : `${BASE_PREFIX}/staff`;
        return;
      }
    } catch {
      setPinError('Unable to verify PIN right now. Please try again.');
      setVerifying(false);
      return;
    }

    if (isStaticHost) {
      if (trimmed !== '1234') {
        setPinError('Incorrect PIN. Please try again.');
        setPinInput('');
        setVerifying(false);
        return;
      }
      try {
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
        window.sessionStorage.setItem(STAFF_TOKEN_KEY, 'static-preview');
      } catch {
        // Ignore storage errors
      }
      window.location.href =
        target === 'admin'
          ? `${BASE_PREFIX}/staff.html?view=admin`
          : `${BASE_PREFIX}/staff.html`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyAndLaunch('admin');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="hidden-admin-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Admin and Staff Portal Access"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[var(--primary)]/35 bg-[var(--card)] p-6 text-center space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--primary)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin &amp; Staff Access</span>
              </span>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                aria-label="Close PIN modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[var(--primary)]/50 bg-[var(--secondary)] text-[var(--primary)]">
              <Lock className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-display text-3xl font-semibold text-[var(--foreground)]">
                Admin &amp; Staff Portal
              </h2>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Enter your 4–6 digit PIN to open the Admin Panel and Staff
                operations portal.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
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
                        className={`h-3 w-3 rounded-full border transition-colors ${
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
                  placeholder="Enter PIN"
                  className="field text-center text-base tracking-[0.4em]"
                  aria-label="Admin Staff PIN"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleDigitPress(num)}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 font-display text-xl font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] active:scale-95"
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
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => handleDigitPress('0')}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 font-display text-xl font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] active:scale-95"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPinInput((p) => p.slice(0, -1))}
                  className="flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)] py-2.5 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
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

              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  disabled={verifying || pinInput.length < 4}
                  className="btn-gold w-full disabled:opacity-50"
                >
                  <span>
                    {verifying ? 'Verifying…' : 'Unlock Admin Panel'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={verifying || pinInput.length < 4}
                  onClick={() => void verifyAndLaunch('hub')}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-45"
                >
                  Open Staff Portal Hub
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
