'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Home', icon: HomeIcon },
  { href: '/library', label: 'Library', icon: BookIcon },
  { href: '/people', label: 'People', icon: PeopleIcon },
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

function PeopleIcon({ active }: { active?: boolean }) {
  return (
    <svg className="w-6 h-6" fill={active ? 'currentColor' : 'none'} viewBox="0 0 24 24" strokeWidth={active ? 0 : 1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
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
      className={`
        relative flex flex-col items-center justify-center gap-1 py-3 px-3 min-w-0 flex-1
        transition-all duration-300 ease-out
        ${isActive ? 'text-sage' : 'text-muted hover:text-ink dark:hover:text-cream'}
      `}
    >
      <Icon active={isActive} />
      <span className="text-[10px] font-medium tracking-wide">{label}</span>
      {isActive && (
        <span className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-sage" />
      )}
    </Link>
  );
}

function NavLinkFallback({ href, label, Icon }: { href: string; label: string; Icon: typeof HomeIcon }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center justify-center gap-1 py-3 px-3 min-w-0 flex-1 text-muted"
    >
      <Icon />
      <span className="text-[10px] font-medium tracking-wide">{label}</span>
    </Link>
  );
}

export function Navigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="mx-auto max-w-[420px] px-6 pb-6 pointer-events-auto">
        <div 
          className="
            flex items-center justify-around
            bg-[var(--bg-elevated)]/90 backdrop-blur-xl backdrop-saturate-150
            rounded-2xl
            border border-[var(--border)]
            shadow-elevated
          "
        >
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
