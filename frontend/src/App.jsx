import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import MobileBottomNav from './components/common/MobileBottomNav';
import ProtectedRoute from './components/common/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import DailyItems from './pages/DailyItems';
import TodayBill from './pages/TodayBill';
import Spending from './pages/Spending';
import BillsHistory from './pages/BillsHistory';
import Notes from './pages/Notes';
import AdminSettings from './pages/AdminSettings';
import Login from './pages/Login';
import { getThemePreference } from './utils/cookies';

export default function App() {
  useEffect(() => {
    const savedTheme = getThemePreference();
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] transition-colors duration-300">
          <Navbar />

          <main className="flex-1 pb-24 md:pb-8">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Dashboard />} />
              <Route path="/daily-items" element={<DailyItems />} />
              <Route path="/daily" element={<DailyItems />} />
              <Route path="/today-bill" element={<TodayBill />} />
              <Route path="/notes" element={<Notes />} />

              {/* Protected Routes */}
              <Route
                path="/spending"
                element={
                  <ProtectedRoute>
                    <Spending />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bills-history"
                element={
                  <ProtectedRoute>
                    <BillsHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bills"
                element={
                  <ProtectedRoute>
                    <BillsHistory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminSettings />
                  </ProtectedRoute>
                }
              />

              {/* Auth Route */}
              <Route path="/login" element={<Login />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <MobileBottomNav />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
