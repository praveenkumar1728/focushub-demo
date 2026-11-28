import React from 'react';

export function Card({ children, className = '', header, footer, action }) {
  return (
    <div className={`neu-card rounded-3xl overflow-hidden transition-colors ${className}`}>
      {header && (
        <div className="px-6 pt-5 pb-3 flex items-start justify-between gap-3">
          <div>
            <div className="font-bold text-slate-800 dark:text-slate-100 text-sm sm:text-base tracking-tight">
              {header}
            </div>
            <div className="flex items-center gap-1 mt-1.5" aria-hidden="true">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-300" />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
            </div>
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="px-6 pb-6 pt-3">{children}</div>
      {footer && (
        <div className="px-6 py-3 border-t neu-divider text-xs text-slate-500 dark:text-slate-400">
          {footer}
        </div>
      )}
    </div>
  );
}
