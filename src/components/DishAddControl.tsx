import { Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type { MenuItem } from '../types.ts';
import { isSplittableSoup, SOUP_SPLIT_BOWL_FEE } from '../utils/soupSplit.ts';

interface DishAddControlProps {
  item: MenuItem;
  compact?: boolean;
}

export function DishAddControl({ item, compact = false }: DishAddControlProps) {
  const { addToCart, getCartQty, setCartQty } = useRestaurant();
  const [selectedPortion, setSelectedPortion] = useState(0);
  const [splitBowl, setSplitBowl] = useState(false);

  if (!item.available) {
    return (
      <span className="inline-flex items-center rounded-lg border border-rose-500/40 bg-rose-950/30 px-2.5 py-1 text-xs font-semibold text-rose-300 whitespace-nowrap shrink-0">
        Out of Stock
      </span>
    );
  }

  const hasMultiplePortions = item.prices.length > 1;
  const splittableSoup = isSplittableSoup(item);
  const activeSplit = splittableSoup && splitBowl;
  const qty = getCartQty(item.id, selectedPortion, activeSplit);
  const entryKey = activeSplit
    ? `${item.id}::${selectedPortion}::split`
    : `${item.id}::${selectedPortion}`;
  const activePrice =
    item.prices[selectedPortion] + (activeSplit ? SOUP_SPLIT_BOWL_FEE : 0);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-col sm:items-end sm:gap-1.5 shrink-0 w-full sm:w-auto">
      <div className="flex flex-wrap items-center gap-1.5">
        {hasMultiplePortions && (
          <div
            className="inline-flex flex-wrap items-center rounded-md border border-[var(--border)] bg-[var(--background)] p-0.5 text-[11px]"
            role="group"
            aria-label={`Portion size for ${item.name}`}
          >
            {item.prices.map((price, idx) => {
              const label = item.portionLabels?.[idx] || (idx === 0 ? 'Full' : 'Half');
              const active = selectedPortion === idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelectedPortion(idx)}
                  className={`min-h-[30px] rounded px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {label} ₹{price}
                </button>
              );
            })}
          </div>
        )}

        {splittableSoup && (
          <div
            className="inline-flex flex-wrap items-center rounded-md border border-[var(--border)] bg-[var(--background)] p-0.5 text-[11px]"
            role="group"
            aria-label={`Bowl option for ${item.name}`}
          >
            <button
              type="button"
              onClick={() => setSplitBowl(false)}
              className={`min-h-[30px] rounded px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                !splitBowl
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
            >
              1 Bowl ₹{item.prices[selectedPortion]}
            </button>
            <button
              type="button"
              onClick={() => setSplitBowl(true)}
              className={`min-h-[30px] rounded px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                splitBowl
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
              }`}
              title="Divide single soup into 2 half bowls (+₹20)"
            >
              2 Bowls (1/2) ₹{item.prices[selectedPortion] + SOUP_SPLIT_BOWL_FEE}
            </button>
          </div>
        )}
      </div>

      {qty > 0 ? (
        <motion.div
          key="qty-pill"
          initial={{ opacity: 0.7, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="qty-pill ml-auto sm:ml-0"
          role="group"
          aria-label={`${item.name} quantity`}
        >
          <button
            type="button"
            onClick={() => setCartQty(entryKey, qty - 1)}
            aria-label={`Decrease ${item.name} quantity`}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-6 text-center text-sm font-semibold tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setCartQty(entryKey, qty + 1)}
            aria-label={`Increase ${item.name} quantity`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      ) : (
        <motion.button
          key="add-btn"
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => addToCart(item, selectedPortion, activeSplit)}
          className={`${compact ? 'btn-gold-sm' : 'btn-gold-sm'} ml-auto sm:ml-0`}
          aria-label={`Add ${item.name}${activeSplit ? ' divided in 2 bowls' : ''} for ₹${activePrice} to cart`}
        >
          <Plus className="h-4 w-4" />
          <span>{compact ? 'Add' : 'Add to Cart'}</span>
        </motion.button>
      )}
    </div>
  );
}
