'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Home', icon: HomeIcon },
  { href: '/library', label: 'Books', icon: BookIcon },
  { href: '/add', label: 'Add', icon: PlusIcon },
];

function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg className="w-6 h-6" fill={active ? 'currentColor' : 'none'} viewBox="0 0 24 24" strokeWidth={active ? 0 : 1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

function BookIcon({ active }: { active?: boolean }) {
  return (
    <svg className="w-6 h-6" fill={active ? 'currentColor' : 'none'} viewBox="0 0 24 24" strokeWidth={active ? 0 : 1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

function PlusIcon({ active }: { active?: boolean }) {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={active ? 2.5 : 1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function NavLink({ href, label, Icon }: { href: string; label: string; Icon: typeof HomeIcon }) {
  const pathname = usePathname();
  const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex flex-col items-center justify-center gap-0.5 py-2 px-4 min-w-[64px] rounded-xl transition-colors ${
        isActive
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-stone-400 dark:text-stone-500'
      }`}
    >
      <Icon active={isActive} />
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}

function NavLinkFallback({ href, label, Icon }: { href: string; label: string; Icon: typeof HomeIcon }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center justify-center gap-0.5 py-2 px-4 min-w-[64px] rounded-xl text-stone-400 dark:text-stone-500"
    >
      <Icon />
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}

export function Navigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-md px-4 pb-safe">
        <div className="flex items-center justify-around bg-white/80 dark:bg-stone-900/80 backdrop-blur-xl rounded-2xl shadow-lg shadow-stone-900/5 dark:shadow-stone-900/50 border border-stone-200/50 dark:border-stone-800/50 mb-4">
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
    </nav>
  );
}
