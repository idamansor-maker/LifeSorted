import { TabId } from '../types';

interface AppHeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  householdName: string;
  alertCount: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
}

const TAB_META: Record<TabId, { title: string; subtitle: string }> = {
  today: {
    title: 'LifeSorted',
    subtitle: 'Tue, 15 Dec',
  },
  bills: {
    title: 'Monthly Bills',
    subtitle: 'December 2026 · Utilities & Home',
  },
  kids: {
    title: 'Kids & School',
    subtitle: 'Aisyah (9) & Danial (7)',
  },
  maintenance: {
    title: 'Home Maintenance',
    subtitle: 'Servicing & upkeep schedule',
  },
  groceries: {
    title: 'Groceries',
    subtitle: 'Weekly Jaya Grocer & Market',
  },
  travel: {
    title: 'Family Travel',
    subtitle: 'Trips, budgets & itineraries',
  },
  tasks: {
    title: 'Daily Tasks',
    subtitle: 'Personal, work & family focus',
  },
};

const TABS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'bills', label: 'Bills' },
  { id: 'kids', label: 'Kids' },
  { id: 'maintenance', label: 'Home Fix' },
  { id: 'groceries', label: 'Groceries' },
  { id: 'travel', label: 'Travel' },
  { id: 'tasks', label: 'Tasks' },
];

export function AppHeader({
  activeTab,
  onSelectTab,
  householdName,
  alertCount,
  onOpenNotifications,
  onOpenSettings,
}: AppHeaderProps) {
  const meta = TAB_META[activeTab];
  const subtitle =
    activeTab === 'today' ? `${meta.subtitle} · ${householdName}` : meta.subtitle;

  return (
    <header className="sticky top-0 z-20 bg-[#F8FAFC]/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#334155]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-3 lg:pb-4">
        <div className="flex items-center justify-between gap-3 mb-3 lg:mb-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('today')}
              aria-label="Go to Today Overview"
              className="lg:hidden w-10 h-10 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                task_alt
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-xl font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-tight truncate">
                {meta.title}
              </h1>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1] truncate">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Household settings and backup"
              className="inline-flex items-center gap-2 h-10 px-3 rounded-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-semibold hover:border-[#059669] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
            >
              <span
                className="material-symbols-outlined text-base text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                tune
              </span>
              <span className="hidden sm:inline">Settings</span>
            </button>

            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Household notifications"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:border-[#059669] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                notifications
              </span>
              {alertCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#BA1A1A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {alertCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Category filters"
          className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors min-h-[34px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] ${
                  isActive
                    ? 'bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825]'
                    : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border border-[#E2E8F0] dark:border-[#334155] hover:border-[#059669] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
