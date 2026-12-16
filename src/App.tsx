import { useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { DesktopSidebar } from './components/DesktopSidebar';
import { HouseholdSettingsModal } from './components/HouseholdSettingsModal';
import { NotificationsSheet } from './components/NotificationsSheet';
import { UndoToast } from './components/UndoToast';
import { useHouseholdData } from './hooks/useHouseholdData';
import { useTheme } from './hooks/useTheme';
import { TabId } from './types';
import { DailyTasksView } from './views/DailyTasksView';
import { GroceriesView } from './views/GroceriesView';
import { HomeMaintenanceView } from './views/HomeMaintenanceView';
import { KidsActivitiesView } from './views/KidsActivitiesView';
import { MonthlyBillsView } from './views/MonthlyBillsView';
import { TodayOverviewView } from './views/TodayOverviewView';
import { TravelView } from './views/TravelView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [moreOpen, setMoreOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const {
    data,
    renameHousehold,
    importHouseholdJson,
    resetStarterData,
    undoAction,
    undoLastDelete,
    dismissUndo,
    addBill,
    updateBill,
    toggleBillPaid,
    scheduleNextCycleBill,
    deleteBill,
    saveWeeklyBudget,
    addGrocery,
    updateGrocery,
    toggleGroceryChecked,
    deleteGrocery,
    addTask,
    updateTask,
    toggleTaskDone,
    deleteTask,
    addKidsActivity,
    updateKidsActivity,
    deleteKidsActivity,
    addMaintenance,
    updateMaintenance,
    toggleMaintenanceDone,
    scheduleNextCycleMaintenance,
    deleteMaintenance,
    addTrip,
    updateTrip,
    deleteTrip,
    addTripStop,
    updateTripStop,
    toggleTripStop,
    deleteTripStop,
  } = useHouseholdData();

  const unpaidBillCount = data.bills.filter((b) => !b.paid).length;
  const dueSoonMaintCount = data.maintenance.filter(
    (m) => !m.done && m.dueSoon,
  ).length;
  const alertCount = unpaidBillCount + dueSoonMaintCount;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0F172A] text-[#0F172A] dark:text-[#F8FAFC]">
      <DesktopSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setMoreOpen(false);
        }}
        data={data}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AppHeader
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setMoreOpen(false);
          }}
          householdName={data.householdName}
          alertCount={alertCount}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
          {activeTab === 'today' && (
            <TodayOverviewView
              data={data}
              onNavigate={setActiveTab}
              onToggleBillPaid={toggleBillPaid}
              onToggleTaskDone={toggleTaskDone}
              onToggleMaintenanceDone={toggleMaintenanceDone}
            />
          )}
          {activeTab === 'bills' && (
            <MonthlyBillsView
              bills={data.bills}
              onAddBill={addBill}
              onUpdateBill={updateBill}
              onToggleBillPaid={toggleBillPaid}
              onScheduleNextCycle={scheduleNextCycleBill}
              onDeleteBill={deleteBill}
            />
          )}
          {activeTab === 'kids' && (
            <KidsActivitiesView
              activities={data.kidsActivities}
              onAddActivity={addKidsActivity}
              onUpdateActivity={updateKidsActivity}
              onDeleteActivity={deleteKidsActivity}
            />
          )}
          {activeTab === 'maintenance' && (
            <HomeMaintenanceView
              services={data.maintenance}
              onAddMaintenance={addMaintenance}
              onUpdateMaintenance={updateMaintenance}
              onToggleMaintenanceDone={toggleMaintenanceDone}
              onScheduleNextCycle={scheduleNextCycleMaintenance}
              onDeleteMaintenance={deleteMaintenance}
            />
          )}
          {activeTab === 'groceries' && (
            <GroceriesView
              weeklyBudget={data.weeklyBudget}
              groceries={data.groceries}
              onSaveBudget={saveWeeklyBudget}
              onAddGrocery={addGrocery}
              onUpdateGrocery={updateGrocery}
              onToggleGroceryChecked={toggleGroceryChecked}
              onDeleteGrocery={deleteGrocery}
            />
          )}
          {activeTab === 'travel' && (
            <TravelView
              trips={data.trips}
              onAddTrip={addTrip}
              onUpdateTrip={updateTrip}
              onDeleteTrip={deleteTrip}
              onAddStop={addTripStop}
              onUpdateStop={updateTripStop}
              onToggleStop={toggleTripStop}
              onDeleteStop={deleteTripStop}
            />
          )}
          {activeTab === 'tasks' && (
            <DailyTasksView
              tasks={data.tasks}
              onAddTask={addTask}
              onUpdateTask={updateTask}
              onToggleTaskDone={toggleTaskDone}
              onDeleteTask={deleteTask}
            />
          )}
        </main>
      </div>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        moreOpen={moreOpen}
        onToggleMore={() => setMoreOpen((prev) => !prev)}
        onOpenSync={() => setSettingsOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <UndoToast
        undoAction={undoAction}
        onUndo={undoLastDelete}
        onDismiss={dismissUndo}
      />

      <NotificationsSheet
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        bills={data.bills}
        maintenance={data.maintenance}
        kidsActivities={data.kidsActivities}
        onNavigate={setActiveTab}
      />

      <HouseholdSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        data={data}
        onRenameHousehold={renameHousehold}
        onImportJson={importHouseholdJson}
        onResetStarter={resetStarterData}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}
