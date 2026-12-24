import { ArrowLeft, LayoutDashboard, Lock } from 'lucide-react';
import { WaiterOrderPad } from '../components/WaiterOrderPad.tsx';
import { useRestaurant } from '../context/RestaurantContext.tsx';

interface WaiterPageProps {
  initialTableId?: string | null;
  onNavigate: (path: string) => void;
  onLock?: () => void;
}

export function WaiterPage({ initialTableId, onNavigate, onLock }: WaiterPageProps) {
  const { connected } = useRestaurant();

  return (
    <div className="min-h-[100dvh] bg-[var(--background)] text-[var(--foreground)]">
      <header className="border-b border-[var(--border)] bg-[var(--card)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--primary)]/60 bg-[var(--secondary)] font-display text-sm font-bold text-[var(--primary)]">
              SS
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-semibold leading-none sm:text-2xl">
                Swad Sangwari · Waiter Station
              </h1>
              <p className="mt-1 flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    connected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span>
                  {connected ? 'Live kitchen & admin sync active' : 'Reconnecting…'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/staff/admin')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--primary)]/40 bg-[var(--background)] px-3 py-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--primary-foreground)] transition-colors sm:px-3.5"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Staff Admin Panel</span>
            </button>
            {onLock && (
              <button
                type="button"
                onClick={onLock}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--foreground)] sm:px-3.5"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/staff')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] sm:px-3.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Staff Hub</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        <WaiterOrderPad initialTableId={initialTableId} onLock={onLock} />
      </main>
    </div>
  );
}
