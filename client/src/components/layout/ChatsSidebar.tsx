import { NavLink } from 'react-router-dom';
import { Hash } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useChats } from '@/hooks/useChats';
import { UserAvatar } from '@/components/UserAvatar';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Chat } from '@/types';

interface ChatDisplay {
  name: string;
  otherUser: { firstName: string; lastName: string; profile: string | null } | null;
}

const getChatDisplay = (chat: Chat, currentUserId: string): ChatDisplay => {
  if (chat.type === 'group') {
    return { name: chat.name ?? 'Group chat', otherUser: null };
  }
  const other = chat.chatUsers.find((cu) => cu.userId !== currentUserId)?.user ?? null;
  return {
    name: other ? `${other.firstName} ${other.lastName}` : 'Direct chat',
    otherUser: other,
  };
};

export const ChatsSidebar = () => {
  const { user: currentUser } = useAuth();
  const { data: chats, isLoading } = useChats();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <h2 className="px-1 text-sm font-semibold">Chats</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : !chats?.length ? (
          <p className="p-4 text-sm text-muted-foreground">
            No conversations yet. Start one from the Users section.
          </p>
        ) : (
          <ul>
            {chats.map((chat) => {
              const display = getChatDisplay(chat, currentUser?.id ?? '');
              return (
                <li key={chat.id}>
                  <NavLink
                    to={`/chats/${chat.id}`}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2.5 transition-colors',
                        isActive ? 'bg-accent' : 'hover:bg-muted/50',
                      )
                    }
                  >
                    {display.otherUser ? (
                      <UserAvatar user={display.otherUser} />
                    ) : (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Hash className="size-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{display.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {chat.type === 'group' ? 'Group chat' : 'Direct chat'}
                      </p>
                    </div>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
