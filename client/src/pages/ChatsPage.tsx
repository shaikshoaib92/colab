import { useParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { PaneLayout } from '@/components/layout/PaneLayout';
import { ChatsSidebar } from '@/components/layout/ChatsSidebar';
import { PaneEmptyState } from '@/components/layout/PaneEmptyState';
import { ChatPane } from '@/components/layout/ChatPane';

export const ChatsPage = () => {
  return (
    <PaneLayout sidebar={<ChatsSidebar />}>
      <RouteContent />
    </PaneLayout>
  );
};

const RouteContent = () => {
  const { chatId } = useParams();
  if (chatId) {
    return <ChatPane chatId={chatId} />;
  }
  return (
    <PaneEmptyState
      icon={MessageSquare}
      title="Select a conversation"
      description="Pick a conversation from the list to open it."
    />
  );
};
