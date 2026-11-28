import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  CreditCard,
  GraduationCap,
  HandCoins,
} from 'lucide-react';
import { Sidebar } from './Sidebar';

export function MobileNav({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-500/30 dark:bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 w-[min(18rem,85vw)] flex">
        <div className="relative w-full flex-1 flex flex-col neu-page shadow-2xl rounded-r-3xl overflow-hidden">
          <Sidebar onCloseMobile={onClose} />
        </div>
      </div>
    </div>
  );
}

export function MobileBottomBar() {
  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Income', path: '/income', icon: TrendingUp },
    { name: 'Expenses', path: '/expenses', icon: CreditCard },
    { name: 'Lend', path: '/lend', icon: HandCoins },
    { name: 'Learnings', path: '/learnings', icon: GraduationCap },
  ];

  return (
    <nav className="fixed safe-bottom left-3 right-3 neu-card rounded-3xl z-30 lg:hidden px-2 py-2 flex items-center justify-around transition-colors">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 px-2.5 rounded-2xl text-[10px] font-medium transition ${
                isActive
                  ? 'neu-inset text-indigo-600 dark:text-indigo-300 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon className="w-5 h-5 mb-0.5" />
            <span>{link.name}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
