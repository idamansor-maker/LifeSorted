import { FormEvent, useState } from 'react';
import { Bill, BillRecurrence } from '../types';

interface MonthlyBillsViewProps {
  bills: Bill[];
  onAddBill: (
    name: string,
    amount: number,
    due: string,
    recurrence: BillRecurrence,
    autoDebit: boolean,
    reference: string,
  ) => Promise<void> | void;
  onUpdateBill: (
    billId: string,
    patch: {
      name: string;
      amount: number;
      due: string;
      recurrence: BillRecurrence;
      autoDebit: boolean;
      reference: string;
    },
  ) => Promise<void> | void;
  onToggleBillPaid: (billId: string) => Promise<void> | void;
  onScheduleNextCycle: (bill: Bill) => Promise<void> | void;
  onDeleteBill: (billId: string) => Promise<void> | void;
}

const RECURRENCE_LABELS: Record<BillRecurrence, string> = {
  once: 'One-time',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
};

export function MonthlyBillsView({
  bills,
  onAddBill,
  onUpdateBill,
  onToggleBillPaid,
  onScheduleNextCycle,
  onDeleteBill,
}: MonthlyBillsViewProps) {
  const [formOpenMobile, setFormOpenMobile] = useState(false);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [due, setDue] = useState('');
  const [recurrence, setRecurrence] = useState<BillRecurrence>('monthly');
  const [autoDebit, setAutoDebit] = useState(false);
  const [reference, setReference] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDue, setEditDue] = useState('');
  const [editRecurrence, setEditRecurrence] = useState<BillRecurrence>('monthly');
  const [editAutoDebit, setEditAutoDebit] = useState(false);
  const [editReference, setEditReference] = useState('');

  const sortedBills = [...bills].sort((a, b) => Number(a.paid) - Number(b.paid));
  const unpaidBills = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaidBills.reduce((acc, b) => acc + b.amount, 0);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!name.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;
    void onAddBill(
      name.trim(),
      parsedAmount,
      due.trim() || '30 Dec',
      recurrence,
      autoDebit,
      reference.trim(),
    );
    setName('');
    setAmount('');
    setDue('');
    setRecurrence('monthly');
    setAutoDebit(false);
    setReference('');
    setFormOpenMobile(false);
  }

  function startEdit(bill: Bill) {
    setEditingId(bill.id);
    setEditName(bill.name);
    setEditAmount(String(bill.amount));
    setEditDue(bill.due);
    setEditRecurrence(bill.recurrence || 'monthly');
    setEditAutoDebit(Boolean(bill.autoDebit));
    setEditReference(bill.reference || '');
  }

  function saveEdit(e: FormEvent, billId: string) {
    e.preventDefault();
    const parsedAmount = parseFloat(editAmount);
    if (!editName.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;
    void onUpdateBill(billId, {
      name: editName.trim(),
      amount: parsedAmount,
      due: editDue.trim() || '30 Dec',
      recurrence: editRecurrence,
      autoDebit: editAutoDebit,
      reference: editReference.trim(),
    });
    setEditingId(null);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Total Unpaid Header Card */}
      <article className="bg-[#006948] dark:bg-[#064E3B] text-white rounded-2xl p-5 shadow-sm flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold opacity-90">Total Unpaid Bills</p>
          <p className="font-headline text-3xl font-bold tabular-nums mt-1">
            RM {unpaidTotal.toFixed(2)}
          </p>
          <p className="text-xs opacity-90 mt-1">
            {unpaidBills.length} unpaid reminder{unpaidBills.length === 1 ? '' : 's'} this month
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#D1FAE5] text-[#064E3B] flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-2xl" aria-hidden="true">
            account_balance_wallet
          </span>
        </div>
      </article>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Collapsible Add-Bill Form */}
        <section aria-label="Add Bill Reminder" className="lg:col-span-5">
          <div className="lg:hidden mb-2.5">
            <button
              type="button"
              onClick={() => setFormOpenMobile((prev) => !prev)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#006948] dark:text-[#68DBA9] text-sm font-semibold hover:border-[#059669] min-h-[44px]"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {formOpenMobile ? 'expand_less' : 'add'}
              </span>
              <span>{formOpenMobile ? 'Hide Bill Form' : 'New Bill Reminder'}</span>
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className={`${
              formOpenMobile ? 'flex' : 'hidden lg:flex'
            } bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex-col gap-3.5`}
          >
            <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              New Bill Reminder
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Bill Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Indah Water"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Amount (RM)
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.10"
                    required
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="24.00"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Due Date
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
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Recurrence
                  </span>
                  <select
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value as BillRecurrence)}
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                  >
                    <option value="once">One-time</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    Account / Ref Note
                  </span>
                  <input
                    type="text"
                    maxLength={160}
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="Acct # or Ref"
                    className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                  />
                </label>
              </div>
              <label className="inline-flex items-center gap-2 pt-0.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoDebit}
                  onChange={(e) => setAutoDebit(e.target.checked)}
                  className="w-4 h-4 accent-[#006948] rounded"
                />
                <span className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1]">
                  Auto-debit enabled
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
              <span>Add Bill Reminder</span>
            </button>
          </form>
        </section>

        {/* Bill Rows */}
        <section aria-label="Bill List" className="lg:col-span-7 flex flex-col gap-2.5">
          <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            This Month&apos;s Bills
          </h2>
          {sortedBills.length === 0 ? (
            <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
              No bills added yet. Add your first monthly bill reminder.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {sortedBills.map((bill) => (
                <article
                  key={bill.id}
                  className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex flex-col gap-3"
                >
                  {editingId === bill.id ? (
                    <form
                      onSubmit={(e) => saveEdit(e, bill.id)}
                      className="flex flex-col gap-2.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Bill name"
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            step="0.01"
                            min="0.10"
                            required
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            aria-label="Bill amount"
                            className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums"
                          />
                          <input
                            type="text"
                            required
                            value={editDue}
                            onChange={(e) => setEditDue(e.target.value)}
                            aria-label="Due date"
                            className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editRecurrence}
                          onChange={(e) =>
                            setEditRecurrence(e.target.value as BillRecurrence)
                          }
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        >
                          <option value="once">One-time</option>
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="yearly">Yearly</option>
                        </select>
                        <input
                          type="text"
                          value={editReference}
                          onChange={(e) => setEditReference(e.target.value)}
                          placeholder="Account / Ref Note"
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs text-[#475569] dark:text-[#CBD5E1]">
                          <input
                            type="checkbox"
                            checked={editAutoDebit}
                            onChange={(e) => setEditAutoDebit(e.target.checked)}
                            className="w-4 h-4 accent-[#006948]"
                          />
                          <span>Auto-debit</span>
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
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3
                          className={`font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate ${
                            bill.paid ? 'line-through opacity-60' : ''
                          }`}
                        >
                          {bill.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1">
                          <span className="font-headline text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                            RM {bill.amount.toFixed(2)}
                          </span>
                          {bill.paid ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] text-[11px] font-semibold">
                              Paid
                            </span>
                          ) : (
                            <span className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                              Due {bill.due}
                            </span>
                          )}
                          <span className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                            · {RECURRENCE_LABELS[bill.recurrence || 'monthly']}
                            {bill.autoDebit ? ' · Auto-debit' : ''}
                          </span>
                        </div>
                        {bill.reference && (
                          <p className="text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] mt-1 truncate">
                            Ref: {bill.reference}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {bill.paid && bill.recurrence !== 'once' && (
                          <button
                            type="button"
                            onClick={() => void onScheduleNextCycle(bill)}
                            title="Schedule next recurring cycle"
                            className="px-2.5 py-2 rounded-xl bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] text-xs font-semibold hover:opacity-90 whitespace-nowrap min-h-[38px]"
                          >
                            + Next Cycle
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void onToggleBillPaid(bill.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap ${
                            bill.paid
                              ? 'bg-[#F1F5F9] dark:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] border border-[#E2E8F0] dark:border-[#475569] hover:bg-[#E2E8F0]'
                              : 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] hover:opacity-90'
                          }`}
                        >
                          {bill.paid ? 'Undo Paid' : 'Mark Paid'}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(bill)}
                          aria-label={`Edit ${bill.name}`}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            edit
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteBill(bill.id)}
                          aria-label={`Remove ${bill.name}`}
                          className="w-8 h-8 rounded-xl flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/40 transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            delete_outline
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
