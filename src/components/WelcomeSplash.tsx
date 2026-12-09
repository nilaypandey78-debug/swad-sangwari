import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';

interface WelcomeSplashProps {
  visible: boolean;
  tableId?: string | null;
  onDismiss: () => void;
}

export function WelcomeSplash({
  visible,
  tableId,
  onDismiss,
}: WelcomeSplashProps) {
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="welcome-splash"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="no-print fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[var(--background)] px-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to Swad Sangwari"
        >
          {/* Warm saffron & burgundy ambient radial glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, oklch(79% 0.14 78 / 0.18), transparent 52%), radial-gradient(circle at 50% 70%, oklch(34% 0.11 22 / 0.32), transparent 60%)',
            }}
          />

          <div className="relative flex max-w-lg flex-col items-center">
            {/* Animated SS Crest Emblem */}
            <motion.div
              initial={{ opacity: 0, scale: 0.72, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative grid h-20 w-20 place-items-center rounded-full border border-[var(--primary)]/70 bg-[var(--secondary)] shadow-[0_0_40px_-8px_oklch(79%_0.14_78/0.45)]"
            >
              <span className="font-display text-3xl font-bold tracking-wide text-[var(--primary)]">
                SS
              </span>
            </motion.div>

            {/* Devanagari Greeting */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.18,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-6 text-sm font-medium tracking-[0.18em] text-[var(--primary)]"
            >
              स्वाद संगवारी में आपका स्वागत है
            </motion.p>

            {/* Brand Welcome Title */}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.28,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-2 font-display text-5xl font-semibold tracking-tight text-[var(--foreground)] sm:text-6xl"
            >
              Swad Sangwari
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.42,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-3 text-sm text-[var(--muted-foreground)] sm:text-base"
            >
              {tableId
                ? `Welcome to Table ${tableId.replace(/^T/i, '')} · Pure Vegetarian Family Dining`
                : 'Authentic Flavours · Memorable Moments · Nava Raipur'}
            </motion.p>

            {/* 2-second compositor progress bar */}
            <div className="mt-8 h-[2px] w-44 overflow-hidden rounded-full bg-[var(--border)]">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.9, ease: 'linear' }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full bg-[var(--primary)]"
              />
            </div>

            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              whileHover={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.3 }}
              onClick={onDismiss}
              className="mt-5 text-xs font-medium tracking-wider text-[var(--muted-foreground)] hover:text-[var(--primary)]"
            >
              Enter →
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
