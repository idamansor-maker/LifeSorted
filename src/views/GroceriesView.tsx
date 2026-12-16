import { FormEvent, useState } from 'react';
import { GroceryAisle, GroceryItem } from '../types';

interface GroceriesViewProps {
  weeklyBudget: number;
  groceries: GroceryItem[];
  onSaveBudget: (nextBudget: number) => Promise<void> | void;
  onAddGrocery: (
    name: string,
    price: number,
    aisle: GroceryAisle,
  ) => Promise<void> | void;
  onUpdateGrocery: (
    groceryId: string,
    patch: { name: string; price: number; aisle: GroceryAisle },
  ) => Promise<void> | void;
  onToggleGroceryChecked: (groceryId: string) => Promise<void> | void;
  onDeleteGrocery: (groceryId: string) => Promise<void> | void;
}

const AISLES: GroceryAisle[] = [
  'Fresh & Meat',
  'Produce',
  'Dairy & Chilled',
  'Pantry',
  'Household',
];

export function GroceriesView({
  weeklyBudget,
  groceries,
  onSaveBudget,
  onAddGrocery,
  onUpdateGrocery,
  onToggleGroceryChecked,
  onDeleteGrocery,
}: GroceriesViewProps) {
  const [formOpenMobile, setFormOpenMobile] = useState(false);
  const [groupByAisle, setGroupByAisle] = useState(false);
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(weeklyBudget));
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [aisle, setAisle] = useState<GroceryAisle>('Pantry');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editAisle, setEditAisle] = useState<GroceryAisle>('Pantry');

  const spent = groceries
    .filter((g) => g.checked)
    .reduce((acc, g) => acc + g.price, 0);
  const remaining = weeklyBudget - spent;
  const rawPct = weeklyBudget > 0 ? Math.round((spent / weeklyBudget) * 100) : 0;
  const clampedPct = Math.min(100, Math.max(0, rawPct));
  const isOverBudget = spent > weeklyBudget;
  const isNearBudget = !isOverBudget && rawPct >= 85;

  const sortedGroceries = [...groceries].sort(
    (a, b) => Number(a.checked) - Number(b.checked),
  );

  function handleSaveBudget(e: FormEvent) {
    e.preventDefault();
    const val = parseFloat(budgetDraft);
    if (!Number.isNaN(val) && val >= 10) {
      void onSaveBudget(val);
      setEditingBudget(false);
    }
  }

  function handleAddGrocery(e: FormEvent) {
    e.preventDefault();
    const parsedPrice = parseFloat(price);
    if (!name.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) return;
    void onAddGrocery(name.trim(), parsedPrice, aisle);
    setName('');
    setPrice('');
    setFormOpenMobile(false);
  }

  function startEdit(item: GroceryItem) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditPrice(String(item.price));
    setEditAisle(item.aisle || 'Pantry');
  }

  function saveEdit(e: FormEvent, groceryId: string) {
    e.preventDefault();
    const parsedPrice = parseFloat(editPrice);
    if (!editName.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) return;
    void onUpdateGrocery(groceryId, {
      name: editName.trim(),
      price: parsedPrice,
      aisle: editAisle,
    });
    setEditingId(null);
  }

  function renderItemRow(item: GroceryItem) {
    if (editingId === item.id) {
      return (
        <form
          key={item.id}
          onSubmit={(e) => saveEdit(e, item.id)}
          className="bg-white dark:bg-[#1E293B] border border-[#059669] rounded-2xl p-3.5 shadow-sm flex flex-col gap-2.5"
        >
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="col-span-2 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
            />
            <input
              type="number"
              step="0.01"
              min="0.10"
              required
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <select
              value={editAisle}
              onChange={(e) => setEditAisle(e.target.value as GroceryAisle)}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs text-[#0F172A] dark:text-[#F8FAFC]"
            >
              {AISLES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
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
      );
    }

    return (
      <div
        key={item.id}
        className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl px-4 py-3 shadow-sm flex items-center justify-between gap-2 hover:border-[#059669] transition-colors"
      >
        <button
          type="button"
          onClick={() => void onToggleGroceryChecked(item.id)}
          className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 py-0.5"
        >
          <div className="flex items-center gap-3 min-w-0">
            {item.checked ? (
              <span className="w-6 h-6 rounded-full bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  check
                </span>
              </span>
            ) : (
              <span className="w-6 h-6 rounded-full border-2 border-[#E2E8F0] dark:border-[#475569] shrink-0" />
            )}
            <div className="min-w-0">
              <p
                className={`text-[15px] text-[#0F172A] dark:text-[#F8FAFC] truncate ${
                  item.checked ? 'line-through opacity-60' : ''
                }`}
              >
                {item.name}
              </p>
              {!groupByAisle && (
                <p className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
                  {item.aisle || 'Pantry'}
                </p>
              )}
            </div>
          </div>
          <span
            className={`font-headline text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums shrink-0 ${
              item.checked ? 'opacity-60' : ''
            }`}
          >
            RM {item.price.toFixed(2)}
          </span>
        </button>
        <button
          type="button"
          onClick={() => startEdit(item)}
          aria-label={`Edit ${item.name}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            edit
          </span>
        </button>
        <button
          type="button"
          onClick={() => void onDeleteGrocery(item.id)}
          aria-label={`Remove ${item.name}`}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/40 transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            delete_outline
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Remaining Budget Card */}
      <article className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                {isOverBudget ? 'Over Weekly Budget' : 'Remaining Budget'}
              </p>
              {isOverBudget && (
                <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#7F1D1D] dark:text-[#FEE2E2] text-[11px] font-semibold tabular-nums">
                  Over by RM {Math.abs(remaining).toFixed(2)}
                </span>
              )}
              {isNearBudget && (
                <span className="px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#78350F] text-[11px] font-semibold tabular-nums">
                  Near Budget ({rawPct}%)
                </span>
              )}
            </div>
            <p
              className={`font-headline text-3xl font-bold tabular-nums mt-1 ${
                isOverBudget
                  ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                  : isNearBudget
                    ? 'text-[#D97706] dark:text-[#FCD34D]'
                    : 'text-[#006948] dark:text-[#68DBA9]'
              }`}
            >
              RM {Math.max(0, remaining).toFixed(2)}
            </p>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] tabular-nums mt-1">
              Spent RM {spent.toFixed(2)} of RM {weeklyBudget.toFixed(2)} weekly budget
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBudgetDraft(String(weeklyBudget));
              setEditingBudget((prev) => !prev);
            }}
            className="shrink-0 px-3 py-2 rounded-xl bg-[#F1F5F9] dark:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] border border-[#E2E8F0] dark:border-[#475569] text-xs font-semibold hover:bg-[#E2E8F0] dark:hover:bg-[#475569] transition-colors min-h-[38px]"
          >
            Edit Budget
          </button>
        </div>

        <div className="w-full h-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#334155] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-150 ${
              isOverBudget
                ? 'bg-[#DC2626]'
                : isNearBudget
                  ? 'bg-[#D97706]'
                  : 'bg-[#059669] dark:bg-[#68DBA9]'
            }`}
            style={{ width: `${clampedPct}%` }}
          />
        </div>

        {editingBudget && (
          <form
            onSubmit={handleSaveBudget}
            className="flex items-center gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#334155]"
          >
            <input
              type="number"
              step="1"
              min="10"
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              aria-label="Weekly grocery budget in RM"
              className="flex-1 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-xs font-semibold hover:opacity-90 min-h-[38px]"
            >
              Save
            </button>
          </form>
        )}
      </article>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Collapsible Add-Grocery Form */}
        <section aria-label="Add Grocery Item" className="lg:col-span-5">
          <div className="lg:hidden mb-2.5">
            <button
              type="button"
              onClick={() => setFormOpenMobile((prev) => !prev)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#006948] dark:text-[#68DBA9] text-sm font-semibold hover:border-[#059669] min-h-[44px]"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {formOpenMobile ? 'expand_less' : 'add'}
              </span>
              <span>{formOpenMobile ? 'Hide Grocery Form' : 'Add Grocery Item'}</span>
            </button>
          </div>

          <form
            onSubmit={handleAddGrocery}
            className={`${
              formOpenMobile ? 'flex' : 'hidden lg:flex'
            } bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex-col gap-3.5`}
          >
            <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Add Grocery Item
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Item Name
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Milo 1kg Pack"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
              <label className="col-span-1 flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Price (RM)
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.10"
                  required
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="18.90"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Store Aisle
              </span>
              <select
                value={aisle}
                onChange={(e) => setAisle(e.target.value as GroceryAisle)}
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
              >
                {AISLES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-sm font-semibold hover:opacity-90 transition-opacity min-h-[42px]"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                add_shopping_cart
              </span>
              <span>Add Item</span>
            </button>
          </form>
        </section>

        {/* Tap-to-Check Grocery List */}
        <section aria-label="Grocery Checklist" className="lg:col-span-7 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Shopping List
            </h2>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155]">
              <button
                type="button"
                onClick={() => setGroupByAisle(false)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  !groupByAisle
                    ? 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825]'
                    : 'text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                All Items
              </button>
              <button
                type="button"
                onClick={() => setGroupByAisle(true)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  groupByAisle
                    ? 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825]'
                    : 'text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                By Aisle
              </button>
            </div>
          </div>

          {sortedGroceries.length === 0 ? (
            <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
              Your shopping list is empty.
            </div>
          ) : groupByAisle ? (
            <div className="flex flex-col gap-4">
              {AISLES.map((aisleGroup) => {
                const groupItems = sortedGroceries.filter(
                  (item) => (item.aisle || 'Pantry') === aisleGroup,
                );
                if (groupItems.length === 0) return null;
                return (
                  <div key={aisleGroup} className="flex flex-col gap-2">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#CBD5E1]">
                        {aisleGroup}
                      </h3>
                      <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                        {groupItems.length}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {groupItems.map((item) => renderItemRow(item))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {sortedGroceries.map((item) => renderItemRow(item))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
