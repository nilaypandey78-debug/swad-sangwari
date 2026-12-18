import type { MenuItem } from '../types.ts';

export const SOUP_SPLIT_BOWL_FEE = 20;
export const SOUP_SPLIT_LABEL = 'Split 1/2 (2 Bowls +₹20)';

export function isSplittableSoup(
  item: Pick<MenuItem, 'id' | 'categoryId' | 'name'>
): boolean {
  if (item.categoryId !== 'soups') return false;
  if (item.id.includes('extra-')) return false;
  const normalized = item.name.trim().toLowerCase();
  if (normalized.startsWith('extra ')) return false;
  return true;
}
