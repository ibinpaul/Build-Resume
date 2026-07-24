import React from 'react';
import { Card } from '../ui/Card';

export const StatCard = ({ title, value, subtitle, icon: Icon, badgeText, badgeVariant = 'brand' }) => {
  return (
    <Card className="flex flex-col justify-between relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {title}
          </p>
          <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-1">
            {value}
          </h3>
        </div>
        {Icon && (
          <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/60 pt-3 text-xs text-zinc-500">
        <span>{subtitle}</span>
        {badgeText && (
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            {badgeText}
          </span>
        )}
      </div>
    </Card>
  );
};