import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import { createTaskSocket } from '../services/socket';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';

/** Client-side check: should this task appear with current filters? */
function taskMatchesFilters(task, statusFilter, search) {
  if (statusFilter === 'pending' && task.status !== 'pending') return false;
  if (statusFilter === 'completed' && task.status !== 'completed') return false;
  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    const t = (task.title || '').toLowerCase();
    const d = (task.description || '').toLowerCase();
    if (!t.includes(q) && !d.includes(q)) return false;
  }
  return true;
}

function sortTasks(list) {
  return [...list].sort((a, b) => {
    const da = new Date(a.dueDate).getTime();
    const db = new Date(b.dueDate).getTime();
    if (da !== db) return da - db;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}

export default function Dashboard() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const loadTasks = useCallback(async () => {
    if (!token) return;
    setError('');
    try {
      const data = await api.fetchTasks(token, {
        status: statusFilter,
        search,
      });
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, search]);

  useEffect(() => {
    setLoading(true);
    loadTasks();
  }, [loadTasks]);

  // Real-time: merge server events into the current list
  useEffect(() => {
    if (!token) return undefined;
    const socket = createTaskSocket(token);

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('connect_error', () => setSocketConnected(false));

    const onCreated = (task) => {
      setTasks((prev) => {
        if (!taskMatchesFilters(task, statusFilter, search)) return prev;
        if (prev.some((t) => t._id === task._id)) return prev;
        return sortTasks([...prev, task]);
      });
    };

    const onUpdated = (task) => {
      setTasks((prev) => {
        const others = prev.filter((t) => t._id !== task._id);
        if (!taskMatchesFilters(task, statusFilter, search)) return others;
        return sortTasks([...others, task]);
      });
    };

    const onDeleted = ({ id }) => {
      setTasks((prev) => prev.filter((t) => t._id !== id));
    };

    socket.on('task:created', onCreated);
    socket.on('task:updated', onUpdated);
    socket.on('task:deleted', onDeleted);

    return () => {
      socket.off('task:created', onCreated);
      socket.off('task:updated', onUpdated);
      socket.off('task:deleted', onDeleted);
      socket.close();
    };
  }, [token, statusFilter, search]);

  async function handleCreateOrUpdate(body) {
    setFormSubmitting(true);
    setError('');
    try {
      if (editing) {
        await api.updateTask(token, editing._id, body);
      } else {
        await api.createTask(token, body);
      }
      setEditing(null);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setFormSubmitting(false);
    }
  }

  async function handleDelete(task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    setError('');
    try {
      await api.deleteTask(token, task._id);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Delete failed');
    }
  }

  async function handleToggleStatus(task) {
    const next = task.status === 'completed' ? 'pending' : 'completed';
    setError('');
    try {
      await api.updateTask(token, task._id, { status: next });
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Update failed');
    }
  }

  const filterBar = useMemo(
    () => (
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Search
          </label>
          <input
            type="search"
            placeholder="Title or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-white sm:w-40"
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
    ),
    [search, statusFilter]
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {socketConnected ? (
              <span className="text-emerald-600 dark:text-emerald-400">Live updates on</span>
            ) : (
              <span>Connecting for live updates…</span>
            )}
          </p>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="mb-8 space-y-4">
        {filterBar}
        <TaskForm
          task={editing}
          submitting={formSubmitting}
          onSubmit={handleCreateOrUpdate}
          onCancel={editing ? () => setEditing(null) : undefined}
        />
      </div>

      {loading ? (
        <p className="text-slate-600 dark:text-slate-400">Loading tasks…</p>
      ) : (
        <TaskList
          tasks={tasks}
          onEdit={setEditing}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
        />
      )}
    </div>
  );
}
