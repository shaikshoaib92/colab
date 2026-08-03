import { Hash } from 'lucide-react';
import { PaneEmptyState } from '@/components/layout/PaneEmptyState';

export const ChannelsPage = () => {
  return (
    <div className="h-full">
      <PaneEmptyState
        icon={Hash}
        title="Channels"
        description="Channels are coming soon. They'll let your team organize conversations by topic."
      />
    </div>
  );
};
