export type TabId =
  | 'today'
  | 'bills'
  | 'kids'
  | 'maintenance'
  | 'groceries'
  | 'travel'
  | 'tasks';

export type TaskCategory = 'Personal' | 'Work' | 'Family' | 'Health';

export type WeekDay = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type BillRecurrence = 'once' | 'monthly' | 'quarterly' | 'yearly';

export type MaintenanceRecurrence = 'once' | 'monthly' | 'quarterly' | 'biannual' | 'yearly';

export type GroceryAisle =
  | 'Pantry'
  | 'Fresh & Meat'
  | 'Produce'
  | 'Dairy & Chilled'
  | 'Household';

export type ThemeMode = 'light' | 'dark';

export interface Bill {
  id: string;
  name: string;
  amount: number;
  due: string;
  paid: boolean;
  recurrence: BillRecurrence;
  autoDebit: boolean;
  reference: string;
  urgentNote?: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  aisle: GroceryAisle;
  checked: boolean;
}

export interface DailyTask {
  id: string;
  title: string;
  category: TaskCategory;
  done: boolean;
}

export interface KidsActivity {
  id: string;
  child: string;
  title: string;
  day: WeekDay;
  time: string;
  icon: string;
}

export interface MaintenanceItem {
  id: string;
  title: string;
  due: string;
  dueSoon: boolean;
  done: boolean;
  recurrence: MaintenanceRecurrence;
  note: string;
  reference: string;
}

export interface TripStop {
  id: string;
  tripId: string;
  name: string;
  cost: number;
  done: boolean;
}

export interface Trip {
  id: string;
  title: string;
  budget: number;
  dates: string;
  stops: TripStop[];
}

export interface HouseholdData {
  householdName: string;
  weeklyBudget: number;
  bills: Bill[];
  groceries: GroceryItem[];
  tasks: DailyTask[];
  kidsActivities: KidsActivity[];
  maintenance: MaintenanceItem[];
  trips: Trip[];
}

export type UndoSnapshot =
  | { kind: 'bill'; label: string; item: Bill }
  | { kind: 'grocery'; label: string; item: GroceryItem }
  | { kind: 'task'; label: string; item: DailyTask }
  | { kind: 'kids'; label: string; item: KidsActivity }
  | { kind: 'maintenance'; label: string; item: MaintenanceItem }
  | { kind: 'trip'; label: string; item: Trip }
  | { kind: 'stop'; label: string; item: TripStop };
