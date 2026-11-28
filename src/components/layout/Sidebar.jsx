import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  CreditCard,
  GraduationCap,
  Users,
  ShieldCheck,
  Layers,
  HandCoins,
  X,
} from 'lucide-react';

export function Sidebar({ onCloseMobile }) {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Income', path: '/income', icon: TrendingUp },
    { name: 'Expenses', path: '/expenses', icon: CreditCard },
    { name: 'Lend', path: '/lend', icon: HandCoins },
    { name: 'Learnings', path: '/learnings', icon: GraduationCap },
    { name: 'Users', path: '/users', icon: Users },
    { name: 'Permissions', path: '/permissions', icon: ShieldCheck },
  ];

  return (
    <aside className={`${onCloseMobile ? 'w-full' : 'w-64 border-r neu-divider shadow-[6px_0_24px_-6px_var(--neu-shadow-dark)]'} h-full flex flex-col shrink-0 relative z-20 bg-[var(--neu-surface)] select-none transition-colors duration-150`}>
      {/* Brand Header */}
      <div className="flex-1 overflow-y-auto">
        <div className="h-20 flex items-center justify-between gap-3 px-5 sm:px-6 border-b neu-divider">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-300 via-indigo-400 to-emerald-400 flex items-center justify-center text-white shadow-[4px_4px_10px_var(--neu-shadow-dark),-4px_-4px_10px_var(--neu-shadow-light)]">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-slate-100">
                Focus<span className="text-indigo-500 dark:text-indigo-300">Hub</span>
              </span>
              <span className="ml-1.5 text-2xs font-bold uppercase tracking-wider px-1.5 py-0.5 neu-inset text-indigo-600 dark:text-indigo-300 rounded-md">
                V1
              </span>
            </div>
          </div>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="w-9 h-9 shrink-0 flex items-center justify-center rounded-full neu-raised text-slate-500 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 active:neu-inset transition cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <div className="px-4 py-4 space-y-2">
          <div className="px-3 mb-2 text-2xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Main Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                    isActive
                      ? 'neu-inset text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:neu-raised'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition ${
                        isActive
                          ? 'bg-indigo-400 text-white shadow-[3px_3px_8px_var(--neu-shadow-dark)]'
                          : 'neu-raised text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>

    </aside>
  );
}
