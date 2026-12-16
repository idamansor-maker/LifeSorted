import { HouseholdData, TabId, ThemeMode } from '../types';

interface DesktopSidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  data: HouseholdData;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function DesktopSidebar({
  activeTab,
  onSelectTab,
  data,
  theme,
  onToggleTheme,
  onOpenSettings,
}: DesktopSidebarProps) {
  const unpaidBills = data.bills.filter((b) => !b.paid).length;
  const uncheckedGroceries = data.groceries.filter((g) => !g.checked).length;
  const pendingTasks = data.tasks.filter((t) => !t.done).length;
  const pendingMaint = data.maintenance.filter((m) => !m.done).length;
  const todayKids = data.kidsActivities.filter((k) => k.day === 'Tue').length;
  const upcomingTrips = data.trips.length;

  const navItems: { id: TabId; label: string; icon: string; badge?: number }[] = [
    { id: 'today', label: 'Today', icon: 'home' },
    { id: 'bills', label: 'Bills', icon: 'receipt_long', badge: unpaidBills },
    { id: 'kids', label: 'Kids', icon: 'child_care', badge: todayKids },
    { id: 'maintenance', label: 'Home Fix', icon: 'home_repair_service', badge: pendingMaint },
    { id: 'groceries', label: 'Groceries', icon: 'shopping_basket', badge: uncheckedGroceries },
    { id: 'travel', label: 'Travel', icon: 'flight_takeoff', badge: upcomingTrips },
    { id: 'tasks', label: 'Tasks', icon: 'check_box', badge: pendingTasks },
  ];

  return (
    <aside
      aria-label="Desktop navigation"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white dark:bg-[#1E293B] border-r border-[#E2E8F0] dark:border-[#334155] p-4 justify-between gap-4"
    >
      <div className="flex flex-col gap-5 min-h-0">
        <button
          type="button"
          onClick={() => onSelectTab('today')}
          className="flex items-center gap-3 px-2 py-1.5 rounded-xl text-left hover:bg-[#F1F5F9] dark:hover:bg-[#334155]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
        >
          <span className="w-10 h-10 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              task_alt
            </span>
          </span>
          <div className="min-w-0">
            <p className="font-headline text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-tight truncate">
              LifeSorted
            </p>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] truncate">
              {data.householdName}
            </p>
          </div>
        </button>

        <nav className="flex flex-col gap-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[42px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] ${
                  isActive
                    ? 'bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5]'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]/70 hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`material-symbols-outlined text-lg shrink-0 ${
                      isActive
                        ? 'text-[#006948] dark:text-[#68DBA9]'
                        : 'text-[#64748B] dark:text-[#94A3B8]'
                    }`}
                    style={
                      isActive ? { fontVariationSettings: "'FILL' 1" } : undefined
                    }
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`text-xs font-semibold tabular-nums px-2 py-0.5 rounded-md shrink-0 ${
                      isActive
                        ? 'bg-white/80 dark:bg-[#0F172A]/50 text-[#064E3B] dark:text-[#D1FAE5]'
                        : 'bg-[#F1F5F9] dark:bg-[#334155] text-[#475569] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#334155]">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] hover:border-[#059669] transition-colors min-h-[40px]"
        >
          <span className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-[#059669] dark:text-[#68DBA9]" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </span>
          <span className="text-[11px] text-[#475569] dark:text-[#CBD5E1]">
            {theme === 'dark' ? 'On' : 'Off'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] bg-[#F8FAFC] dark:bg-[#0F172A]/60 border border-[#E2E8F0] dark:border-[#334155] hover:border-[#059669] transition-colors min-h-[40px]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-base text-[#059669] dark:text-[#68DBA9] shrink-0" aria-hidden="true">
              tune
            </span>
            <span className="truncate">Household &amp; Backup</span>
          </span>
          <span className="material-symbols-outlined text-sm text-[#64748B] dark:text-[#94A3B8] shrink-0" aria-hidden="true">
            chevron_right
          </span>
        </button>
      </div>
    </aside>
  );
}
