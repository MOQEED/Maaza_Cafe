import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCalendar,
  FiClock,
  FiShoppingCart,
  FiCreditCard,
  FiFileText,
  FiArchive,
  FiArrowRight,
  FiBookOpen,
} from 'react-icons/fi';
import { SyncLoader } from 'react-spinners';
import { fetchDashboardStats } from '../services/api';
import { useAuth } from '../context/useAuth';
import CafeScene3D from '../components/CafeScene3D';
import Tilt3DCard from '../components/Tilt3DCard';

export default function Dashboard() {
  const { isAuth } = useAuth();
  const [stats, setStats] = useState({
    dailyItemsCount: 0,
    spendingTotal: 0,
    todaySpendingTotal: 0,
    todayBillsCount: 0,
    todayBillsTotal: 0,
    todayItemsTotal: 0,
    billsHistoryCount: 0,
    billsHistoryTotal: 0,
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await fetchDashboardStats();
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const dayName = currentTime.toLocaleDateString('en-US', { weekday: 'long' });
  const dateFormatted = currentTime.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = currentTime
    .toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
    .toLowerCase();

  const todayDailyTotal = stats.todayItemsTotal || 0;
  const todayBillsSum = stats.todayBillsTotal || stats.todayHistBillsTotal || 0;
  const todayHistBillsSum = stats.todayHistBillsTotal ?? stats.billsHistoryTotal ?? 0;
  const todaySpendingSum = stats.todaySpendingTotal || 0;

  const summaryCards = [
    {
      to: '/daily-items',
      title: 'Daily Items Bought',
      subtitle: 'Fresh kitchen stock & supplies',
      amount: `₹${todayDailyTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      icon: FiShoppingCart,
      actionText: 'Open Inventory',
    },
    {
      to: '/spending',
      title: 'Spending Money',
      subtitle: 'Verified vendor expenses',
      amount: isAuth
        ? `₹${todaySpendingSum.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
        : '••••••',
      icon: FiCreditCard,
      actionText: 'View Ledger',
    },
    {
      to: '/today-bill',
      title: "Today's Bill",
      subtitle: 'Active counter billing register',
      amount: `₹${todayBillsSum.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      icon: FiFileText,
      actionText: 'Create Bill',
    },
    {
      to: '/bills-history',
      title: 'Bills History',
      subtitle: 'Archived monthly statements',
      amount: isAuth
        ? `₹${todayHistBillsSum.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
        : '••••••',
      icon: FiArchive,
      actionText: 'View Archive',
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* SECTION 1: FULL-BLEED EDITORIAL HERO (Inspired by The Paladar + 3D Espresso Scene) */}
      <section className="relative overflow-hidden bg-[#120c08] text-white border-b border-amber-500/20">
        <img
          src="/cafe-hero.jpg"
          alt="Maaza Cafe Lounge"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#120c08]/95 via-[#18100b]/82 to-[#120c08]/75" />

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 py-8 sm:py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Hero Copy & Clean CTAs */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <p className="font-script text-3xl sm:text-4xl text-amber-400 leading-none">
              Welcome to Maaza Cafe
            </p>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-white leading-[1.1]">
              Crafted Coffee, Seamless Operations
            </h1>

            <p className="text-sm sm:text-base text-stone-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Great coffee begins with precision — effortless counter billing, fresh daily stock tracking, and crystal-clear financial ledgers.
            </p>

            {/* Dual Buttons (Solid Burnt Orange + Crisp Outline like The Paladar) */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Link
                to="/today-bill"
                className="px-6 py-3 rounded-md bg-[#ea580c] hover:bg-[#c2410c] text-white text-xs font-bold uppercase tracking-[0.12em] shadow-lg transition-all active:scale-95"
              >
                Today&apos;s Bill
              </Link>
              <Link
                to="/daily-items"
                className="px-6 py-3 rounded-md border border-white/75 hover:bg-white hover:text-stone-950 text-white text-xs font-bold uppercase tracking-[0.12em] transition-all active:scale-95"
              >
                Daily Items
              </Link>
            </div>

            {/* Clean Date & Live Clock Strip */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-3 text-xs text-stone-300 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <FiCalendar className="w-3.5 h-3.5 text-amber-400" />
                {dayName}, {dateFormatted}
              </span>
              <span className="text-stone-600">•</span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <FiClock className="w-3.5 h-3.5 text-amber-400" />
                {formattedTime}
              </span>
              {loading && (
                <>
                  <span className="text-stone-600">•</span>
                  <span className="inline-flex items-center gap-2 text-amber-300">
                    <SyncLoader size={4} color="#fbbf24" />
                    Syncing
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Right Interactive 3D Espresso Centerpiece */}
          <div className="lg:col-span-5">
            <CafeScene3D />
          </div>
        </div>
      </section>

      {/* SECTION 2: 4 CLEAN ALIGNED 3D SUMMARY CARDS (Inspired by GoodFood) */}
      <section className="w-full px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-1.5">
          <p className="font-script text-2xl sm:text-3xl text-orange-600 dark:text-amber-400 leading-none">
            Live Overview
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Today&apos;s Cafe Summary
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Tilt3DCard key={card.to} className="h-full rounded-2xl" maxTilt={5}>
                <Link
                  to={card.to}
                  className="luxury-stat-card h-full p-6 flex flex-col items-center text-center justify-between space-y-5 group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-orange-50 dark:bg-amber-950/50 border border-orange-200/80 dark:border-amber-700/40 text-orange-600 dark:text-amber-400 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <Icon className="w-6 h-6 stroke-[1.9]" />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-bold text-base text-stone-900 dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {card.subtitle}
                    </p>
                  </div>

                  <div className="w-full pt-4 border-t border-[var(--border-subtle)] space-y-2">
                    <div className="text-2xl font-black tabular-nums text-stone-900 dark:text-amber-400">
                      {card.amount}
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-amber-300 group-hover:translate-x-0.5 transition-transform">
                      <span>{card.actionText}</span>
                      <FiArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Link>
              </Tilt3DCard>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: EDITORIAL STORYTELLING BAND 1 — COUNTER BILLING (Artisan Latte Photo) */}
      <section className="bg-[var(--bg-subtle)] border-y border-[var(--border-subtle)] py-14 sm:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <Tilt3DCard className="rounded-2xl overflow-hidden shadow-xl" maxTilt={4}>
              <img
                src="/artisan-latte.jpg"
                alt="Barista pouring latte art at counter"
                className="w-full h-[220px] sm:h-[300px] lg:h-[340px] object-cover object-center"
              />
            </Tilt3DCard>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="font-script text-2xl sm:text-3xl text-orange-600 dark:text-amber-400 leading-none">
              Counter Service
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              Today&apos;s Bill &amp; Thermal Receipts
            </h2>
            <blockquote className="font-display italic text-lg sm:text-xl text-stone-700 dark:text-amber-200/90 border-l-2 border-orange-500 pl-4 py-0.5">
              &ldquo;Every cup served with warmth deserves an effortless, accurate bill.&rdquo;
            </blockquote>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Log customer orders in seconds, automatically calculate daily counter revenue, and print crisp 58mm or 80mm thermal receipts from any phone, tablet, or desktop.
            </p>
            <div className="pt-2">
              <Link to="/today-bill" className="btn-amber">
                <span>Open Today&apos;s Bill</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: EDITORIAL STORYTELLING BAND 2 — DAILY INVENTORY (Bakery & Stock Photo) */}
      <section className="py-14 sm:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 space-y-4">
            <p className="font-script text-2xl sm:text-3xl text-orange-600 dark:text-amber-400 leading-none">
              Kitchen &amp; Bakery
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              Daily Items &amp; Fresh Stock
            </h2>
            <blockquote className="font-display italic text-lg sm:text-xl text-stone-700 dark:text-amber-200/90 border-l-2 border-orange-500 pl-4 py-0.5">
              &ldquo;Quality in every cup begins with fresh ingredients accounted for each morning.&rdquo;
            </blockquote>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Keep clear records of coffee beans, dairy, fresh croissants, and kitchen essentials with quantity totals, supplier receipts, and instant date filtering.
            </p>
            <div className="pt-2">
              <Link to="/daily-items" className="btn-amber">
                <span>Manage Daily Items</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <Tilt3DCard className="rounded-2xl overflow-hidden shadow-xl" maxTilt={4}>
              <img
                src="/luxury-pastries.jpg"
                alt="Fresh croissants and pastries on brass and walnut tray"
                className="w-full h-[220px] sm:h-[300px] lg:h-[340px] object-cover object-center"
              />
            </Tilt3DCard>
          </div>
        </div>
      </section>

      {/* SECTION 5: EDITORIAL STORYTELLING BAND 3 — FINANCIAL LEDGER & SHIFT NOTES (Cafe Ledger Photo) */}
      <section className="bg-[var(--bg-subtle)] border-t border-[var(--border-subtle)] py-14 sm:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <Tilt3DCard className="rounded-2xl overflow-hidden shadow-xl" maxTilt={4}>
              <img
                src="/cafe-ledger.jpg"
                alt="Cafe manager ledger notebook, brass pen, and espresso"
                className="w-full h-[220px] sm:h-[300px] lg:h-[340px] object-cover object-center"
              />
            </Tilt3DCard>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="font-script text-2xl sm:text-3xl text-orange-600 dark:text-amber-400 leading-none">
              Management &amp; Handover
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              Spending Ledger, Archives &amp; Notes
            </h2>
            <blockquote className="font-display italic text-lg sm:text-xl text-stone-700 dark:text-amber-200/90 border-l-2 border-orange-500 pl-4 py-0.5">
              &ldquo;True craftsmanship is measured in both flavor and transparent books.&rdquo;
            </blockquote>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Review protected expense ledgers, inspect full edit histories, export monthly PDF statements, and coordinate team handovers through daily shift notes.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/spending" className="btn-amber">
                <span>Spending Ledger</span>
                <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/notes" className="btn-white">
                <FiBookOpen className="w-4 h-4 text-orange-600" />
                <span>Shift Notes</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
