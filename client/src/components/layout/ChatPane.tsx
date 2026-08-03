import { Hash, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useChats } from '@/hooks/useChats';
import { PaneEmptyState } from '@/components/layout/PaneEmptyState';
import { UserAvatar } from '@/components/UserAvatar';

export const ChatPane = ({ chatId }: { chatId: string }) => {
  const { user: currentUser } = useAuth();
  const { data: chats } = useChats();
  const chat = chats?.find((c) => c.id === chatId);

  const displayName = chat
    ? chat.type === 'group'
      ? (chat.name ?? 'Group chat')
      : (chat.chatUsers.find((cu) => cu.userId !== currentUser?.id)?.user
          .firstName ?? 'Direct chat')
    : 'Conversation';

  if (!chat) {
    return (
      <PaneEmptyState
        icon={MessageSquare}
        title="Conversation not found"
        description="This conversation could not be loaded."
      />
    );
  }

  const otherUser =
    chat.type === 'direct'
      ? chat.chatUsers.find((cu) => cu.userId !== currentUser?.id)?.user
      : null;

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-border px-6 py-4">
        {otherUser ? (
          <UserAvatar user={otherUser} />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Hash className="size-4" />
          </span>
        )}
        <div>
          <h1 className="text-sm font-semibold">{displayName}</h1>
          <p className="text-xs text-muted-foreground">
            {chat.type === 'group' ? 'Group chat' : 'Direct chat'}
          </p>
        </div>
      </header>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <MessageSquare className="size-6" />
        </span>
        <h2 className="text-base font-semibold">No messages yet</h2>
        <p className="max-w-xs text-sm text-muted-foreground">
          Messages for this conversation are not available yet.
        </p>
      </div>
    </div>
  );
};
