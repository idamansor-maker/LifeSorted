import { FormEvent, useState } from 'react';
import { DailyTask, TaskCategory } from '../types';

interface DailyTasksViewProps {
  tasks: DailyTask[];
  onAddTask: (title: string, category: TaskCategory) => Promise<void> | void;
  onUpdateTask: (
    taskId: string,
    patch: { title: string; category: TaskCategory },
  ) => Promise<void> | void;
  onToggleTaskDone: (taskId: string) => Promise<void> | void;
  onDeleteTask: (taskId: string) => Promise<void> | void;
}

const CATEGORY_STYLES: Record<TaskCategory, string> = {
  Family: 'bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5]',
  Health: 'bg-[#D1FAE5] dark:bg-[#064E3B] text-[#064E3B] dark:text-[#D1FAE5]',
  Work: 'bg-[#FEF3C7] text-[#78350F]',
  Personal: 'bg-[#E2E8F0] dark:bg-[#334155] text-[#1E293B] dark:text-[#F8FAFC]',
};

export function DailyTasksView({
  tasks,
  onAddTask,
  onUpdateTask,
  onToggleTaskDone,
  onDeleteTask,
}: DailyTasksViewProps) {
  const [formOpenMobile, setFormOpenMobile] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Personal');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TaskCategory>('Personal');

  const sortedTasks = [...tasks].sort((a, b) => Number(a.done) - Number(b.done));
  const doneCount = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    void onAddTask(title.trim(), category);
    setTitle('');
    setFormOpenMobile(false);
  }

  function startEdit(task: DailyTask) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
  }

  function saveEdit(e: FormEvent, taskId: string) {
    e.preventDefault();
    if (!editTitle.trim()) return;
    void onUpdateTask(taskId, {
      title: editTitle.trim(),
      category: editCategory,
    });
    setEditingId(null);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Completion Progress Card */}
      <article className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
            Today&apos;s Progress
          </span>
          <span className="font-headline text-base font-semibold text-[#006948] dark:text-[#68DBA9] tabular-nums">
            {doneCount} of {total} Tasks ({pct}%)
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-[#F1F5F9] dark:bg-[#334155] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#059669] dark:bg-[#68DBA9] transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
      </article>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Collapsible Add-Task Form */}
        <section aria-label="Add Task" className="lg:col-span-5">
          <div className="lg:hidden mb-2.5">
            <button
              type="button"
              onClick={() => setFormOpenMobile((prev) => !prev)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-[#006948] dark:text-[#68DBA9] text-sm font-semibold hover:border-[#059669] min-h-[44px]"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {formOpenMobile ? 'expand_less' : 'add'}
              </span>
              <span>{formOpenMobile ? 'Hide Task Form' : 'Add Daily Task'}</span>
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className={`${
              formOpenMobile ? 'flex' : 'hidden lg:flex'
            } bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-4 shadow-sm flex-col gap-3.5`}
          >
            <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              Add Daily Task
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Task
                </span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Drop off parcel at Pos Laju"
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F8FAFC] focus:border-[#059669] focus:outline-none focus:ring-1 focus:ring-[#059669]"
                >
                  <option value="Personal">Personal</option>
                  <option value="Work">Work</option>
                  <option value="Family">Family</option>
                  <option value="Health">Health</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] text-sm font-semibold hover:opacity-90 transition-opacity min-h-[42px]"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                add_task
              </span>
              <span>Add Task</span>
            </button>
          </form>
        </section>

        {/* Checkable Task Rows */}
        <section aria-label="Task List" className="lg:col-span-7 flex flex-col gap-2.5">
          <h2 className="font-headline text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            Today&apos;s Checklist
          </h2>
          {sortedTasks.length === 0 ? (
            <div className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl p-6 text-center text-sm text-[#475569] dark:text-[#CBD5E1]">
              No daily tasks yet. Add your top priorities above.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {sortedTasks.map((task) =>
                editingId === task.id ? (
                  <form
                    key={task.id}
                    onSubmit={(e) => saveEdit(e, task.id)}
                    className="bg-white dark:bg-[#1E293B] border border-[#059669] rounded-2xl p-3.5 shadow-sm flex flex-col gap-2.5"
                  >
                    <input
                      type="text"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={editCategory}
                        onChange={(e) =>
                          setEditCategory(e.target.value as TaskCategory)
                        }
                        className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                      >
                        <option value="Personal">Personal</option>
                        <option value="Work">Work</option>
                        <option value="Family">Family</option>
                        <option value="Health">Health</option>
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
                ) : (
                  <div
                    key={task.id}
                    className="bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-2xl px-4 py-3 shadow-sm flex items-center justify-between gap-2 hover:border-[#059669] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => void onToggleTaskDone(task.id)}
                      className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 py-0.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {task.done ? (
                          <span className="w-6 h-6 rounded-full bg-[#006948] dark:bg-[#68DBA9] text-white dark:text-[#003825] flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-sm" aria-hidden="true">
                              check
                            </span>
                          </span>
                        ) : (
                          <span className="w-6 h-6 rounded-full border-2 border-[#E2E8F0] dark:border-[#475569] shrink-0" />
                        )}
                        <span
                          className={`text-[15px] text-[#0F172A] dark:text-[#F8FAFC] truncate ${
                            task.done ? 'line-through opacity-60' : ''
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          CATEGORY_STYLES[task.category]
                        }`}
                      >
                        {task.category}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(task)}
                      aria-label={`Edit ${task.title}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors shrink-0"
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteTask(task.id)}
                      aria-label={`Remove ${task.title}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#7F1D1D]/40 transition-colors shrink-0"
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        delete_outline
                      </span>
                    </button>
                  </div>
                ),
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
