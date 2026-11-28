import React from 'react';

/**
 * Soft neumorphic donut ring — an inset well with a colored arc and a
 * centered label.
 */
export function ProgressRing({
  value = 0,
  size = 64,
  stroke = 6,
  colorClass = 'text-indigo-400',
  label,
}) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const r = (size - stroke) / 2 - 4;
  const c = 2 * Math.PI * r;

  return (
    <div
      className="relative neu-raised rounded-full flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          className={`${colorClass} transition-all duration-700`}
        />
      </svg>
      <span
        className={`relative font-bold text-slate-700 dark:text-slate-200 ${
          size < 52 ? 'text-[10px]' : 'text-xs'
        }`}
      >
        {label ?? `${Math.round(pct)}%`}
      </span>
    </div>
  );
}
