import { UndoSnapshot } from '../types';

interface UndoToastProps {
  undoAction: UndoSnapshot | null;
  onUndo: () => Promise<void> | void;
  onDismiss: () => void;
}

export function UndoToast({ undoAction, onUndo, onDismiss }: UndoToastProps) {
  if (!undoAction) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-40"
    >
      <div className="bg-[#0F172A] dark:bg-[#1E293B] text-white border border-[#334155] rounded-2xl px-4 py-3 shadow-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="material-symbols-outlined text-base text-[#68DBA9] shrink-0"
            aria-hidden="true"
          >
            delete_sweep
          </span>
          <span className="text-xs sm:text-sm font-medium truncate">
            {undoAction.label}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void onUndo()}
            className="px-3 py-1.5 rounded-lg bg-[#68DBA9] text-[#003825] text-xs font-bold hover:opacity-90 transition-opacity whitespace-nowrap min-h-[34px]"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#CBD5E1] hover:text-white hover:bg-white/10"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
