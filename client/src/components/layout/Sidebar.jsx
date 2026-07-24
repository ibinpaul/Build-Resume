import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Overview', path: '/dashboard', icon: '📊' },
  { label: 'Master Profile', path: '/profile', icon: '👤' },
  { label: 'Resumes', path: '/resumes', icon: '📄' },
  { label: 'Integrations', path: '/integrations', icon: '⚡' },
  { label: 'Analytics', path: '/analytics', icon: '📈' },
];

export const Sidebar = () => {
  return (
    <aside className="w-64 shrink-0 border-r border-zinc-200/80 dark:border-zinc-800/80 bg-surface-50 dark:bg-zinc-950 p-4 min-h-[calc(100vh-4rem)]">
      <nav className="flex flex-col gap-1">
        <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Platform
        </div>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-subtle'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};