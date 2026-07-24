import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

export const Navbar = ({ user, onLogout }) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center font-bold text-white dark:text-zinc-900 text-base">
            B
          </div>
          <span className="font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight text-lg">
            Build Your Resume
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {user.fullName || user.email}
              </span>
              <span className="text-xs text-zinc-500 capitalize">{user.role || 'Member'}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={onLogout}>
              Sign Out
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Log In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};