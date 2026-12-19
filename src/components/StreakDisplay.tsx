'use client';

import { useState, useEffect } from 'react';
import { getReadingStats, hasReadToday, markReadToday } from '@/lib/store';
import { ReadingStats } from '@/lib/types';

export function StreakDisplay() {
  const [stats, setStats] = useState<ReadingStats | null>(null);
  const [readToday, setReadToday] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStats(getReadingStats());
    setReadToday(hasReadToday());
    setLoading(false);
  }, []);

  const handleMarkRead = () => {
    markReadToday();
    setReadToday(true);
    setStats(getReadingStats());
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6 animate-pulse">
        <div className="h-6 bg-amber-200 dark:bg-amber-800 rounded w-32 mb-4" />
        <div className="h-16 bg-amber-200 dark:bg-amber-800 rounded w-20" />
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6 border border-amber-200 dark:border-amber-800">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-medium text-amber-800 dark:text-amber-300 mb-1">
            Reading Streak 🔥
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-bold text-amber-900 dark:text-amber-100">
              {stats?.currentStreak || 0}
            </span>
            <span className="text-lg text-amber-700 dark:text-amber-400">
              {stats?.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </div>
          {stats && stats.bestStreak > stats.currentStreak && (
            <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
              Best: {stats.bestStreak} days
            </p>
          )}
        </div>

        {!readToday ? (
          <button
            onClick={handleMarkRead}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg transition-colors shadow-sm"
          >
            Log Today
          </button>
        ) : (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-lg">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
            <span className="font-medium">Done!</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function StatsCards() {
  const [stats, setStats] = useState<ReadingStats | null>(null);

  useEffect(() => {
    setStats(getReadingStats());
  }, []);

  const statItems = [
    {
      label: 'Books This Year',
      value: stats?.booksReadThisYear || 0,
      icon: '📚',
    },
    {
      label: 'Total Books',
      value: stats?.totalBooks || 0,
      icon: '📖',
    },
    {
      label: 'Best Streak',
      value: stats?.bestStreak || 0,
      suffix: 'days',
      icon: '🏆',
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {statItems.map((item) => (
        <div
          key={item.label}
          className="bg-white dark:bg-stone-800 rounded-xl p-4 border border-stone-200 dark:border-stone-700 text-center"
        >
          <span className="text-2xl mb-2 block">{item.icon}</span>
          <div className="text-2xl font-bold text-stone-900 dark:text-stone-100">
            {item.value}
            {item.suffix && (
              <span className="text-sm font-normal text-stone-500 ml-1">
                {item.suffix}
              </span>
            )}
          </div>
          <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}
