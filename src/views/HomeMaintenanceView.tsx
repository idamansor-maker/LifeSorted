import { FormEvent, useState } from 'react';
import { MaintenanceItem, MaintenanceRecurrence } from '../types';

interface HomeMaintenanceViewProps {
  services: MaintenanceItem[];
  onAddMaintenance: (
    title: string,
    due: string,
    recurrence: MaintenanceRecurrence,
    note: string,
    reference: string,
    dueSoon: boolean,
  ) => Promise<void> | void;
  onUpdateMaintenance: (
    serviceId: string,
    patch: {
      title: string;
      due: string;
      dueSoon: boolean;
      recurrence: MaintenanceRecurrence;
      note: string;
      reference: string;
    },
  ) => Promise<void> | void;
  onToggleMaintenanceDone: (serviceId: string) => Promise<void> | void;
  onScheduleNextCycle: (item: MaintenanceItem) => Promise<void> | void;
  onDeleteMaintenance: (serviceId: string) => Promise<void> | void;
}

const RECURRENCE_LABELS: Record<MaintenanceRecurrence, string> = {
  once: 'One-time',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  biannual: 'Every 6 months',
  yearly: 'Yearly',
};

export function HomeMaintenanceView({
  services,
  onAddMaintenance,
  onUpdateMaintenance,
  onToggleMaintenanceDone,
  onScheduleNextCycle,
  onDeleteMaintenance,
}: HomeMaintenanceViewProps) {
  const [formOpenMobile, setFormOpenMobile] = useState(false);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [recurrence, setRecurrence] = useState<MaintenanceRecurrence>('biannual');
  const [note, setNote] = useState('');
  const [reference, setReference] = useState('');
  const [dueSoon, setDueSoon] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDue, setEditDue] = useState('');
  const [editRecurrence, setEditRecurrence] = useState<MaintenanceRecurrence>('once');
  const [editNote, setEditNote] = useState('');
  const [editReference, setEditReference] = useState('');
  const [editDueSoon, setEditDueSoon] = useState(false);

  const sortedServices = [...services].sort((a, b) => {
    if (a.done !== b.done) return Number(a.done) - Number(b.done);
    return Number(b.dueSoon) - Number(a.dueSoon);
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    void onAddMaintenance(
      title.trim(),
      due.trim() || '30 Dec',
      recurrence,
      note.trim() || 'Scheduled servicing',
      reference.trim(),
      dueSoon,
    );
    setTitle('');
    setDue('');
    setRecurrence('biannual');
    setNote('');
    setReference('');
    setDueSoon(false);
    setFormOpenMobile(false);
  }

  function startEdit(srv: MaintenanceItem) {
    setEditingId(srv.id);
    setEditTitle(srv.title);
    setEditDue(srv.due);
    setEditRecurrence(srv.recurrence || 'once');
    setEditNote(srv.note || '');
    setEditReference(srv.reference || '');
    setEditDueSoon(Boolean(srv.dueSoon));
  }

  function saveEdit(e: FormEvent, serviceId: string) {
    e.preventDefault();
    if (!editTitle.trim()) return;
    void onUpdateMaintenance(serviceId, {
      title: editTitle.trim(),
      due: editDue.trim() || '30 Dec',
      dueSoon: editDueSoon,
      recurrence: editRecurrence,
      note: editNote.trim(),
      reference: editReference.trim(),
    });
    setEditingId(null);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Collapsible Add-Maintenance Form */}
      <section aria-label="Add Maintenance" className="lg:col-span-5">
        <div className="lg:hidden mb-2.5">
          <button
            type="button"
            onClick={() => setFormOpenMobile((prev) => !prev)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#006948] dark:text-[#68DBA9] text-sm font-semibold hover:border-[#059669] min-h-[44px]"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              {formOpenMobile ? 'expand_less' : 'add'}
            </span>
            <span>{formOpenMobile ? 'Hide Service Form' : 'Log Home Maintenance'}</span>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`${
            formOpenMobile ? 'flex' : 'hidden lg:flex'
          } bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex-col gap-3.5`}
        >
          <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Log Home Maintenance
          </h2>
          <div className="grid grid-cols-1 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Service or Repair
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Kitchen Sink Trap Cleaning"
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Target Date
                </span>
                <input
                  type="text"
                  required
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                  placeholder="28 Dec"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Recurrence
                </span>
                <select
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as MaintenanceRecurrence)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                >
                  <option value="once">One-time</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="biannual">Every 6 months</option>
                  <option value="yearly">Yearly</option>
                </select>
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Service Note
              </span>
              <input
                type="text"
                maxLength={160}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Chemical wash · Check drain hose"
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Contractor / Reference
              </span>
              <input
                type="text"
                maxLength={160}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="e.g. CoolCare PJ · 012-345 6789"
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
              />
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={dueSoon}
                onChange={(e) => setDueSoon(e.target.checked)}
                className="w-4 h-4 accent-[#006948] rounded"
              />
              <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
                Mark as Due Soon alert
              </span>
            </label>
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-sm font-semibold hover:opacity-90 transition-opacity min-h-[42px]"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              add
            </span>
            <span>Add Maintenance</span>
          </button>
        </form>
      </section>

      {/* Service Cards */}
      <section aria-label="Service Schedule" className="lg:col-span-7 flex flex-col gap-2.5">
        <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          Upcoming &amp; Due Services
        </h2>
        {sortedServices.length === 0 ? (
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
            No maintenance tasks logged yet.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {sortedServices.map((srv) => (
              <article
                key={srv.id}
                className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex flex-col gap-3"
              >
                {editingId === srv.id ? (
                  <form onSubmit={(e) => saveEdit(e, srv.id)} className="flex flex-col gap-2.5">
                    <input
                      type="text"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={editDue}
                        onChange={(e) => setEditDue(e.target.value)}
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                      />
                      <select
                        value={editRecurrence}
                        onChange={(e) =>
                          setEditRecurrence(e.target.value as MaintenanceRecurrence)
                        }
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                      >
                        <option value="once">One-time</option>
                        <option value="monthly">Monthly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="biannual">Every 6 months</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      placeholder="Service note"
                      className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                    />
                    <input
                      type="text"
                      value={editReference}
                      onChange={(e) => setEditReference(e.target.value)}
                      placeholder="Contractor / Reference"
                      className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs text-[#475569] dark:text-[#CBD5E1]">
                        <input
                          type="checkbox"
                          checked={editDueSoon}
                          onChange={(e) => setEditDueSoon(e.target.checked)}
                          className="w-4 h-4 accent-[#006948]"
                        />
                        <span>Due Soon alert</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-xs font-semibold"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <>
                    <header className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            home_repair_service
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3
                            className={`font-headline text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] ${
                              srv.done ? 'line-through opacity-60' : ''
                            }`}
                          >
                            {srv.title}
                          </h3>
                          {srv.note && (
                            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                              {srv.note}
                            </p>
                          )}
                          {srv.reference && (
                            <p className="text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] mt-0.5 truncate">
                              Ref: {srv.reference}
                            </p>
                          )}
                        </div>
                      </div>
                      {srv.done ? (
                        <span className="shrink-0 whitespace-nowrap inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] text-[11px] font-semibold">
                          Done
                        </span>
                      ) : srv.dueSoon ? (
                        <span className="shrink-0 whitespace-nowrap inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-[11px] font-semibold">
                          Due Soon
                        </span>
                      ) : (
                        <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                          Due {srv.due}
                        </span>
                      )}
                    </header>

                    <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#334155]">
                      <span className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                        {srv.due} · {RECURRENCE_LABELS[srv.recurrence || 'once']}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {srv.done && srv.recurrence !== 'once' && (
                          <button
                            type="button"
                            onClick={() => void onScheduleNextCycle(srv)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] text-xs font-semibold hover:opacity-90 min-h-[36px] whitespace-nowrap"
                          >
                            + Next Cycle
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onToggleMaintenanceDone(srv.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors min-h-[36px] ${
                            srv.done
                              ? 'bg-[#F1F5F9] dark:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] border border-[#E2E8F0] dark:border-[#475569] hover:bg-[#E2E8F0]'
                              : 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] hover:opacity-90'
                          }`}
                        >
                          {srv.done ? 'Undo' : 'Mark Done'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(srv)}
                          aria-label={`Edit ${srv.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            edit
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteMaintenance(srv.id)}
                          aria-label={`Remove ${srv.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/40 transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            delete_outline
                          </span>
                        </button>
                      </div>
                    </footer>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
