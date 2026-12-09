import { motion } from 'motion/react';
import { useState } from 'react';
import { getDishPhoto } from '../lib/dishImages.ts';

interface DishMediaProps {
  dishId: string;
  dishName: string;
  categoryId?: string;
  className?: string;
}

function CulinaryArtwork({ dishId, dishName }: { dishId: string; dishName: string }) {
  const isManchurian = dishId.includes('manchurian');
  const isMomo = dishId.includes('momo');

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#2a1d17] via-[#1f1612] to-[#15100d] p-6 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 30% 25%, oklch(79% 0.14 78 / 0.35), transparent 55%), radial-gradient(circle at 75% 80%, oklch(34% 0.11 22 / 0.55), transparent 50%)',
        }}
      />
      {isManchurian ? (
        <svg
          viewBox="0 0 120 90"
          className="relative h-24 w-32 text-[var(--primary)]"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="60" cy="68" rx="44" ry="12" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
          <path d="M22 52c0 14 17 22 38 22s38-8 38-22H22z" fill="oklch(24% 0.02 38)" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="44" cy="48" r="8" fill="oklch(48% 0.15 35)" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="62" cy="44" r="9" fill="oklch(44% 0.16 32)" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="77" cy="49" r="8" fill="oklch(48% 0.15 35)" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="53" cy="54" r="7.5" fill="oklch(42% 0.14 30)" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="69" cy="55" r="7.5" fill="oklch(45% 0.15 34)" stroke="currentColor" strokeWidth="1.2" />
          <path d="M40 32c3-4 6-4 8 0M58 28c3-5 6-5 8 0M72 32c3-4 6-4 8 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      ) : isMomo ? (
        <svg
          viewBox="0 0 120 90"
          className="relative h-24 w-32 text-[var(--primary)]"
          fill="none"
          aria-hidden="true"
        >
          <ellipse cx="60" cy="66" rx="42" ry="13" fill="oklch(25% 0.02 42)" stroke="currentColor" strokeWidth="1.5" />
          <path d="M36 56c0-9 8-16 14-16s14 7 14 16H36z" fill="oklch(92% 0.03 82)" stroke="currentColor" strokeWidth="1.3" />
          <path d="M56 54c0-9 8-16 14-16s14 7 14 16H56z" fill="oklch(90% 0.03 82)" stroke="currentColor" strokeWidth="1.3" />
          <path d="M45 60c0-9 8-15 15-15s15 6 15 15H45z" fill="oklch(94% 0.03 82)" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="88" cy="62" r="7" fill="oklch(50% 0.18 28)" stroke="currentColor" strokeWidth="1.2" />
          <path d="M46 27c2-4 5-4 6 0M65 24c2-4 5-4 6 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 120 90"
          className="relative h-20 w-28 text-[var(--primary)]"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="60" cy="48" r="28" stroke="currentColor" strokeWidth="1.5" opacity="0.7" />
          <circle cx="60" cy="48" r="20" stroke="currentColor" strokeWidth="1" opacity="0.4" />
          <path d="M48 48h24M60 36v24" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </svg>
      )}
      <span className="relative mt-2 font-display text-lg font-semibold text-[var(--foreground)]">
        {dishName}
      </span>
      <span className="relative mt-0.5 text-xs tracking-wider text-[var(--primary)]">
        Freshly Prepared to Order
      </span>
    </div>
  );
}

export function DishMedia({
  dishId,
  dishName,
  categoryId,
  className = '',
}: DishMediaProps) {
  const [errored, setErrored] = useState(false);
  const src = getDishPhoto(dishId, categoryId);

  if (!src || errored) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <CulinaryArtwork dishId={dishId} dishName={dishName} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[var(--muted)] ${className}`}>
      <motion.img
        src={src}
        alt={dishName}
        referrerPolicy="no-referrer"
        onError={() => setErrored(true)}
        initial={{ opacity: 0.72, scale: 1.07 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="h-full w-full object-cover transition-transform duration-700 ease-out will-change-transform group-hover:scale-110"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
      />
    </div>
  );
}
