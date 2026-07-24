import React from 'react';

export const Card = ({ children, className = '', hoverable = false, ...props }) => {
  return (
    <div
      className={`bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-5 backdrop-blur-sm ${
        hoverable ? 'transition-all duration-200 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-subtle' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};