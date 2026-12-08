import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiCoffee,
  FiLogOut,
  FiLogIn,
  FiSun,
  FiMoon,
  FiMenu,
  FiX,
  FiSettings,
} from 'react-icons/fi';
import { useAuth } from '../../context/useAuth';
import { getThemePreference, setThemePreference } from '../../utils/cookies';
import InstallAppButton from './InstallAppButton';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuth, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.classList.contains('dark') || getThemePreference() === 'dark';
  });

  const toggleDarkMode = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      setThemePreference('dark');
    } else {
      document.documentElement.classList.remove('dark');
      setThemePreference('light');
    }
  };

  const navLinks = [
    { to: '/', label: 'Dashboard' },
    { to: '/daily-items', label: 'Daily Items' },
    { to: '/spending', label: 'Spending' },
    { to: '/today-bill', label: "Today's Bill" },
    { to: '/bills-history', label: 'Bills History' },
    { to: '/notes', label: 'Notes' },
    { to: '/admin', label: 'Admin' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#14100d]/92 border-b border-[var(--border-subtle)] backdrop-blur-xl transition-colors">
      <div className="w-full px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-16">
          {/* Clean Brand Mark */}
          <Link
            to="/"
            className="flex items-center gap-2 focus:outline-none group shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#ea580c] to-[#c2410c] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <FiCoffee className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-script text-xl sm:text-2xl text-amber-700 dark:text-amber-400 leading-none">
                Maaza
              </span>
              <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-stone-900 dark:text-white leading-none">
                Cafe
              </span>
            </div>
          </Link>

          {/* Clean Center Navigation Links with Active Underline */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative py-2 text-[12px] font-bold uppercase tracking-[0.08em] transition-colors ${
                    active
                      ? 'text-orange-600 dark:text-amber-400'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] rounded-full bg-orange-600 dark:bg-amber-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Clean Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <InstallAppButton />

            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-stone-600 dark:text-amber-300 hover:text-orange-600 dark:hover:text-amber-200 transition-colors cursor-pointer"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>

            {isAuth ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  to="/admin"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-stone-700 dark:text-stone-200 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-orange-400 transition-colors"
                  title="Admin Settings"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>{user?.username || 'admin'}</span>
                  <FiSettings className="w-3.5 h-3.5 text-stone-400" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-2.5 sm:px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Logout"
                >
                  <FiLogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3 sm:px-4 py-2 rounded-lg bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <FiLogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Tablet / Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-white dark:bg-[#16120f] px-4 py-3 space-y-1 animate-fade-in">
          {navLinks.map((link) => {
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  active
                    ? 'bg-orange-600 text-white'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
