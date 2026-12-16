import { FormEvent, useState } from 'react';
import { Trip, TripStop } from '../types';

interface TravelViewProps {
  trips: Trip[];
  onAddTrip: (title: string, budget: number, dates: string) => Promise<void> | void;
  onUpdateTrip: (
    tripId: string,
    patch: { title: string; budget: number; dates: string },
  ) => Promise<void> | void;
  onDeleteTrip: (tripId: string) => Promise<void> | void;
  onAddStop: (tripId: string, name: string, cost: number) => Promise<void> | void;
  onUpdateStop: (
    tripId: string,
    stopId: string,
    patch: { name: string; cost: number },
  ) => Promise<void> | void;
  onToggleStop: (tripId: string, stopId: string) => Promise<void> | void;
  onDeleteStop: (tripId: string, stopId: string) => Promise<void> | void;
}

export function TravelView({
  trips,
  onAddTrip,
  onUpdateTrip,
  onDeleteTrip,
  onAddStop,
  onUpdateStop,
  onToggleStop,
  onDeleteStop,
}: TravelViewProps) {
  const [formOpenMobile, setFormOpenMobile] = useState(false);
  const [title, setTitle] = useState('');
  const [budget, setBudget] = useState('');
  const [dates, setDates] = useState('');
  const [stopDrafts, setStopDrafts] = useState<Record<string, string>>({});
  const [stopCostDrafts, setStopCostDrafts] = useState<Record<string, string>>({});

  const [editingTripId, setEditingTripId] = useState<string | null>(null);
  const [editTripTitle, setEditTripTitle] = useState('');
  const [editTripBudget, setEditTripBudget] = useState('');
  const [editTripDates, setEditTripDates] = useState('');

  const [editingStopId, setEditingStopId] = useState<string | null>(null);
  const [editStopName, setEditStopName] = useState('');
  const [editStopCost, setEditStopCost] = useState('');

  function handleAddTrip(e: FormEvent) {
    e.preventDefault();
    const parsedBudget = parseFloat(budget);
    if (!title.trim() || Number.isNaN(parsedBudget) || parsedBudget <= 0) return;
    void onAddTrip(title.trim(), parsedBudget, dates.trim() || 'Upcoming');
    setTitle('');
    setBudget('');
    setDates('');
    setFormOpenMobile(false);
  }

  function handleAddStop(e: FormEvent, tripId: string) {
    e.preventDefault();
    const draft = (stopDrafts[tripId] || '').trim();
    if (!draft) return;
    const rawCost = parseFloat(stopCostDrafts[tripId] || '0');
    const cost = Number.isNaN(rawCost) || rawCost < 0 ? 0 : rawCost;
    void onAddStop(tripId, draft, cost);
    setStopDrafts((prev) => ({ ...prev, [tripId]: '' }));
    setStopCostDrafts((prev) => ({ ...prev, [tripId]: '' }));
  }

  function startEditTrip(trip: Trip) {
    setEditingTripId(trip.id);
    setEditTripTitle(trip.title);
    setEditTripBudget(String(trip.budget));
    setEditTripDates(trip.dates);
  }

  function saveEditTrip(e: FormEvent, tripId: string) {
    e.preventDefault();
    const parsedBudget = parseFloat(editTripBudget);
    if (!editTripTitle.trim() || Number.isNaN(parsedBudget) || parsedBudget <= 0) return;
    void onUpdateTrip(tripId, {
      title: editTripTitle.trim(),
      budget: parsedBudget,
      dates: editTripDates.trim() || 'Upcoming',
    });
    setEditingTripId(null);
  }

  function startEditStop(stop: TripStop) {
    setEditingStopId(stop.id);
    setEditStopName(stop.name);
    setEditStopCost(String(stop.cost ?? 0));
  }

  function saveEditStop(e: FormEvent, tripId: string, stopId: string) {
    e.preventDefault();
    if (!editStopName.trim()) return;
    const rawCost = parseFloat(editStopCost || '0');
    const cost = Number.isNaN(rawCost) || rawCost < 0 ? 0 : rawCost;
    void onUpdateStop(tripId, stopId, {
      name: editStopName.trim(),
      cost,
    });
    setEditingStopId(null);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Collapsible Add-Trip Form */}
      <section aria-label="Add Trip" className="lg:col-span-5">
        <div className="lg:hidden mb-2.5">
          <button
            type="button"
            onClick={() => setFormOpenMobile((prev) => !prev)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#006948] dark:text-[#68DBA9] text-sm font-semibold hover:border-[#059669] min-h-[44px]"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              {formOpenMobile ? 'expand_less' : 'add'}
            </span>
            <span>{formOpenMobile ? 'Hide Trip Form' : 'Plan a New Trip'}</span>
          </button>
        </div>

        <form
          onSubmit={handleAddTrip}
          className={`${
            formOpenMobile ? 'flex' : 'hidden lg:flex'
          } bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex-col gap-3.5`}
        >
          <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Plan a New Trip
          </h2>
          <div className="grid grid-cols-1 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Trip Title
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cameron Highlands Escape"
                className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Budget (RM)
                </span>
                <input
                  type="number"
                  step="10"
                  min="50"
                  required
                  inputMode="decimal"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="950.00"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Dates
                </span>
                <input
                  type="text"
                  required
                  value={dates}
                  onChange={(e) => setDates(e.target.value)}
                  placeholder="10–12 Jan"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
            </div>
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-sm font-semibold hover:opacity-90 transition-opacity min-h-[42px]"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              luggage
            </span>
            <span>Add Trip</span>
          </button>
        </form>
      </section>

      {/* Trip Cards */}
      <section aria-label="Upcoming Trips" className="lg:col-span-7 flex flex-col gap-3">
        <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          Upcoming Trips
        </h2>
        {trips.length === 0 ? (
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
            No trips planned yet. Add your next family getaway.
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {trips.map((trip) => {
              const allocated = trip.stops.reduce((acc, s) => acc + (s.cost || 0), 0);
              const rawPct =
                trip.budget > 0 ? Math.round((allocated / trip.budget) * 100) : 0;
              const clampedPct = Math.min(100, Math.max(0, rawPct));
              const isOver = allocated > trip.budget;
              const isNear = !isOver && rawPct >= 85;
              const sortedStops = [...trip.stops].sort(
                (a, b) => Number(a.done) - Number(b.done),
              );

              return (
                <article
                  key={trip.id}
                  className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex flex-col gap-3"
                >
                  {editingTripId === trip.id ? (
                    <form
                      onSubmit={(e) => saveEditTrip(e, trip.id)}
                      className="flex flex-col gap-2.5"
                    >
                      <input
                        type="text"
                        required
                        value={editTripTitle}
                        onChange={(e) => setEditTripTitle(e.target.value)}
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          step="10"
                          min="50"
                          required
                          value={editTripBudget}
                          onChange={(e) => setEditTripBudget(e.target.value)}
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums"
                        />
                        <input
                          type="text"
                          required
                          value={editTripDates}
                          onChange={(e) => setEditTripDates(e.target.value)}
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingTripId(null)}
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
                    </form>
                  ) : (
                    <header className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {trip.title}
                        </h3>
                        <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                          {trip.dates}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] text-[11px] font-semibold tabular-nums">
                          Budget RM {trip.budget.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEditTrip(trip)}
                          aria-label={`Edit ${trip.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            edit
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteTrip(trip.id)}
                          aria-label={`Remove ${trip.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/40 transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            delete_outline
                          </span>
                        </button>
                      </div>
                    </header>
                  )}

                  {/* Linked Trip Stop Expense Progress */}
                  <div className="flex flex-col gap-1.5 bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] rounded-xl p-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                        Planned Expenses: RM {allocated.toFixed(2)}
                      </span>
                      {isOver ? (
                        <span className="font-semibold text-[#DC2626] dark:text-[#FCA5A5] tabular-nums">
                          Over Budget by RM {(allocated - trip.budget).toFixed(2)}
                        </span>
                      ) : isNear ? (
                        <span className="font-semibold text-[#D97706] dark:text-[#FCD34D] tabular-nums">
                          Near Budget ({rawPct}%)
                        </span>
                      ) : (
                        <span className="font-semibold text-[#006948] dark:text-[#68DBA9] tabular-nums">
                          RM {(trip.budget - allocated).toFixed(2)} left
                        </span>
                      )}
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E2E8F0] dark:bg-[#334155] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-150 ${
                          isOver
                            ? 'bg-[#DC2626]'
                            : isNear
                              ? 'bg-[#D97706]'
                              : 'bg-[#059669] dark:bg-[#68DBA9]'
                        }`}
                        style={{ width: `${clampedPct}%` }}
                      />
                    </div>
                  </div>

                  {sortedStops.length > 0 && (
                    <div className="flex flex-col divide-y divide-[#E2E8F0] dark:divide-[#334155]">
                      {sortedStops.map((stop) =>
                        editingStopId === stop.id ? (
                          <form
                            key={stop.id}
                            onSubmit={(e) => saveEditStop(e, trip.id, stop.id)}
                            className="py-2 flex flex-wrap items-center gap-2"
                          >
                            <input
                              type="text"
                              required
                              value={editStopName}
                              onChange={(e) => setEditStopName(e.target.value)}
                              className="flex-1 min-w-[140px] rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-2.5 py-1.5 text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                            />
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editStopCost}
                              onChange={(e) => setEditStopCost(e.target.value)}
                              placeholder="RM"
                              className="w-24 rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-2.5 py-1.5 text-xs text-[#0F172A] dark:text-[#F8FAFC] tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => setEditingStopId(null)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#F1F5F9] dark:bg-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-2.5 py-1.5 rounded-lg bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-xs font-semibold"
                            >
                              Save
                            </button>
                          </form>
                        ) : (
                          <div
                            key={stop.id}
                            className="flex items-center justify-between gap-2 py-2 min-h-[40px]"
                          >
                            <button
                              type="button"
                              onClick={() => void onToggleStop(trip.id, stop.id)}
                              className="flex-1 min-w-0 text-left flex items-center gap-2.5"
                            >
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                  stop.done
                                    ? 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825]'
                                    : 'border-2 border-[#E2E8F0] dark:border-[#475569]'
                                }`}
                              >
                                {stop.done && (
                                  <span className="material-symbols-outlined text-xs" aria-hidden="true">
                                    check
                                  </span>
                                )}
                              </span>
                              <span
                                className={`text-sm text-[#0F172A] dark:text-[#F8FAFC] truncate ${
                                  stop.done ? 'line-through opacity-60' : ''
                                }`}
                              >
                                {stop.name}
                              </span>
                            </button>
                            <div className="flex items-center gap-1 shrink-0">
                              {(stop.cost ?? 0) > 0 && (
                                <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] tabular-nums mr-1">
                                  RM {stop.cost.toFixed(2)}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => startEditStop(stop)}
                                aria-label={`Edit ${stop.name}`}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
                              >
                                <span className="material-symbols-outlined text-base" aria-hidden="true">
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void onDeleteStop(trip.id, stop.id)}
                                aria-label={`Remove ${stop.name}`}
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/40"
                              >
                                <span className="material-symbols-outlined text-base" aria-hidden="true">
                                  close
                                </span>
                              </button>
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleAddStop(e, trip.id)}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#334155]"
                  >
                    <input
                      type="text"
                      required
                      value={stopDrafts[trip.id] || ''}
                      onChange={(e) =>
                        setStopDrafts((prev) => ({
                          ...prev,
                          [trip.id]: e.target.value,
                        }))
                      }
                      placeholder="Add itinerary stop..."
                      className="flex-1 min-w-[140px] rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      inputMode="decimal"
                      value={stopCostDrafts[trip.id] || ''}
                      onChange={(e) =>
                        setStopCostDrafts((prev) => ({
                          ...prev,
                          [trip.id]: e.target.value,
                        }))
                      }
                      placeholder="Est. RM"
                      className="w-24 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                    />
                    <button
                      type="submit"
                      className="shrink-0 px-3.5 py-2 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-xs font-semibold hover:opacity-90 min-h-[38px] whitespace-nowrap"
                    >
                      + Stop
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
