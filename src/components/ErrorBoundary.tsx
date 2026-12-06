import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Jejak ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      let displayDetail = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && parsed.error) {
          displayDetail = `${parsed.error} (${parsed.operationType} on ${parsed.path || 'unknown'})`;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div className="min-h-screen bg-light-background text-light-on-surface flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-error/30 p-gutter-lg shadow-lg flex flex-col gap-4">
            <div className="flex items-center gap-2 text-light-error">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                error
              </span>
              <h1 className="font-title text-title-md">Unable to Sync Jejak Ledger</h1>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">{displayDetail}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="self-end px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
