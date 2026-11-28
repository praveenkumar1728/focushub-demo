import React from 'react';

export function Badge({ children, variant = 'neutral', size = 'sm', className = '' }) {
  const variants = {
    neutral:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
    primary:
      'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300',
    success:
      'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300',
    warning:
      'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300',
    danger:
      'bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300',
    purple:
      'bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300',
    sky:
      'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300',
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-xs px-2.5 py-1 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full transition-colors ${
        variants[variant] || variants.neutral
      } ${sizes[size] || sizes.sm} ${className}`}
    >
      {children}
    </span>
  );
}
