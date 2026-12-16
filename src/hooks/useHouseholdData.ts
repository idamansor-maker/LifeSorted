import { useCallback, useEffect, useState } from 'react';
import { STARTER_HOUSEHOLD_DATA } from '../data/starterData';
import {
  Bill,
  BillRecurrence,
  GroceryAisle,
  HouseholdData,
  MaintenanceItem,
  MaintenanceRecurrence,
  TaskCategory,
  UndoSnapshot,
  WeekDay,
} from '../types';

const LOCAL_STORAGE_KEY = 'lifesorted_household_v2';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function createSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clampString(value: string, maxLen: number, fallback = ''): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value * 100) / 100));
}

export function advanceDueDate(
  due: string,
  recurrence: BillRecurrence | MaintenanceRecurrence,
): string {
  const monthDelta =
    recurrence === 'monthly'
      ? 1
      : recurrence === 'quarterly'
        ? 3
        : recurrence === 'biannual'
          ? 6
          : recurrence === 'yearly'
            ? 12
            : 0;
  if (monthDelta === 0) return due;

  const match = due.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})/);
  if (!match) return `${due} (Next)`;
  const day = parseInt(match[1], 10);
  const monAbbr = match[2].slice(0, 3).toLowerCase();
  const idx = MONTHS.findIndex((m) => m.toLowerCase() === monAbbr);
  if (idx === -1) return `${due} (Next)`;
  const nextIdx = (idx + monthDelta) % 12;
  return `${day} ${MONTHS[nextIdx]}`;
}

export function normalizeHouseholdData(parsed: Partial<HouseholdData>): HouseholdData {
  return {
    householdName:
      typeof parsed.householdName === 'string' && parsed.householdName.trim()
        ? parsed.householdName.trim().slice(0, 100)
        : STARTER_HOUSEHOLD_DATA.householdName,
    weeklyBudget:
      typeof parsed.weeklyBudget === 'number' && parsed.weeklyBudget >= 10
        ? clampNumber(parsed.weeklyBudget, 10, 100000)
        : STARTER_HOUSEHOLD_DATA.weeklyBudget,
    bills: Array.isArray(parsed.bills)
      ? parsed.bills.map((b) => ({
          ...b,
          recurrence: b.recurrence || 'monthly',
          autoDebit: Boolean(b.autoDebit),
          reference: typeof b.reference === 'string' ? b.reference : '',
        }))
      : STARTER_HOUSEHOLD_DATA.bills,
    groceries: Array.isArray(parsed.groceries)
      ? parsed.groceries.map((g) => ({
          ...g,
          aisle: g.aisle || 'Pantry',
        }))
      : STARTER_HOUSEHOLD_DATA.groceries,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : STARTER_HOUSEHOLD_DATA.tasks,
    kidsActivities: Array.isArray(parsed.kidsActivities)
      ? parsed.kidsActivities
      : STARTER_HOUSEHOLD_DATA.kidsActivities,
    maintenance: Array.isArray(parsed.maintenance)
      ? parsed.maintenance.map((m) => ({
          ...m,
          recurrence: m.recurrence || 'once',
          note: typeof m.note === 'string' ? m.note : '',
          reference: typeof m.reference === 'string' ? m.reference : '',
        }))
      : STARTER_HOUSEHOLD_DATA.maintenance,
    trips: Array.isArray(parsed.trips)
      ? parsed.trips.map((t) => ({
          ...t,
          stops: Array.isArray(t.stops)
            ? t.stops.map((s) => ({
                ...s,
                cost: typeof s.cost === 'number' ? s.cost : 0,
              }))
            : [],
        }))
      : STARTER_HOUSEHOLD_DATA.trips,
  };
}

function loadLocalData(): HouseholdData {
  try {
    const raw =
      localStorage.getItem(LOCAL_STORAGE_KEY) ||
      localStorage.getItem('lifesorted_household_v1');
    if (!raw) return STARTER_HOUSEHOLD_DATA;
    return normalizeHouseholdData(JSON.parse(raw) as Partial<HouseholdData>);
  } catch {
    return STARTER_HOUSEHOLD_DATA;
  }
}

