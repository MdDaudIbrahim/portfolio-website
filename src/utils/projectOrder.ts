export interface OrderableProject {
  id: number;
  created_at?: string;
  display_order?: number | null;
}

/**
 * Checks whether rows returned from Supabase include the `display_order` column.
 */
export function hasDisplayOrderColumn(rows: Array<Record<string, unknown>>): boolean {
  return rows.some((row) => Object.prototype.hasOwnProperty.call(row, 'display_order'));
}

/**
 * Sort projects by admin-configured `display_order` (ascending, nulls last),
 * breaking ties or unordered rows by `created_at` descending.
 */
export function sortProjectsByDisplayOrder<T extends OrderableProject>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const aHas = typeof a.display_order === 'number' && Number.isFinite(a.display_order);
    const bHas = typeof b.display_order === 'number' && Number.isFinite(b.display_order);

    if (aHas && bHas) {
      const diff = (a.display_order as number) - (b.display_order as number);
      if (diff !== 0) return diff;
    } else if (aHas) {
      return -1;
    } else if (bHas) {
      return 1;
    }

    const timeDiff =
      new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    if (timeDiff !== 0) return timeDiff;
    return (b.id || 0) - (a.id || 0);
  });
}

export const PROJECT_ORDER_SQL = `ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS display_order integer;
CREATE INDEX IF NOT EXISTS projects_display_order_idx ON public.projects (display_order ASC NULLS LAST, created_at DESC);`;
