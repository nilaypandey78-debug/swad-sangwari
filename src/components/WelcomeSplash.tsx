import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';

interface WelcomeSplashProps {
  visible: boolean;
  tableId?: string | null;
  onDismiss: () => void;
}

function HeritageCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`h-10 w-10 text-[var(--primary)]/75 sm:h-14 sm:w-14 ${className}`}
    >
      {/* Outer double border */}
      <path d="M2 62V16C2 8.27 8.27 2 16 2h46" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M8 62V19c0-6.08 4.92-11 11-11h43"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.55"
      />
      {/* Classic rosette motif */}
      <circle cx="17" cy="17" r="4.5" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="17" cy="17" r="1.4" fill="currentColor" />
      <path d="M17 9v3M17 22v3M9 17h3M22 17h3" stroke="currentColor" strokeWidth="0.8" />
      {/* Inner step accent */}
      <path d="M26 14h10M14 26v10" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
    </svg>
  );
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

  const petalAngles = [
    0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270,
    292.5, 315, 337.5,
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="welcome-splash"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="no-print fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[var(--background)] px-5 py-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to Swad Sangwari"
        >
          {/* Candlelit saffron & royal burgundy velvet atmosphere */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 42%, oklch(79% 0.14 78 / 0.16), transparent 52%), radial-gradient(ellipse at 50% 80%, oklch(34% 0.11 22 / 0.42), transparent 65%), radial-gradient(circle at 50% 50%, transparent 45%, oklch(8% 0.01 35 / 0.72) 100%)',
            }}
          />

          {/* Vintage Double Architectural Frame + Rosette Corners */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-2.5 border border-[var(--primary)]/28 sm:inset-6"
          >
            <div className="absolute inset-2 border border-[var(--primary)]/14" />
            <div className="absolute inset-3.5 border border-dotted border-[var(--primary)]/20" />
            <HeritageCorner className="absolute top-0 left-0" />
            <HeritageCorner className="absolute top-0 right-0 rotate-90" />
            <HeritageCorner className="absolute bottom-0 right-0 rotate-180" />
            <HeritageCorner className="absolute bottom-0 left-0 -rotate-90" />
          </motion.div>

          {/* Centered Traditional Arched Plaque */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex w-full max-w-md flex-col items-center rounded-t-[10rem] border border-[var(--primary)]/28 bg-[oklch(18.5%_0.014_36/0.68)] px-6 pt-9 pb-8 shadow-[inset_0_0_60px_oklch(0%_0_0/0.5)] sm:rounded-t-[14rem] sm:px-12 sm:pt-14 sm:pb-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-t-[13.2rem] border border-[var(--primary)]/14"
            />

            <div className="relative flex w-full flex-col items-center">
              {/* Classical Sanskrit Hospitality Motto */}
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 0.88, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="text-[11px] font-medium tracking-[0.26em] text-[var(--primary)]/85"
              >
                ॥ अतिथि देवो भवः ॥
              </motion.p>

              {/* Engraved Brass / Gold-Leaf Seal Crest */}
              <motion.div
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="relative mt-4 grid h-24 w-24 place-items-center sm:h-28 sm:w-28"
              >
                <motion.svg
                  viewBox="0 0 140 140"
                  fill="none"
                  aria-hidden="true"
                  initial={{ rotate: -14, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 h-full w-full text-[var(--primary)]"
                >
                  <circle
                    cx="70"
                    cy="70"
                    r="64"
                    stroke="currentColor"
                    strokeWidth="0.9"
                    opacity="0.45"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    opacity="0.85"
                  />
                  {petalAngles.map((deg) => (
                    <path
                      key={deg}
                      d="M70 14c2 4.5 2 8 0 11-2-3-2-6.5 0-11z"
                      stroke="currentColor"
                      strokeWidth="0.85"
                      opacity="0.7"
                      transform={`rotate(${deg} 70 70)`}
                    />
                  ))}
                  <circle
                    cx="70"
                    cy="70"
                    r="42"
                    fill="oklch(22% 0.045 25 / 0.92)"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="37"
                    stroke="currentColor"
                    strokeWidth="0.6"
                    strokeDasharray="2 3"
                    opacity="0.65"
                  />
                </motion.svg>
                <div className="relative h-[4.7rem] w-[4.7rem] overflow-hidden rounded-full border border-[var(--primary)]/70 bg-[#191919] shadow-lg sm:h-[5.45rem] sm:w-[5.45rem]">
                  <img
                    src="/assets/aistudio/Screenshot_2026-12-13_122017_976c9283.png"
                    alt="Swad Sangwari brand crest"
                    className="h-full w-full scale-[1.06] object-cover"
                  />
                </div>
              </motion.div>

              {/* Devanagari Welcome Line */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.18,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-5 text-sm font-medium tracking-[0.2em] text-[var(--primary)]"
              >
                स्वाद संगवारी में आपका स्वागत है
              </motion.p>

              {/* Classic Serif Establishment Title */}
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.25,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-2 font-display text-5xl font-semibold leading-none tracking-tight text-[var(--foreground)] text-balance sm:text-6xl"
              >
                Swad Sangwari
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ duration: 0.45, delay: 0.32 }}
                className="mt-2 text-[10px] font-semibold tracking-[0.28em] uppercase text-[var(--muted-foreground)] sm:text-[11px]"
              >
                Family Restaurant &amp; Sweets · Nava Raipur
              </motion.p>

              {/* Flourished Brass Divider */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{
                  duration: 0.65,
                  delay: 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-4 flex w-56 items-center gap-3 text-[var(--primary)]/80"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-current" />
                <svg viewBox="0 0 24 12" fill="currentColor" className="h-3 w-6 shrink-0">
                  <path d="M12 0l2.2 4.4L20 6l-5.8 1.6L12 12l-2.2-4.4L4 6l5.8-1.6L12 0z" />
                </svg>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-current" />
              </motion.div>

              {/* Warm Italic Dining Invitation */}
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.42,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-3 font-display text-lg italic text-[var(--foreground)]/85 sm:text-xl"
              >
                {tableId
                  ? `Table ${tableId.replace(/^T/i, '')} · Your Pure Vegetarian Menu Awaits`
                  : 'Authentic Flavours · Pure Vegetarian Tradition'}
              </motion.p>

              {/* Fine Hairline 2-Second Progress & Classic Enter */}
              <div className="mt-7 flex w-56 flex-col items-center gap-2.5">
                <div className="h-px w-full overflow-hidden bg-[var(--primary)]/20">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.9, ease: 'linear' }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full w-full bg-[var(--primary)]"
                  />
                </div>

                <div className="flex w-full items-center justify-between text-[11px] text-[var(--muted-foreground)]">
                  <span className="font-display italic">Sector 28 · Est. Warmth</span>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.92 }}
                    whileHover={{ opacity: 1 }}
                    transition={{ delay: 0.45, duration: 0.25 }}
                    onClick={onDismiss}
                    className="font-semibold tracking-[0.18em] uppercase text-[var(--primary)] hover:underline"
                  >
                    Enter →
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
