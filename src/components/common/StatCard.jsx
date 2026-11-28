import React from 'react';
import { ProgressRing } from './ProgressRing';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendPositive = true,
  iconBg = 'text-indigo-500 dark:text-indigo-300',
  progress,
  progressColor = 'text-indigo-400',
  className = '',
}) {
  // Keep only text-* color classes from iconBg so legacy callers still tint the icon
  const iconColor =
    iconBg
      .split(' ')
      .filter((c) => c.startsWith('text-') || c.startsWith('dark:text-'))
      .join(' ') || 'text-indigo-500 dark:text-indigo-300';

  return (
    <div
      className={`neu-card rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 flex flex-col min-w-0 justify-between transition-all hover:-translate-y-0.5 ${className}`}
    >
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="space-y-1.5 min-w-0">
          <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 leading-tight">{title}</p>
          <p className="text-lg sm:text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight truncate">
            {value}
          </p>
        </div>
        {progress !== undefined ? (
          <div className="shrink-0">
            <div className="hidden sm:block">
              <ProgressRing value={progress} size={60} colorClass={progressColor} />
            </div>
            <div className="sm:hidden">
              <ProgressRing value={progress} size={44} stroke={4} colorClass={progressColor} />
            </div>
          </div>
        ) : (
          Icon && (
            <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl neu-raised flex items-center justify-center shrink-0 ${iconColor}`}>
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          )
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
          {trend && (
            <span
              className={`font-semibold px-2 py-0.5 rounded-full ${
                trendPositive
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
              }`}
            >
              {trend}
            </span>
          )}
          <span className="truncate max-w-full">{subtitle}</span>
        </div>
      )}
    </div>
  );
}
