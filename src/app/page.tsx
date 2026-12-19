'use client';

import { StreakDisplay, StatsCards } from '@/components/StreakDisplay';
import { CurrentlyReading } from '@/components/CurrentlyReading';
import { useAuth } from '@/lib/auth';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
          Welcome back{user?.name ? `, ${user.name}` : ''}!
        </h1>
        <p className="text-stone-600 dark:text-stone-400 mt-1">
          Track your reading progress and build your streak.
        </p>
      </div>

      <div className="space-y-8">
        <StreakDisplay />
        <StatsCards />
        <CurrentlyReading />
      </div>
    </div>
  );
}
