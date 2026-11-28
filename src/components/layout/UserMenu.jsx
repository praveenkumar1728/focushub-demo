import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ProfileModal } from './ProfileModal';

export function UserMenu({ mobileActions = [] }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const openProfile = () => {
    setOpen(false);
    setProfileOpen(true);
  };

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  const itemCls =
    'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer hover:neu-inset';

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-1.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer"
      >
        <span className="max-w-[5.5rem] sm:max-w-[10rem] truncate">{currentUser?.name || 'User'}</span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-48 neu-card rounded-xl p-1.5 z-50">
          {mobileActions.length > 0 && (
            <div className="sm:hidden pb-1.5 mb-1.5 border-b neu-divider">
              {mobileActions.map(({ label, icon: Icon, onClick }) => (
                <button
                  key={label}
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onClick();
                  }}
                  className={`${itemCls} text-slate-700 dark:text-slate-200`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          )}
          <button
            role="menuitem"
            onClick={openProfile}
            className={`${itemCls} text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300`}
          >
            <UserRound className="w-4 h-4" />
            Profile details
          </button>
          <button
            role="menuitem"
            onClick={handleLogout}
            className={`${itemCls} text-rose-600 dark:text-rose-400`}
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}

      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}
