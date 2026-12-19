import React, { useState, useEffect, useCallback } from 'react';
import {
  FiSettings,
  FiShield,
  FiEye,
  FiEyeOff,
  FiUserCheck,
  FiAlertCircle,
  FiRotateCcw,
  FiDatabase,
  FiRefreshCw,
} from 'react-icons/fi';
import { ClipLoader } from 'react-spinners';
import { useAuth } from '../context/useAuth';
import { updateAdminCredentials, fetchStorageStats } from '../services/api';
import ToastNotification from '../components/common/ToastNotification';
import PageHeroBanner from '../components/common/PageHeroBanner';

function formatBytes(bytes) {
  const num = Number(bytes) || 0;
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminSettings() {
  const { user, updateUserSession } = useAuth();

  const [currentUsername, setCurrentUsername] = useState(user?.username || 'admin');
  const [newUsername, setNewUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [error, setError] = useState('');

  // Cloud database storage state
  const [storage, setStorage] = useState(null);
  const [loadingStorage, setLoadingStorage] = useState(true);
  const [storageError, setStorageError] = useState('');

  const loadStorage = useCallback(async () => {
    setLoadingStorage(true);
    setStorageError('');
    try {
      const res = await fetchStorageStats();
      if (res?.success && res.data) {
        setStorage(res.data);
      } else {
        setStorageError('Unable to read database storage details.');
      }
    } catch (err) {
      setStorageError(err.message || 'Failed to fetch database storage.');
    } finally {
      setLoadingStorage(false);
    }
  }, []);

  useEffect(() => {
    loadStorage();
  }, [loadStorage]);

  const handleReset = () => {
    setNewUsername('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!currentPassword) {
      setError('Current password is required to verify ownership and apply changes.');
      return;
    }

    if (!newUsername.trim() && !newPassword.trim()) {
      setError('Please provide a new Login ID or a new Password to update.');
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setError('New passwords do not match. Please verify your new password.');
      return;
    }

    if (newPassword && newPassword.length < 4) {
      setError('New password must be at least 4 characters long.');
      return;
    }

    setLoading(true);
    try {
      const res = await updateAdminCredentials({
        currentPassword,
        newUsername: newUsername.trim() || undefined,
        newPassword: newPassword.trim() || undefined,
      });

      if (res.success) {
        updateUserSession(res.token, res.user);
        setCurrentUsername(res.user.username);
        setToast({
          message: `Credentials updated successfully! Login ID is now "${res.user.username}".`,
          type: 'success',
        });
        handleReset();
      } else {
        setError(res.message || 'Failed to update credentials.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Invalid current password or server error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 pt-6 pb-12 space-y-6 animate-fade-in">
      <ToastNotification
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      {/* Top Cinematic Hero Banner */}
      <PageHeroBanner
        title="Admin Settings"
        subtitle="“Protect your cafe's financial records and manage administrative credentials.”"
        icon={FiSettings}
        badgeText="Security Vault"
        image="/cafe-ledger.jpg"
        rightStatLabel="Active Manager"
        rightStatValue={user?.username || currentUsername}
      />

      {/* Main Settings Card */}
      <div className="luxury-card p-6 sm:p-7 space-y-5">
        {/* Purple current username pill */}
        <div className="p-4 rounded-xl bg-purple-50/80 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-purple-900 dark:text-purple-300">
            <FiUserCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Current username: <strong className="font-extrabold text-purple-700 dark:text-purple-300">{user?.username || currentUsername}</strong></span>
          </div>
          <span className="text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/50 px-2.5 py-1 rounded-full">
            Active Session
          </span>
        </div>

        {/* Error alert */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Current Password Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center justify-between">
              <span>Current Password <span className="text-rose-500">*</span></span>
              <span className="text-[11px] text-stone-400 font-normal">Required for security verification</span>
            </label>
            <div className="relative">
              <input
                type={showCurrentPass ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="form-input-box pr-10"
                placeholder="Enter your current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPass(!showCurrentPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
              >
                {showCurrentPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* New Username Field */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              New Username <span className="text-stone-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="form-input-box"
              placeholder="Leave blank to keep current username"
            />
          </div>

          {/* New Password Field */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              New Password <span className="text-stone-400 font-normal">(optional)</span>
            </label>
            <div className="relative">
              <input
                type={showNewPass ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="form-input-box pr-10"
                placeholder="Enter new password (min 4 characters)"
              />
              <button
                type="button"
                onClick={() => setShowNewPass(!showNewPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
              >
                {showNewPass ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm New Password Field */}
          {newPassword && (
            <div className="space-y-1.5 pt-1 animate-fade-in">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Confirm New Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required={!!newPassword}
                className="form-input-box"
                placeholder="Re-enter your new password"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-3">
            <button
              type="submit"
              disabled={loading}
              className="btn-green active:scale-95 px-5 py-2.5 text-xs font-bold shadow-xs gap-1.5 flex items-center cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <>
                  <ClipLoader size={14} color="#ffffff" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <FiShield className="w-4 h-4 stroke-[2.5]" />
                  <span>+ Save Credentials</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="btn-white active:scale-95 px-4 py-2.5 text-xs font-bold gap-1.5 flex items-center cursor-pointer"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </form>

        {/* Important Notes box */}
        <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 text-xs text-amber-900 dark:text-amber-300 space-y-1.5">
          <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-200">
            <span>Important Notes:</span>
          </div>
          <ul className="list-disc pl-4 space-y-1 text-stone-600 dark:text-stone-400">
            <li>Changing your Login ID will update the username you use to log into Maaza Cafe.</li>
            <li>Your session token is refreshed automatically — you will stay logged in seamlessly.</li>
            <li>Make sure to remember your new password; you will need it next time you log in.</li>
          </ul>
        </div>
      </div>

      {/* Cloud Database Storage Meter Card */}
      <div className="luxury-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/50 text-orange-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <FiDatabase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-white">
                Cloud Database Storage Meter
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Live MongoDB Atlas usage out of your 512 MB free tier
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-center">
            {storage && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  storage.connected
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    storage.connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
                <span>{storage.connected ? `Connected (${storage.dbName})` : 'In-Memory Mode'}</span>
              </span>
            )}

            <button
              type="button"
              onClick={loadStorage}
              disabled={loadingStorage}
              className="btn-white px-3 py-1.5 text-xs font-bold gap-1.5 cursor-pointer disabled:opacity-60"
              title="Refresh live storage stats"
            >
              <FiRefreshCw className={`w-3.5 h-3.5 ${loadingStorage ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {loadingStorage && !storage ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            <ClipLoader size={16} color="#ea580c" />
            <span>Checking MongoDB Atlas storage...</span>
          </div>
        ) : storageError ? (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <FiAlertCircle className="w-4 h-4 shrink-0" />
            <span>{storageError}</span>
          </div>
        ) : storage ? (
          <div className="space-y-5">
            {/* Progress Meter */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-stone-700 dark:text-stone-300">
                  Used: <span className="text-orange-600 dark:text-amber-400 tabular-nums">{formatBytes(storage.usedBytes)}</span>
                </span>
                <span className="text-stone-500 dark:text-stone-400 tabular-nums">
                  {storage.usedPercent}% of {formatBytes(storage.limitBytes)}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-subtle)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    storage.usedPercent > 85
                      ? 'bg-rose-600'
                      : storage.usedPercent > 60
                        ? 'bg-amber-500'
                        : 'bg-gradient-to-r from-[#1b6b47] to-[#ea580c]'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(storage.usedBytes > 0 ? 1.5 : 0, storage.usedPercent))}%` }}
                />
              </div>
            </div>

            {/* 3 Stat Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <div className="text-[11px] uppercase tracking-wider font-bold text-stone-500 dark:text-stone-400">
                  Storage Used
                </div>
                <div className="text-xl font-black tabular-nums text-stone-900 dark:text-white mt-1">
                  {formatBytes(storage.usedBytes)}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 tabular-nums">
                  Raw data: {formatBytes(storage.dataBytes)}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <div className="text-[11px] uppercase tracking-wider font-bold text-stone-500 dark:text-stone-400">
                  Free Storage Left
                </div>
                <div className="text-xl font-black tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
                  {formatBytes(storage.remainingBytes)}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  Out of 512.00 MB limit
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                <div className="text-[11px] uppercase tracking-wider font-bold text-stone-500 dark:text-stone-400">
                  Total Saved Records
                </div>
                <div className="text-xl font-black tabular-nums text-orange-600 dark:text-amber-400 mt-1">
                  {storage.totalDocuments}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  Across {storage.collections} collections
                </div>
              </div>
            </div>

            {/* Per-Collection Breakdown */}
            {storage.breakdown && storage.breakdown.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider font-bold text-stone-500 dark:text-stone-400">
                  Records Breakdown
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {storage.breakdown.map((col) => (
                    <div
                      key={col.key}
                      className="px-3 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-center"
                    >
                      <div className="text-base font-black tabular-nums text-stone-900 dark:text-amber-400">
                        {col.count}
                      </div>
                      <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 truncate">
                        {col.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
