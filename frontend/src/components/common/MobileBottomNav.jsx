import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiGrid,
  FiShoppingCart,
  FiFileText,
  FiCreditCard,
  FiArchive,
  FiSettings,
  FiLogIn,
  FiBookOpen,
} from 'react-icons/fi';
import { useAuth } from '../../context/useAuth';

export default function MobileBottomNav() {
  const { isAuth } = useAuth();

  const navItems = [
    { to: '/', label: 'Home', icon: FiGrid },
    { to: '/daily-items', label: 'Daily', icon: FiShoppingCart },
    { to: '/today-bill', label: "Today's", icon: FiFileText },
    { to: '/notes', label: 'Notes', icon: FiBookOpen },
    ...(isAuth
      ? [
          { to: '/spending', label: 'Spending', icon: FiCreditCard },
          { to: '/bills-history', label: 'Bills', icon: FiArchive },
          { to: '/admin', label: 'Admin', icon: FiSettings },
        ]
      : [{ to: '/login', label: 'Login', icon: FiLogIn }]),
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#14100d]/95 border-t border-[#e6ddd0] dark:border-amber-900/30 backdrop-blur-xl shadow-[0_-6px_24px_rgba(28,20,12,0.08)] px-1 py-1.5 flex items-center justify-between"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 0.35rem)' }}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition-all ${
                isActive
                  ? 'text-[#166534] dark:text-amber-400 font-bold'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 font-medium'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`p-1.5 rounded-xl transition-colors ${
                    isActive
                      ? 'bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-emerald-950/60 dark:to-amber-950/50 border border-emerald-200/70 dark:border-amber-700/40 shadow-2xs'
                      : 'bg-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[9.5px] leading-none mt-1 tracking-tight truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
