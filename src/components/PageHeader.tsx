import { ReactNode } from 'react';

export function PageHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-4 min-h-9 animate-fade-up">
      <h1 className="font-display text-3xl leading-none text-ink dark:text-cream">
        {title}
      </h1>
      {action ? <div className="shrink-0 flex items-center">{action}</div> : null}
    </header>
  );
}
