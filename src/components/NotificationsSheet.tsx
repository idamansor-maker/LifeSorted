import { Bill, KidsActivity, MaintenanceItem, TabId } from '../types';

interface NotificationsSheetProps {
  open: boolean;
  onClose: () => void;
  bills: Bill[];
  maintenance: MaintenanceItem[];
  kidsActivities: KidsActivity[];
  onNavigate: (tab: TabId) => void;
}

export function NotificationsSheet({
  open,
  onClose,
  bills,
  maintenance,
  kidsActivities,
  onNavigate,
}: NotificationsSheetProps) {
  if (!open) return null;

  const unpaidBills = bills.filter((b) => !b.paid);
  const dueMaintenance = maintenance.filter((m) => !m.done && m.dueSoon);
  const tuesdayKids = kidsActivities.filter((k) => k.day === 'Tue');

  return (
    <div
      className="fixed inset-0 z-40 bg-[#0F172A]/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notifications-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-t-3xl sm:rounded-2xl p-5 shadow-xl flex flex-col gap-4 max-h-[82vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="notifications-title"
              className="font-headline text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
            >
              Household Reminders
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
              Live alerts across bills, maintenance &amp; kids
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {unpaidBills.map((bill) => (
            <button
              key={bill.id}
              type="button"
              onClick={() => {
                onNavigate('bills');
                onClose();
              }}
              className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] hover:border-[#059669] flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#FEF3C7] text-[#78350F] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    receipt_long
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {bill.name}
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                    Due {bill.due}
                    {bill.autoDebit ? ' · Auto-debit on' : ''}
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums shrink-0">
                RM {bill.amount.toFixed(2)}
              </span>
            </button>
          ))}

          {dueMaintenance.map((srv) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => {
                onNavigate('maintenance');
                onClose();
              }}
              className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] hover:border-[#059669] flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    home_repair_service
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {srv.title}
                  </p>
                  <p className="text-xs text-[#78350F] dark:text-[#FCD34D] font-medium">
                    Due Soon · {srv.due}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-base text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          ))}

          {tuesdayKids.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => {
                onNavigate('kids');
                onClose();
              }}
              className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] hover:border-[#059669] flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    {act.icon}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {act.title}
                  </p>
                  <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                    {act.child} · {act.day} {act.time}
                  </p>
                </div>
              </div>
              <span className="material-symbols-outlined text-base text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          ))}

          {unpaidBills.length === 0 && dueMaintenance.length === 0 && tuesdayKids.length === 0 && (
            <div className="py-8 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
              All urgent household reminders are settled.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
