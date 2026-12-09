import { ArrowUp } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'motion/react';
import { useState } from 'react';

export function ScrollProgressBar() {
  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });
  const [showTopBtn, setShowTopBtn] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setShowTopBtn(latest > 520);
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: 'left' }}
        className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-[var(--primary)] via-[var(--primary-glow)] to-[var(--accent)]"
      />

      <AnimatePresence>
        {showTopBtn && (
          <motion.button
            key="scroll-to-top"
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll back to top"
            className="no-print fixed right-4 bottom-20 z-30 grid h-11 w-11 place-items-center rounded-full border border-[var(--primary)]/50 bg-[var(--card)]/90 text-[var(--primary)] shadow-lg backdrop-blur-md transition-colors hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] sm:right-6"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
