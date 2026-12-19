'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';

const navItems = [
  { href: '/', label: 'Dashboard', icon: HomeIcon },
  { href: '/library', label: 'Library', icon: BookIcon },
  { href: '/add', label: 'Add Book', icon: PlusIcon },
];

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function NavLink({ href, label, Icon }: { href: string; label: string; Icon: typeof HomeIcon }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        isActive
          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800'
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </Link>
  );
}

function MobileNavLink({ href, label, Icon }: { href: string; label: string; Icon: typeof HomeIcon }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors ${
        isActive
          ? 'text-emerald-700 dark:text-emerald-400'
          : 'text-stone-500 dark:text-stone-400'
      }`}
    >
      <Icon className="w-6 h-6" />
      {label}
    </Link>
  );
}

function NavLinkFallback({ href, label, Icon }: { href: string; label: string; Icon: typeof HomeIcon }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800 transition-colors"
    >
      <Icon className="w-5 h-5" />
      {label}
    </Link>
  );
}

function MobileNavLinkFallback({ href, label, Icon }: { href: string; label: string; Icon: typeof HomeIcon }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium text-stone-500 dark:text-stone-400 transition-colors"
    >
      <Icon className="w-6 h-6" />
      {label}
    </Link>
  );
}

export function Navigation() {
  const { user } = useAuth();

  return (
    <nav className="bg-stone-50 dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">📚</span>
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                Reading Tracker
              </span>
            </Link>
            
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Suspense
                  key={item.href}
                  fallback={<NavLinkFallback href={item.href} label={item.label} Icon={item.icon} />}
                >
                  <NavLink href={item.href} label={item.label} Icon={item.icon} />
                </Suspense>
              ))}
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-stone-600 dark:text-stone-400 hidden sm:block">
                {user.name}
              </span>
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-medium">
                {user.name.charAt(0)}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="md:hidden border-t border-stone-200 dark:border-stone-800">
        <div className="flex justify-around py-2">
          {navItems.map((item) => (
            <Suspense
              key={item.href}
              fallback={<MobileNavLinkFallback href={item.href} label={item.label} Icon={item.icon} />}
            >
              <MobileNavLink href={item.href} label={item.label} Icon={item.icon} />
            </Suspense>
          ))}
        </div>
      </div>
    </nav>
  );
}
