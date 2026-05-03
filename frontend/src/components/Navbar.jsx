import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { dark, toggle } = useTheme();

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link
          to={isAuthenticated ? '/' : '/login'}
          className="text-lg font-semibold text-indigo-600 dark:text-indigo-400"
        >
          Tasks
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {dark ? 'Light' : 'Dark'}
          </button>
          {isAuthenticated && (
            <>
              <span className="hidden text-sm text-slate-600 dark:text-slate-400 sm:inline">
                {user?.email}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              >
                Log out
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
