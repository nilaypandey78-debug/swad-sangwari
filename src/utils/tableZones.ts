import type { TableInfo } from '../types.ts';

export type TableArea = 'inside' | 'outside';

export const INSIDE_ZONE_LABEL = 'Inside';
export const OUTSIDE_ZONE_LABEL = 'Outside';

export function getTableArea(tableOrZone?: Pick<TableInfo, 'zone' | 'label'> | string | null): TableArea {
  if (!tableOrZone) return 'inside';
  const raw =
    typeof tableOrZone === 'string'
      ? tableOrZone
      : `${tableOrZone.zone || ''} ${tableOrZone.label || ''}`;
  const lower = raw.toLowerCase();
  if (
    lower.includes('outside') ||
    lower.includes('outdoor') ||
    lower.includes('patio') ||
    lower.includes('garden') ||
    lower.includes('exterior')
  ) {
    return 'outside';
  }
  return 'inside';
}

export function getAreaLabel(area: TableArea): string {
  return area === 'outside' ? OUTSIDE_ZONE_LABEL : INSIDE_ZONE_LABEL;
}

export function partitionTables(tables: TableInfo[]): {
  inside: TableInfo[];
  outside: TableInfo[];
} {
  const inside: TableInfo[] = [];
  const outside: TableInfo[] = [];
  for (const t of tables) {
    if (getTableArea(t) === 'outside') {
      outside.push(t);
    } else {
      inside.push(t);
    }
  }
  return { inside, outside };
}
