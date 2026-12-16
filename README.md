# LifeSorted

Live App: [https://lifesorted.ai.studio](https://lifesorted.ai.studio)

## Purpose

**LifeSorted** is a calm, practical household organizer designed to keep day-to-day family responsibilities in one place. It brings together monthly bill reminders, weekly grocery budgets, kids' school and extracurricular schedules, home maintenance servicing, family travel itineraries, and daily tasks in a responsive interface that works cleanly on both mobile and desktop.

All changes are saved automatically in your browser's local storage—no account or external setup required—with built-in JSON export and import so you can back up or move your household data anytime.

---

## How to Use the App

### Navigation
- **Desktop**: Use the left sidebar to switch between the 7 sections (`Today`, `Bills`, `Kids`, `Home Fix`, `Groceries`, `Travel`, `Tasks`), toggle **Light / Dark Mode**, or open **Household & Backup**.
- **Mobile & Tablet**: Use the top category strip or the fixed bottom navigation bar (`More` gives quick access to `Home Maintenance`, `Travel & Trips`, `Household & Backup`, and the Dark Mode toggle).
- **Notifications Bell**: Tap the bell icon in the top-right corner at any time to view active unpaid bills, due-soon home maintenance, and today's kids' activities.

---

### Sections & Features

1. **Today Overview (`Home`)**
   - Review quick summary cards for **Unpaid Bills**, **Grocery Left**, **Kids Today**, and **Daily Tasks**.
   - Settle or undo the highlighted **Urgent Household Alert** bill directly from the home screen.
   - Check off **Priority Tasks**, review **Kids Today**, or mark **Home Upkeep** items done from the cross-section Today agenda.

2. **Monthly Bills (`Bills`)**
   - Tap **New Bill Reminder** (collapsed by default on mobile) to add a bill with an amount (RM), due date, recurrence (`One-time`, `Monthly`, `Quarterly`, `Yearly`), optional **Auto-debit** flag, and an account/reference note.
   - Tap **Mark Paid** when settled. For recurring bills, tap **+ Next Cycle** to automatically create the next due cycle.
   - Use the **Edit** or **Delete** icons on any row to update details inline or remove an item.

3. **Kids & School (`Kids`)**
   - Filter the weekly schedule by day (`All`, `Mon`–`Sun`).
   - Add or edit activities by child, day, title/location, and time.

4. **Home Maintenance (`Home Fix`)**
   - Log upcoming home repairs or servicing with target dates, recurrence (`One-time`, `Monthly`, `Quarterly`, `Every 6 months`, `Yearly`), service notes, contractor references, and optional **Due Soon** alerts.
   - Mark items **Done** and use **+ Next Cycle** on recurring services to schedule the next interval.

5. **Groceries (`Groceries`)**
   - Tap **Edit Budget** to set your weekly RM target. The progress bar automatically highlights **Near Budget** (amber at 85%+) and **Over Budget** (crimson above 100%).
   - Add items with their estimated RM price and store aisle (`Fresh & Meat`, `Produce`, `Dairy & Chilled`, `Pantry`, `Household`).
   - Switch between **All Items** and **By Aisle**, and tap any item to check it off as you shop.

6. **Family Travel (`Travel`)**
   - Plan trips with dates and an overall RM budget.
   - Add itinerary stops with optional estimated RM costs—each stop cost rolls up into the trip's **Planned Expenses** progress bar.

7. **Daily Tasks (`Tasks`)**
   - Track daily completion percentage at the top, add tasks by category (`Personal`, `Work`, `Family`, `Health`), tap rows to mark them done, or edit inline.

---

### Helpful Controls
- **Undo Deletions**: Removing any bill, grocery item, task, activity, maintenance item, trip, or stop shows a floating **Undo** toast for 6 seconds so accidental deletes can be restored immediately.
- **Household & Backup (`Settings`)**:
  - **Rename** your household workspace.
  - **Switch Light / Dark Mode**.
  - **Export Backup** to download a `.json` snapshot of all your data, **Import Backup** to restore from a file, or **Reset Starter Data** to return to the sample Malaysian household checklist.

---

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
