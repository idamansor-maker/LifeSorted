import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import { HouseholdData, ThemeMode } from '../types';

interface HouseholdSettingsModalProps {
  open: boolean;
  onClose: () => void;
  data: HouseholdData;
  onRenameHousehold: (name: string) => void;
  onImportJson: (rawJson: string) => boolean;
  onResetStarter: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function HouseholdSettingsModal({
  open,
  onClose,
  data,
  onRenameHousehold,
  onImportJson,
  onResetStarter,
  theme,
  onToggleTheme,
}: HouseholdSettingsModalProps) {
  const [nameDraft, setNameDraft] = useState(data.householdName);
  const [editingName, setEditingName] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  function handleRename(e: FormEvent) {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    onRenameHousehold(nameDraft.trim());
    setEditingName(false);
    setStatusMessage('Household name updated.');
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifesorted-${data.householdName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Backup exported to your device.');
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const ok = onImportJson(text);
      setStatusMessage(
        ok
          ? 'Household backup restored.'
          : 'Could not read backup file. Please choose a valid LifeSorted JSON export.',
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div
      className="fixed inset-0 z-40 bg-[#0F172A]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-t-3xl sm:rounded-2xl p-5 shadow-xl flex flex-col gap-4 max-h-[88vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="settings-modal-title"
              className="font-headline text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Household &amp; Backup
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
              Customize your workspace, appearance, and local backups
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close household settings"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-xl bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] text-xs font-medium">
            {statusMessage}
          </div>
        )}

        {/* Household Name Card */}
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1]">
                Household Workspace
              </p>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {data.householdName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setNameDraft(data.householdName);
                setEditingName((prev) => !prev);
              }}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#059669]"
            >
              Rename
            </button>
          </div>
          {editingName && (
            <form onSubmit={handleRename} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                required
                maxLength={100}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#1E293B] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#059669] focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-xs font-semibold"
              >
                Save
              </button>
            </form>
          )}
        </div>

        {/* Appearance Toggle */}
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
              aria-hidden="true"
            >
              {theme === 'dark' ? 'dark_mode' : 'light_mode'}
            </span>
            <div>
              <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Appearance
              </p>
              <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                {theme === 'dark' ? 'Dark slate mode active' : 'Crisp light mode active'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#059669]"
          >
            {theme === 'dark' ? 'Switch Light' : 'Switch Dark'}
          </button>
        </div>

        {/* Backup & Restore */}
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] flex flex-col gap-3">
          <div>
            <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Local Device Storage &amp; Backups
            </p>
            <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1] mt-0.5">
              All household records are saved automatically on this browser. Export a JSON file to transfer or back up your list.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-xs font-semibold hover:opacity-90"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                download
              </span>
              <span>Export Backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold hover:border-[#059669]"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                upload
              </span>
              <span>Import Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {/* Reset Starter Data */}
        <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#334155] flex items-center justify-between gap-3">
          <span className="text-xs text-[#475569] dark:text-[#CBD5E1]">
            Restore default sample data
          </span>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetStarter();
                  setConfirmReset(false);
                  setStatusMessage('Restored default starter household data.');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#BA1A1A] text-white text-xs font-semibold"
              >
                Confirm Reset
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3 py-1.5 rounded-xl bg-[#FEE2E2]/70 dark:bg-[#7F1D1D]/40 text-[#7F1D1D] dark:text-[#FCA5A5] text-xs font-semibold hover:opacity-90"
            >
              Reset Starter Data
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
