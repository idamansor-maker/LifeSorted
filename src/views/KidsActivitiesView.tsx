import { FormEvent, useState } from 'react';
import { KidsActivity, WeekDay } from '../types';

interface KidsActivitiesViewProps {
  activities: KidsActivity[];
  onAddActivity: (
    child: string,
    day: WeekDay,
    title: string,
    time: string,
  ) => Promise<void> | void;
  onUpdateActivity: (
    activityId: string,
    patch: { child: string; day: WeekDay; title: string; time: string },
  ) => Promise<void> | void;
  onDeleteActivity: (activityId: string) => Promise<void> | void;
}

const WEEK_DAYS: WeekDay[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FILTER_DAYS: ('All' | WeekDay)[] = ['All', ...WEEK_DAYS];

export function KidsActivitiesView({
  activities,
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
}: KidsActivitiesViewProps) {
  const [formOpenMobile, setFormOpenMobile] = useState(false);
  const [activeDay, setActiveDay] = useState<'All' | WeekDay>('All');
  const [child, setChild] = useState('Aisyah (9)');
  const [day, setDay] = useState<WeekDay>('Tue');
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editChild, setEditChild] = useState('Aisyah (9)');
  const [editDay, setEditDay] = useState<WeekDay>('Tue');
  const [editTitle, setEditTitle] = useState('');
  const [editTime, setEditTime] = useState('');

  const filtered =
    activeDay === 'All'
      ? activities
      : activities.filter((a) => a.day === activeDay);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    void onAddActivity(child, day, title.trim(), time.trim() || '4:00 PM');
    setTitle('');
    setTime('');
    setFormOpenMobile(false);
  }

  function startEdit(act: KidsActivity) {
    setEditingId(act.id);
    setEditChild(act.child);
    setEditDay(act.day);
    setEditTitle(act.title);
    setEditTime(act.time);
  }

  function saveEdit(e: FormEvent, activityId: string) {
    e.preventDefault();
    if (!editTitle.trim()) return;
    void onUpdateActivity(activityId, {
      child: editChild,
      day: editDay,
      title: editTitle.trim(),
      time: editTime.trim() || '4:00 PM',
    });
    setEditingId(null);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Day Filter Tabs */}
      <section aria-label="Day filter" className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {FILTER_DAYS.map((d) => {
          const isActive = activeDay === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setActiveDay(d)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors min-h-[34px] shrink-0 ${
                isActive
                  ? 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825]'
                  : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#059669]'
              }`}
            >
              {d}
            </button>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Collapsible Add-Activity Form */}
        <section aria-label="Add Activity" className="lg:col-span-5">
          <div className="lg:hidden mb-2.5">
            <button
              type="button"
              onClick={() => setFormOpenMobile((prev) => !prev)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#006948] dark:text-[#68DBA9] text-sm font-semibold hover:border-[#059669] min-h-[44px]"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {formOpenMobile ? 'expand_less' : 'add'}
              </span>
              <span>{formOpenMobile ? 'Hide Activity Form' : 'Add Kids Activity'}</span>
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className={`${
              formOpenMobile ? 'flex' : 'hidden lg:flex'
            } bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex-col gap-3.5`}
          >
            <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Add Kids Activity
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Child
                </span>
                <select
                  value={child}
                  onChange={(e) => setChild(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                >
                  <option value="Aisyah (9)">Aisyah (9)</option>
                  <option value="Danial (7)">Danial (7)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Day
                </span>
                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value as WeekDay)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                >
                  {WEEK_DAYS.map((wd) => (
                    <option key={wd} value={wd}>
                      {wd}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Activity &amp; Location
                </span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Taekwondo at Dewan MBPJ"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Time
                </span>
                <input
                  type="text"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="4:00 PM"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-sm font-semibold hover:opacity-90 transition-opacity min-h-[42px]"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                add
              </span>
              <span>Add Activity</span>
            </button>
          </form>
        </section>

        {/* Activity Cards */}
        <section aria-label="Scheduled Activities" className="lg:col-span-7 flex flex-col gap-2.5">
          <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Weekly Schedule
          </h2>
          {filtered.length === 0 ? (
            <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
              No activities scheduled for {activeDay}.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {filtered.map((act) => (
                <article
                  key={act.id}
                  className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm"
                >
                  {editingId === act.id ? (
                    <form onSubmit={(e) => saveEdit(e, act.id)} className="flex flex-col gap-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editChild}
                          onChange={(e) => setEditChild(e.target.value)}
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        >
                          <option value="Aisyah (9)">Aisyah (9)</option>
                          <option value="Danial (7)">Danial (7)</option>
                        </select>
                        <select
                          value={editDay}
                          onChange={(e) => setEditDay(e.target.value as WeekDay)}
                          className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        >
                          {WEEK_DAYS.map((wd) => (
                            <option key={wd} value={wd}>
                              {wd}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          required
                          value={editTime}
                          onChange={(e) => setEditTime(e.target.value)}
                          className="w-32 rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                        />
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
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5] flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-lg" aria-hidden="true">
                          {act.icon || 'event'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-semibold text-[#064E3B] dark:text-[#D1FAE5] bg-[#D1FAE5] dark:bg-[#064E3B] px-2 py-0.5 rounded-md">
                            {act.child}
                          </span>
                          <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                            {act.day} · {act.time}
                          </span>
                        </div>
                        <h3 className="font-headline text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                          {act.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(act)}
                          aria-label={`Edit ${act.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            edit
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteActivity(act.id)}
                          aria-label={`Remove ${act.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/40 transition-colors"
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
