import { Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { useRestaurant } from '../context/RestaurantContext.tsx';
import type { MenuItem } from '../types.ts';

interface DishAddControlProps {
  item: MenuItem;
  compact?: boolean;
}

export function DishAddControl({ item, compact = false }: DishAddControlProps) {
  const { addToCart, getCartQty, setCartQty } = useRestaurant();
  const [selectedPortion, setSelectedPortion] = useState(0);

  if (!item.available) {
    return (
      <span className="text-xs font-medium text-[var(--muted-foreground)] whitespace-nowrap shrink-0">
        Out of stock
      </span>
    );
  }

  const hasMultiplePortions = item.prices.length > 1;
  const qty = getCartQty(item.id, selectedPortion);
  const entryKey = `${item.id}::${selectedPortion}`;

  return (
    <div className="flex flex-col items-end gap-1.5 shrink-0">
      {hasMultiplePortions && (
        <div
          className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--background)] p-0.5 text-[11px]"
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
                className={`rounded px-2 py-0.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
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

      {qty > 0 ? (
        <motion.div
          key="qty-pill"
          initial={{ opacity: 0.7, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="qty-pill"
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
          onClick={() => addToCart(item, selectedPortion)}
          className={compact ? 'btn-gold-sm' : 'btn-gold-sm'}
          aria-label={`Add ${item.name} to cart`}
        >
          <Plus className="h-4 w-4" />
          <span>{compact ? 'Add' : 'Add to Cart'}</span>
        </motion.button>
      )}
    </div>
  );
}
