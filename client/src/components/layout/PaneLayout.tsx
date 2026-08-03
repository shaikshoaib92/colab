import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PaneLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
  sidebarClassName?: string;
}

export const PaneLayout = ({
  sidebar,
  children,
  sidebarClassName,
}: PaneLayoutProps) => {
  return (
    <div className="flex h-full">
      <aside
        className={cn(
          'flex w-80 shrink-0 flex-col overflow-hidden border-r border-border bg-card',
          sidebarClassName,
        )}
      >
        {sidebar}
      </aside>
      <section className="flex-1 overflow-hidden bg-background">
        {children}
      </section>
    </div>
  );
};
