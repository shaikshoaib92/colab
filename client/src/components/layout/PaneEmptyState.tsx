import type { LucideIcon } from 'lucide-react';
import { MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaneEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  className?: string;
}

export const PaneEmptyState = ({
  icon: Icon = MessageSquare,
  title,
  description,
  className,
}: PaneEmptyStateProps) => {
  return (
    <div
      className={cn(
        'flex h-full flex-col items-center justify-center gap-3 px-8 text-center',
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-6" />
      </span>
      <h2 className="text-base font-semibold">{title}</h2>
      {description ? (
        <p className="max-w-xs text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
};
