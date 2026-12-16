import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('LifeSorted ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FEE2E2] text-[#7F1D1D] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl" aria-hidden="true">
                  error
                </span>
              </div>
              <div>
                <h1 className="font-headline text-lg font-semibold text-[#0F172A]">
                  Something went wrong
                </h1>
                <p className="text-xs text-[#475569]">
                  LifeSorted encountered an unexpected issue.
                </p>
              </div>
            </div>
            <p className="text-sm text-[#475569] bg-[#F1F5F9] rounded-xl p-3 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 px-4 rounded-xl bg-[#006948] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Reload LifeSorted
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
