import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI ErrorBoundary caught an error:', error, info);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--background)] px-6 text-center text-[var(--foreground)]">
          <div className="max-w-sm space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-7 shadow-2xl">
            <h1 className="font-display text-3xl font-semibold text-[var(--primary)]">
              {this.props.title || 'Swad Sangwari'}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
              Something interrupted this view. Please refresh to get back to the
              live menu and orders.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-gold w-full"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
