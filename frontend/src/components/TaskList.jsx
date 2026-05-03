/**
 * Renders task cards with actions.
 */
export default function TaskList({ tasks, onEdit, onDelete, onToggleStatus }) {
  if (!tasks.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 py-12 text-center text-slate-500 dark:border-slate-600 dark:text-slate-400">
        No tasks match your filters.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((t) => (
        <li
          key={t._id}
          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-semibold text-slate-900 dark:text-white">{t.title}</h4>
              <span
                className={
                  t.status === 'completed'
                    ? 'rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                    : 'rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
                }
              >
                {t.status === 'completed' ? 'Completed' : 'Pending'}
              </span>
            </div>
            {t.description && (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.description}</p>
            )}
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">
              Due: {formatDue(t.dueDate)}
            </p>
          </div>
          <div className="flex flex-shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onToggleStatus(t)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {t.status === 'completed' ? 'Mark pending' : 'Mark done'}
            </button>
            <button
              type="button"
              onClick={() => onEdit(t)}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(t)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function formatDue(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
