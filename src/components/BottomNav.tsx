import { TabId, ThemeMode } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  moreOpen: boolean;
  onToggleMore: () => void;
  onOpenSync: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function BottomNav({
  activeTab,
  onSelectTab,
  moreOpen,
  onToggleMore,
  onOpenSync,
  theme,
  onToggleTheme,
}: BottomNavProps) {
  const isMoreActive = activeTab === 'maintenance' || activeTab === 'travel' || moreOpen;

  const navItems: { id: TabId; label: string; icon: string }[] = [
    { id: 'today', label: 'Home', icon: 'home' },
    { id: 'bills', label: 'Bills', icon: 'receipt_long' },
    { id: 'kids', label: 'Kids', icon: 'child_care' },
    { id: 'groceries', label: 'Grocery', icon: 'shopping_basket' },
    { id: 'tasks', label: 'Tasks', icon: 'check_box' },
  ];

  return (
    <>
      {moreOpen && (
        <div className="lg:hidden fixed inset-x-0 bottom-16 z-30 max-w-md mx-auto px-4 pb-2">
          <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-3 shadow-lg flex flex-col gap-1">
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                More Household Tools
              </span>
              <button
                type="button"
                onClick={onToggleMore}
                aria-label="Close more menu"
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectTab('maintenance');
                onToggleMore();
              }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                activeTab === 'maintenance'
                  ? 'bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5]'
                  : 'hover:bg-[#F1F5F9] dark:hover:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC]'
              }`}
            >
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                home_repair_service
              </span>
              <span className="text-sm font-semibold">Home Maintenance</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectTab('travel');
                onToggleMore();
              }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                activeTab === 'travel'
                  ? 'bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5]'
                  : 'hover:bg-[#F1F5F9] dark:hover:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC]'
              }`}
            >
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                flight_takeoff
              </span>
              <span className="text-sm font-semibold">Travel &amp; Trips</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleMore();
                onOpenSync();
              }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#F1F5F9] dark:hover:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] transition-colors"
            >
              <span
                className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                aria-hidden="true"
              >
                tune
              </span>
              <span className="text-sm font-semibold">Household &amp; Backup</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                onToggleMore();
              }}
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#F1F5F9] dark:hover:bg-[#334155] text-[#0F172A] dark:text-[#F8FAFC] transition-colors"
            >
              <span className="flex items-center gap-3">
                <span
                  className="material-symbols-outlined text-lg text-[#059669] dark:text-[#68DBA9]"
                  aria-hidden="true"
                >
                  {theme === 'dark' ? 'light_mode' : 'dark_mode'}
                </span>
                <span className="text-sm font-semibold">
                  {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                </span>
              </span>
            </button>
          </div>
        </div>
      )}

      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#1E293B]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-[#334155]"
      >
        <div className="max-w-md mx-auto grid grid-cols-6 items-center py-1.5 px-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  if (moreOpen) onToggleMore();
                }}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] transition-colors ${
                  isActive
                    ? 'text-[#006948] dark:text-[#68DBA9]'
                    : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <span
                  className="material-symbols-outlined text-xl"
                  style={
                    isActive
                      ? { fontVariationSettings: "'FILL' 1" }
                      : undefined
                  }
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onToggleMore}
            className={`flex flex-col items-center justify-center gap-0.5 py-1 min-h-[44px] transition-colors ${
              isMoreActive
                ? 'text-[#006948] dark:text-[#68DBA9]'
                : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
            }`}
          >
            <span
              className="material-symbols-outlined text-xl"
              style={
                isMoreActive
                  ? { fontVariationSettings: "'FILL' 1" }
                  : undefined
              }
              aria-hidden="true"
            >
              more_horiz
            </span>
            <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
