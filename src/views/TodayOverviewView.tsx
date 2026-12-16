import { useState } from 'react';
import { HouseholdData, TabId } from '../types';

interface TodayOverviewViewProps {
  data: HouseholdData;
  onNavigate: (tab: TabId) => void;
  onToggleBillPaid: (billId: string) => Promise<void> | void;
  onToggleTaskDone: (taskId: string) => Promise<void> | void;
  onToggleMaintenanceDone: (serviceId: string) => Promise<void> | void;
}

export function TodayOverviewView({
  data,
  onNavigate,
  onToggleBillPaid,
  onToggleTaskDone,
  onToggleMaintenanceDone,
}: TodayOverviewViewProps) {
  const [spotlightBillId, setSpotlightBillId] = useState<string | null>(null);

  const unpaidBills = data.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaidBills.reduce((acc, b) => acc + b.amount, 0);

  const grocerySpent = data.groceries
    .filter((g) => g.checked)
    .reduce((acc, g) => acc + g.price, 0);
  const groceryRemaining = data.weeklyBudget - grocerySpent;
  const isGroceryOver = groceryRemaining < 0;

  const todayKidsActivities = data.kidsActivities.filter((k) => k.day === 'Tue');
  const kidsSummaryCount = todayKidsActivities.length;

  const doneTasks = data.tasks.filter((t) => t.done).length;
  const totalTasks = data.tasks.length;
  const taskPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const priorityTasks = data.tasks.filter((t) => !t.done).slice(0, 4);
  const dueMaintenance = data.maintenance.filter((m) => !m.done).slice(0, 3);

  const urgentBill =
    (spotlightBillId && data.bills.find((b) => b.id === spotlightBillId)) ||
    unpaidBills[0] ||
    data.bills[0] ||
    null;

  const handleToggleUrgent = () => {
    if (!urgentBill) return;
    setSpotlightBillId(urgentBill.id);
    void onToggleBillPaid(urgentBill.id);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Summary Cards: 2x2 on mobile, 4-col on desktop */}
      <section aria-label="Today Summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch">
          <button
            type="button"
            onClick={() => onNavigate('bills')}
            className="text-left h-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm hover:border-[#059669] transition-colors flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
          >
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                Unpaid Bills
              </span>
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                receipt_long
              </span>
            </div>
            <div>
              <p className="font-headline text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                RM {unpaidTotal.toFixed(2)}
              </p>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                {unpaidBills.length} bill{unpaidBills.length === 1 ? '' : 's'} pending
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('groceries')}
            className="text-left h-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm hover:border-[#059669] transition-colors flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
          >
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                {isGroceryOver ? 'Grocery Over' : 'Grocery Left'}
              </span>
              <span
                className={`material-symbols-outlined text-lg ${
                  isGroceryOver
                    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                    : 'text-[#059669] dark:text-[#68DBA9]'
                }`}
                aria-hidden="true"
              >
                shopping_basket
              </span>
            </div>
            <div>
              <p
                className={`font-headline text-xl font-semibold tabular-nums ${
                  isGroceryOver
                    ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                    : 'text-[#006948] dark:text-[#68DBA9]'
                }`}
              >
                RM {Math.abs(groceryRemaining).toFixed(2)}
              </p>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 tabular-nums">
                Of RM {data.weeklyBudget.toFixed(2)}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('kids')}
            className="text-left h-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm hover:border-[#059669] transition-colors flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
          >
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                Kids Today
              </span>
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                child_care
              </span>
            </div>
            <div>
              <p className="font-headline text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                {kidsSummaryCount} Activit{kidsSummaryCount === 1 ? 'y' : 'ies'}
              </p>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                Tue schedule
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="text-left h-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm hover:border-[#059669] transition-colors flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
          >
            <div className="flex items-center justify-between gap-1 w-full">
              <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                Daily Tasks
              </span>
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                check_circle
              </span>
            </div>
            <div>
              <p className="font-headline text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                {doneTasks}/{totalTasks} Done
              </p>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 tabular-nums">
                {taskPct}% completed
              </p>
            </div>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Urgent Household Alerts Card */}
        <section aria-label="Urgent Household Alerts" className="lg:col-span-7">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Urgent Household Alerts
            </h2>
            {urgentBill && (
              <span
                role="status"
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  urgentBill.paid
                    ? 'bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5]'
                    : 'bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#7F1D1D] dark:text-[#FEE2E2]'
                }`}
              >
                {urgentBill.paid ? 'Paid' : `Due ${urgentBill.due}`}
              </span>
            )}
          </div>

          {urgentBill ? (
            <article className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex flex-col gap-3">
              <header className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#78350F] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      bolt
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h3
                      className={`font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC] ${
                        urgentBill.paid ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {urgentBill.name}
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                      Due {urgentBill.due} · {urgentBill.autoDebit ? 'Auto-debit on' : 'Auto-debit off'}
                      {urgentBill.reference ? ` · ${urgentBill.reference}` : ''}
                    </p>
                  </div>
                </div>
                <span className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums shrink-0">
                  RM {urgentBill.amount.toFixed(2)}
                </span>
              </header>

              <footer className="flex items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#334155]">
                <span className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                  {urgentBill.paid
                    ? 'Marked paid just now'
                    : urgentBill.urgentNote || 'Pay before due date to avoid late fee'}
                </span>
                <button
                  type="button"
                  onClick={handleToggleUrgent}
                  className={`shrink-0 inline-flex items-center justify-center px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[38px] ${
                    urgentBill.paid
                      ? 'bg-[#F1F5F9] dark:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] border border-[#E2E8F0] dark:border-[#475569] hover:bg-[#E2E8F0]'
                      : 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] hover:opacity-90'
                  }`}
                >
                  {urgentBill.paid ? 'Undo Paid' : 'Mark Paid'}
                </button>
              </footer>
            </article>
          ) : (
            <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
              No household bills added yet.
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section aria-label="Quick Actions" className="lg:col-span-5">
          <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-2.5">
            Quick Actions
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('bills')}
              className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#059669] transition-colors text-center min-h-[84px]"
            >
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                payments
              </span>
              <span className="text-xs font-semibold whitespace-nowrap">
                Pay Bill
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('groceries')}
              className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#059669] transition-colors text-center min-h-[84px]"
            >
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                add_shopping_cart
              </span>
              <span className="text-xs font-semibold whitespace-nowrap">
                Add Grocery
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('travel')}
              className="flex flex-col items-center justify-center gap-1.5 p-3.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#059669] transition-colors text-center min-h-[84px]"
            >
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                luggage
              </span>
              <span className="text-xs font-semibold whitespace-nowrap">
                Trip Plan
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Cross-Section Today Agenda */}
      <section aria-label="Today Agenda Across Household" className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Top Priority Tasks */}
        <article className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Priority Tasks
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-semibold text-[#006948] dark:text-[#68DBA9] hover:underline"
            >
              View all
            </button>
          </div>
          {priorityTasks.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] py-2">
              All daily tasks completed.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#E2E8F0] dark:divide-[#334155]">
              {priorityTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => void onToggleTaskDone(task.id)}
                  className="w-full text-left py-2.5 flex items-center justify-between gap-2.5 min-h-[42px] hover:opacity-80"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-full border-2 border-[#CBD5E1] dark:border-[#475569] shrink-0" />
                    <span className="text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {task.title}
                    </span>
                  </span>
                  <span className="text-[11px] font-medium text-[#475569] dark:text-[#CBD5E1] shrink-0">
                    {task.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </article>

        {/* Kids Today (Tue) */}
        <article className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Kids Today (Tue)
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('kids')}
              className="text-xs font-semibold text-[#006948] dark:text-[#68DBA9] hover:underline"
            >
              Schedule
            </button>
          </div>
          {todayKidsActivities.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] py-2">
              No activities scheduled today.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#E2E8F0] dark:divide-[#334155]">
              {todayKidsActivities.map((act) => (
                <div key={act.id} className="py-2.5 flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {act.icon || 'event'}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                      {act.child} · {act.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>

        {/* Upcoming Home Maintenance */}
        <article className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Home Upkeep
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('maintenance')}
              className="text-xs font-semibold text-[#006948] dark:text-[#68DBA9] hover:underline"
            >
              All services
            </button>
          </div>
          {dueMaintenance.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] py-2">
              All scheduled home maintenance is complete.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#E2E8F0] dark:divide-[#334155]">
              {dueMaintenance.map((srv) => (
                <div key={srv.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {srv.title}
                    </p>
                    <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                      {srv.dueSoon ? `Due Soon · ${srv.due}` : `Due ${srv.due}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onToggleMaintenanceDone(srv.id)}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-[#F1F5F9] dark:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] text-[11px] font-semibold hover:border-[#059669] border border-[#E2E8F0] dark:border-[#475569]"
                  >
                    Done
                  </button>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
