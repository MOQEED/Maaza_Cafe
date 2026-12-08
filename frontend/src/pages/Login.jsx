import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiCoffee, FiLogIn, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import { ClipLoader } from 'react-spinners';
import { useAuth } from '../context/useAuth';
import Tilt3DCard from '../components/Tilt3DCard';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const result = await login(username, password);
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setErrorMessage(result.message || 'Invalid username or password.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDefault = () => {
    setUsername('admin');
    setPassword('admin123');
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-10 py-8 sm:py-12 min-h-[82vh] flex items-center justify-center animate-fade-in">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-amber-500/25 shadow-[0_24px_60px_-15px_rgba(32,20,12,0.38)] bg-[var(--bg-card)]">
        {/* Left Cinematic Cafe Showcase Panel */}
        <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 text-white bg-[#1a110b]">
          <img
            src="/cafe-hero.jpg"
            alt="Maaza Cafe Lounge"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#120b07] via-[#1c110b]/70 to-[#140c08]/80" />

          <div className="relative z-10 flex items-center gap-2.5">
            <span className="font-script text-2xl text-amber-400">
              Maaza Cafe
            </span>
          </div>

          <div className="relative z-10 space-y-4">
            <h1 className="font-display text-4xl font-bold leading-tight text-white">
              Crafted for Every <span className="italic text-amber-400">Brew</span> &amp; Every Bill
            </h1>
            <p className="text-sm text-stone-300 leading-relaxed">
              Sign in to unlock protected manager financial ledgers, archived billing statements, monthly exports, and cafe security settings.
            </p>
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md text-center">
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">Spending</div>
                <div className="text-[11px] text-stone-300 mt-0.5">Expenses</div>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md text-center">
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">Archives</div>
                <div className="text-[11px] text-stone-300 mt-0.5">Monthly PDF</div>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md text-center">
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">Security</div>
                <div className="text-[11px] text-stone-300 mt-0.5">Credentials</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Luxury Login Card */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex items-center justify-center">
          <Tilt3DCard className="w-full max-w-[390px] rounded-2xl" maxTilt={3}>
            <div className="space-y-6">
              {/* Coffee Cup in Luxury Espresso Medallion */}
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3b2517] via-[#26170e] to-[#140b06] text-amber-200 flex items-center justify-center shadow-[0_10px_24px_rgba(45,28,16,0.3)] border border-amber-500/40">
                  <div className="absolute -top-1.5 left-4 flex gap-1 pointer-events-none">
                    <span className="w-1 h-3 bg-amber-300 rounded-full steam-element" />
                    <span className="w-1 h-4 bg-amber-200 rounded-full steam-element" />
                    <span className="w-1 h-3 bg-amber-400 rounded-full steam-element" />
                  </div>
                  <FiCoffee className="w-8 h-8 text-amber-300" />
                </div>
                <h2 className="font-display text-3xl font-bold text-stone-900 dark:text-amber-50 pt-1 tracking-tight">
                  Maaza Cafe
                </h2>
                <p className="text-[11px] uppercase tracking-[0.16em] text-orange-600 dark:text-amber-400 font-bold">
                  Manager Operations Portal
                </p>
              </div>

              {/* Error notification */}
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                  <FiAlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="form-input-box"
                    placeholder="e.g. admin"
                    autoFocus
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="form-input-box pr-10"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition-colors cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3 rounded-xl btn-green justify-center text-sm font-bold shadow-md transition-all active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <ClipLoader size={16} color="#ffffff" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <FiLogIn className="w-4 h-4 text-amber-200" />
                      <span>Sign In</span>
                    </>
                  )}
                </button>
              </form>

              {/* Default Credential helper */}
              <div className="text-center pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={fillDefault}
                  className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 hover:underline transition-colors font-semibold cursor-pointer"
                >
                  ✨ Click here to auto-fill default admin credentials
                </button>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </div>
    </div>
  );
}