export function useHouseholdData() {
  const [data, setData] = useState<HouseholdData>(() => loadLocalData());
  const [undoAction, setUndoAction] = useState<UndoSnapshot | null>(null);

  useEffect(() => {
    if (!undoAction) return;
    const timer = window.setTimeout(() => setUndoAction(null), 6000);
    return () => window.clearTimeout(timer);
  }, [undoAction]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const renameHousehold = useCallback((name: string) => {
    const cleanName = clampString(name, 100);
    if (!cleanName) return;
    setData((prev) => ({ ...prev, householdName: cleanName }));
  }, []);

  const importHouseholdJson = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<HouseholdData>;
      if (!parsed || typeof parsed !== 'object') return false;
      setData(normalizeHouseholdData(parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetStarterData = useCallback(() => {
    setData(STARTER_HOUSEHOLD_DATA);
    setUndoAction(null);
  }, []);

  // --- Bills ---

  const addBill = useCallback(
    (
      name: string,
      amount: number,
      due: string,
      recurrence: BillRecurrence = 'monthly',
      autoDebit = false,
      reference = '',
      customId?: string,
      paid = false,
    ) => {
      const cleanName = clampString(name, 120);
      if (!cleanName) return;
      const cleanAmount = clampNumber(amount, 0.01, 1000000);
      const cleanDue = clampString(due, 40, '30 Dec');
      const cleanRef = clampString(reference, 160, '');
      const id = customId || createSafeId('bill');

      setData((prev) => ({
        ...prev,
        bills: [
          {
            id,
            name: cleanName,
            amount: cleanAmount,
            due: cleanDue,
            paid,
            recurrence,
            autoDebit,
            reference: cleanRef,
          },
          ...prev.bills,
        ],
      }));
    },
    [],
  );

  const updateBill = useCallback(
    (
      billId: string,
      patch: {
        name: string;
        amount: number;
        due: string;
        recurrence: BillRecurrence;
        autoDebit: boolean;
        reference: string;
      },
    ) => {
      const cleanName = clampString(patch.name, 120);
      if (!cleanName) return;
      const cleanAmount = clampNumber(patch.amount, 0.01, 1000000);
      const cleanDue = clampString(patch.due, 40, '30 Dec');
      const cleanRef = clampString(patch.reference, 160, '');

      setData((prev) => ({
        ...prev,
        bills: prev.bills.map((b) =>
          b.id === billId
            ? {
                ...b,
                name: cleanName,
                amount: cleanAmount,
                due: cleanDue,
                recurrence: patch.recurrence,
                autoDebit: patch.autoDebit,
                reference: cleanRef,
              }
            : b,
        ),
      }));
    },
    [],
  );

  const toggleBillPaid = useCallback((billId: string) => {
    setData((prev) => ({
      ...prev,
      bills: prev.bills.map((b) =>
        b.id === billId ? { ...b, paid: !b.paid } : b,
      ),
    }));
  }, []);

  const scheduleNextCycleBill = useCallback(
    (bill: Bill) => {
      if (bill.recurrence === 'once') return;
      const nextDue = advanceDueDate(bill.due, bill.recurrence);
      addBill(
        bill.name,
        bill.amount,
        nextDue,
        bill.recurrence,
        bill.autoDebit,
        bill.reference,
      );
    },
    [addBill],
  );

  const deleteBill = useCallback((billId: string) => {
    setData((prev) => {
      const target = prev.bills.find((b) => b.id === billId);
      if (target) {
        setUndoAction({ kind: 'bill', label: `Removed ${target.name}`, item: target });
      }
      return {
        ...prev,
        bills: prev.bills.filter((b) => b.id !== billId),
      };
    });
  }, []);

  // --- Groceries ---

  const saveWeeklyBudget = useCallback((nextBudget: number) => {
    const cleanBudget = clampNumber(nextBudget, 10, 100000);
    setData((prev) => ({ ...prev, weeklyBudget: cleanBudget }));
  }, []);

  const addGrocery = useCallback(
    (
      name: string,
      price: number,
      aisle: GroceryAisle = 'Pantry',
      customId?: string,
      checked = false,
    ) => {
      const cleanName = clampString(name, 120);
      if (!cleanName) return;
      const cleanPrice = clampNumber(price, 0.01, 100000);
      const id = customId || createSafeId('groc');

      setData((prev) => ({
        ...prev,
        groceries: [
          {
            id,
            name: cleanName,
            price: cleanPrice,
            aisle,
            checked,
          },
          ...prev.groceries,
        ],
      }));
    },
    [],
  );

  const updateGrocery = useCallback(
    (
      groceryId: string,
      patch: { name: string; price: number; aisle: GroceryAisle },
    ) => {
      const cleanName = clampString(patch.name, 120);
      if (!cleanName) return;
      const cleanPrice = clampNumber(patch.price, 0.01, 100000);

      setData((prev) => ({
        ...prev,
        groceries: prev.groceries.map((g) =>
          g.id === groceryId
            ? { ...g, name: cleanName, price: cleanPrice, aisle: patch.aisle }
            : g,
        ),
      }));
    },
    [],
  );

  const toggleGroceryChecked = useCallback((groceryId: string) => {
    setData((prev) => ({
      ...prev,
      groceries: prev.groceries.map((g) =>
        g.id === groceryId ? { ...g, checked: !g.checked } : g,
      ),
    }));
  }, []);

  const deleteGrocery = useCallback((groceryId: string) => {
    setData((prev) => {
      const target = prev.groceries.find((g) => g.id === groceryId);
      if (target) {
        setUndoAction({ kind: 'grocery', label: `Removed ${target.name}`, item: target });
      }
      return {
        ...prev,
        groceries: prev.groceries.filter((g) => g.id !== groceryId),
      };
    });
  }, []);

  // --- Daily Tasks ---

  const addTask = useCallback(
    (title: string, category: TaskCategory, customId?: string, done = false) => {
      const cleanTitle = clampString(title, 160);
      if (!cleanTitle) return;
      const id = customId || createSafeId('task');

      setData((prev) => ({
        ...prev,
        tasks: [
          {
            id,
            title: cleanTitle,
            category,
            done,
          },
          ...prev.tasks,
        ],
      }));
    },
    [],
  );

  const updateTask = useCallback(
    (taskId: string, patch: { title: string; category: TaskCategory }) => {
      const cleanTitle = clampString(patch.title, 160);
      if (!cleanTitle) return;

      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, title: cleanTitle, category: patch.category } : t,
        ),
      }));
    },
    [],
  );

  const toggleTaskDone = useCallback((taskId: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, done: !t.done } : t,
      ),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setData((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (target) {
        setUndoAction({ kind: 'task', label: `Removed "${target.title}"`, item: target });
      }
      return {
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      };
    });
  }, []);

  // --- Kids Activities ---

  const addKidsActivity = useCallback(
    (
      child: string,
      day: WeekDay,
      title: string,
      time: string,
      icon = 'event',
      customId?: string,
    ) => {
      const cleanTitle = clampString(title, 140);
      if (!cleanTitle) return;
      const cleanChild = clampString(child, 40, 'Aisyah (9)');
      const cleanTime = clampString(time, 30, '4:00 PM');
      const cleanIcon = clampString(icon, 40, 'event');
      const id = customId || createSafeId('kid');

      setData((prev) => ({
        ...prev,
        kidsActivities: [
          {
            id,
            child: cleanChild,
            day,
            title: cleanTitle,
            time: cleanTime,
            icon: cleanIcon,
          },
          ...prev.kidsActivities,
        ],
      }));
    },
    [],
  );

  const updateKidsActivity = useCallback(
    (
      activityId: string,
      patch: { child: string; day: WeekDay; title: string; time: string; icon?: string },
    ) => {
      const cleanTitle = clampString(patch.title, 140);
      if (!cleanTitle) return;
      const cleanChild = clampString(patch.child, 40, 'Aisyah (9)');
      const cleanTime = clampString(patch.time, 30, '4:00 PM');
      const cleanIcon = clampString(patch.icon || 'event', 40, 'event');

      setData((prev) => ({
        ...prev,
        kidsActivities: prev.kidsActivities.map((a) =>
          a.id === activityId
            ? {
                ...a,
                child: cleanChild,
                day: patch.day,
                title: cleanTitle,
                time: cleanTime,
                icon: cleanIcon,
              }
            : a,
        ),
      }));
    },
    [],
  );

  const deleteKidsActivity = useCallback((activityId: string) => {
    setData((prev) => {
      const target = prev.kidsActivities.find((a) => a.id === activityId);
      if (target) {
        setUndoAction({ kind: 'kids', label: `Removed ${target.title}`, item: target });
      }
      return {
        ...prev,
        kidsActivities: prev.kidsActivities.filter((a) => a.id !== activityId),
      };
    });
  }, []);

  // --- Home Maintenance ---

  const addMaintenance = useCallback(
    (
      title: string,
      due: string,
      recurrence: MaintenanceRecurrence = 'once',
      note = 'Scheduled service',
      reference = '',
      dueSoon = false,
      customId?: string,
      done = false,
    ) => {
      const cleanTitle = clampString(title, 140);
      if (!cleanTitle) return;
      const cleanDue = clampString(due, 40, '30 Dec');
      const cleanNote = clampString(note, 160, '');
      const cleanRef = clampString(reference, 160, '');
      const id = customId || createSafeId('maint');

      setData((prev) => ({
        ...prev,
        maintenance: [
          {
            id,
            title: cleanTitle,
            due: cleanDue,
            dueSoon,
            done,
            recurrence,
            note: cleanNote,
            reference: cleanRef,
          },
          ...prev.maintenance,
        ],
      }));
    },
    [],
  );

  const updateMaintenance = useCallback(
    (
      serviceId: string,
      patch: {
        title: string;
        due: string;
        dueSoon: boolean;
        recurrence: MaintenanceRecurrence;
        note: string;
        reference: string;
      },
    ) => {
      const cleanTitle = clampString(patch.title, 140);
      if (!cleanTitle) return;
      const cleanDue = clampString(patch.due, 40, '30 Dec');
      const cleanNote = clampString(patch.note, 160, '');
      const cleanRef = clampString(patch.reference, 160, '');

      setData((prev) => ({
        ...prev,
        maintenance: prev.maintenance.map((m) =>
          m.id === serviceId
            ? {
                ...m,
                title: cleanTitle,
                due: cleanDue,
                dueSoon: patch.dueSoon,
                recurrence: patch.recurrence,
                note: cleanNote,
                reference: cleanRef,
              }
            : m,
        ),
      }));
    },
    [],
  );

  const toggleMaintenanceDone = useCallback((serviceId: string) => {
    setData((prev) => ({
      ...prev,
      maintenance: prev.maintenance.map((m) =>
        m.id === serviceId ? { ...m, done: !m.done } : m,
      ),
    }));
  }, []);

  const scheduleNextCycleMaintenance = useCallback(
    (item: MaintenanceItem) => {
      if (item.recurrence === 'once') return;
      const nextDue = advanceDueDate(item.due, item.recurrence);
      addMaintenance(
        item.title,
        nextDue,
        item.recurrence,
        item.note,
        item.reference,
        false,
      );
    },
    [addMaintenance],
  );

  const deleteMaintenance = useCallback((serviceId: string) => {
    setData((prev) => {
      const target = prev.maintenance.find((m) => m.id === serviceId);
      if (target) {
        setUndoAction({
          kind: 'maintenance',
          label: `Removed ${target.title}`,
          item: target,
        });
      }
      return {
        ...prev,
        maintenance: prev.maintenance.filter((m) => m.id !== serviceId),
      };
    });
  }, []);

  // --- Travel ---

  const addTrip = useCallback(
    (title: string, budget: number, dates: string, customId?: string) => {
      const cleanTitle = clampString(title, 120);
      if (!cleanTitle) return;
      const cleanBudget = clampNumber(budget, 1, 1000000);
      const cleanDates = clampString(dates, 40, 'Upcoming');
      const id = customId || createSafeId('trip');

      setData((prev) => ({
        ...prev,
        trips: [
          {
            id,
            title: cleanTitle,
            budget: cleanBudget,
            dates: cleanDates,
            stops: [],
          },
          ...prev.trips,
        ],
      }));
    },
    [],
  );

  const updateTrip = useCallback(
    (tripId: string, patch: { title: string; budget: number; dates: string }) => {
      const cleanTitle = clampString(patch.title, 120);
      if (!cleanTitle) return;
      const cleanBudget = clampNumber(patch.budget, 1, 1000000);
      const cleanDates = clampString(patch.dates, 40, 'Upcoming');

      setData((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId
            ? { ...t, title: cleanTitle, budget: cleanBudget, dates: cleanDates }
            : t,
        ),
      }));
    },
    [],
  );

  const deleteTrip = useCallback((tripId: string) => {
    setData((prev) => {
      const target = prev.trips.find((t) => t.id === tripId);
      if (target) {
        setUndoAction({ kind: 'trip', label: `Removed ${target.title}`, item: target });
      }
      return {
        ...prev,
        trips: prev.trips.filter((t) => t.id !== tripId),
      };
    });
  }, []);

  const addTripStop = useCallback(
    (
      tripId: string,
      name: string,
      cost = 0,
      customId?: string,
      done = false,
    ) => {
      const cleanName = clampString(name, 140);
      if (!cleanName) return;
      const cleanCost = clampNumber(cost, 0, 1000000);
      const stopId = customId || createSafeId('stop');

      setData((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId
            ? {
                ...t,
                stops: [
                  ...t.stops,
                  {
                    id: stopId,
                    tripId,
                    name: cleanName,
                    cost: cleanCost,
                    done,
                  },
                ],
              }
            : t,
        ),
      }));
    },
    [],
  );

  const updateTripStop = useCallback(
    (tripId: string, stopId: string, patch: { name: string; cost: number }) => {
      const cleanName = clampString(patch.name, 140);
      if (!cleanName) return;
      const cleanCost = clampNumber(patch.cost, 0, 1000000);

      setData((prev) => ({
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId
            ? {
                ...t,
                stops: t.stops.map((s) =>
                  s.id === stopId ? { ...s, name: cleanName, cost: cleanCost } : s,
                ),
              }
            : t,
        ),
      }));
    },
    [],
  );

  const toggleTripStop = useCallback((tripId: string, stopId: string) => {
    setData((prev) => ({
      ...prev,
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              stops: t.stops.map((s) =>
                s.id === stopId ? { ...s, done: !s.done } : s,
              ),
            }
          : t,
      ),
    }));
  }, []);

  const deleteTripStop = useCallback((tripId: string, stopId: string) => {
    setData((prev) => {
      const trip = prev.trips.find((t) => t.id === tripId);
      const stop = trip?.stops.find((s) => s.id === stopId);
      if (stop) {
        setUndoAction({ kind: 'stop', label: `Removed ${stop.name}`, item: stop });
      }
      return {
        ...prev,
        trips: prev.trips.map((t) =>
          t.id === tripId
            ? { ...t, stops: t.stops.filter((s) => s.id !== stopId) }
            : t,
        ),
      };
    });
  }, []);

  // --- Undo Delete ---

  const undoLastDelete = useCallback(() => {
    const snap = undoAction;
    if (!snap) return;
    setUndoAction(null);

    switch (snap.kind) {
      case 'bill':
        addBill(
          snap.item.name,
          snap.item.amount,
          snap.item.due,
          snap.item.recurrence,
          snap.item.autoDebit,
          snap.item.reference,
          snap.item.id,
          snap.item.paid,
        );
        break;
      case 'grocery':
        addGrocery(
          snap.item.name,
          snap.item.price,
          snap.item.aisle,
          snap.item.id,
          snap.item.checked,
        );
        break;
      case 'task':
        addTask(
          snap.item.title,
          snap.item.category,
          snap.item.id,
          snap.item.done,
        );
        break;
      case 'kids':
        addKidsActivity(
          snap.item.child,
          snap.item.day,
          snap.item.title,
          snap.item.time,
          snap.item.icon,
          snap.item.id,
        );
        break;
      case 'maintenance':
        addMaintenance(
          snap.item.title,
          snap.item.due,
          snap.item.recurrence,
          snap.item.note,
          snap.item.reference,
          snap.item.dueSoon,
          snap.item.id,
          snap.item.done,
        );
        break;
      case 'stop':
        addTripStop(
          snap.item.tripId,
          snap.item.name,
          snap.item.cost,
          snap.item.id,
          snap.item.done,
        );
        break;
      case 'trip':
        setData((prev) => ({
          ...prev,
          trips: [snap.item, ...prev.trips],
        }));
        break;
    }
  }, [
    undoAction,
    addBill,
    addGrocery,
    addTask,
    addKidsActivity,
    addMaintenance,
    addTripStop,
  ]);

  const dismissUndo = useCallback(() => setUndoAction(null), []);

  return {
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
  };
}
