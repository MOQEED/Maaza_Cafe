import React from 'react';

/**
 * Clean Editorial Page Hero Banner
 * Matches the restrained luxury look: dark photography backdrop, script eyebrow, bold title, quote, and stat pill.
 */
export default function PageHeroBanner({
  title,
  subtitle,
  icon: Icon,
  badgeText = 'Maaza Cafe',
  image = '/cafe-hero.jpg',
  rightStatLabel = null,
  rightStatValue = null,
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 shadow-[0_14px_34px_-12px_rgba(26,18,12,0.35)] bg-[#17100b] text-white">
      <img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#140d09]/95 via-[#1c130d]/85 to-[#140d09]/65" />

      <div className="relative z-10 px-6 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {Icon && (
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#ea580c] text-white flex items-center justify-center shadow-lg shrink-0">
              <Icon className="w-6 h-6 stroke-[2.2]" />
            </div>
          )}

          <div>
            <div className="font-script text-xl sm:text-2xl text-amber-400 leading-none mb-1">
              {badgeText}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-stone-300 font-medium mt-1">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {rightStatValue !== null && (
          <div className="w-full sm:w-auto px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 flex sm:block items-center justify-between sm:text-right shrink-0">
            <div className="text-[10px] uppercase tracking-[0.14em] font-bold text-amber-300">
              {rightStatLabel}
            </div>
            <div className="text-lg sm:text-2xl font-black tabular-nums text-white sm:mt-0.5">
              {rightStatValue}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
