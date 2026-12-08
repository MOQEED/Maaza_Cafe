import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { FiLock, FiLogIn, FiShield } from 'react-icons/fi';
import { useAuth } from '../../context/useAuth';

/**
 * ProtectedRoute component for React Router 7
 * Renders protected content if user is authenticated;
 * Otherwise displays a refined luxury access gate with 1-click login.
 */
export default function ProtectedRoute({ children, fallbackMode = 'card' }) {
  const { isAuth } = useAuth();
  const location = useLocation();

  if (!isAuth) {
    if (fallbackMode === 'redirect') {
      return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return (
      <div className="max-w-md mx-auto px-4 py-16 animate-fade-in">
        <div className="luxury-card p-8 text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#2c1e16] via-[#c97a16] to-[#166534]" />

          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-100/80 dark:from-[#2b1f14] dark:to-[#1a130d] text-amber-700 dark:text-amber-400 flex items-center justify-center mx-auto shadow-md border border-amber-300/60 dark:border-amber-700/40">
            <FiLock className="w-7 h-7" />
            <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 text-white flex items-center justify-center text-xs shadow-sm border border-amber-200/40">
              <FiShield className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-stone-900 dark:text-white">
              Manager Access Protected
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              This section contains restricted financial or administrative records. Sign in with your manager credentials to proceed.
            </p>
          </div>

          <div className="pt-1">
            <Link
              to="/login"
              state={{ from: location }}
              className="w-full btn-green justify-center py-3 text-sm"
            >
              <FiLogIn className="w-4 h-4 text-amber-200" />
              <span>Login to Access</span>
            </Link>
          </div>

          <div className="text-xs text-stone-400 dark:text-stone-500 pt-2 border-t border-[var(--border-subtle)]">
            Default Manager Login: <span className="font-mono font-semibold text-stone-700 dark:text-amber-300">admin</span> / <span className="font-mono font-semibold text-stone-700 dark:text-amber-300">admin123</span>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
