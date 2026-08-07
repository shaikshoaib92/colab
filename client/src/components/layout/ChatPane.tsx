import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Hash, MessageSquare, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useChats, chatsKeys } from '@/hooks/useChats';
import { useMessages } from '@/hooks/useMessages';
import { api } from '@/services/api';
import { socket } from '@/lib/sockets';
import { setActiveRoomId } from '@/lib/presence';
import {
  getPendingChat,
  removePendingChat,
  type PendingChatInfo,
} from '@/lib/pendingChats';
import { PaneEmptyState } from '@/components/layout/PaneEmptyState';
import { UserAvatar } from '@/components/UserAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { Message, SendMessagePayload } from '@/types';

export const ChatPane = ({ chatId }: { chatId: string }) => {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const { data: chats } = useChats();
  const { data: history, isLoading: historyLoading } = useMessages(chatId);
  const chat = chats?.find((c) => c.id === chatId);

  const [pendingInfo, setPendingInfo] = useState<PendingChatInfo | null>(() =>
    getPendingChat(chatId),
  );
  const [live, setLive] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveRoomId(chatId);
    socket.connect();
    const onConnect = () => socket.emit('joinRoom', chatId);
    if (socket.connected) {
      socket.emit('joinRoom', chatId);
    } else {
      socket.once('connect', onConnect);
    }

    const onNewMessage = (message: Message) => {
      if (message.chatId !== chatId) return;
      setLive((prev) =>
        prev.some((m) => m.id === message.id) ? prev : [...prev, message],
      );
    };

    socket.on('newMessage', onNewMessage);
    return () => {
      socket.off('connect', onConnect);
      socket.emit('leaveRoom');
      socket.off('newMessage', onNewMessage);
      setActiveRoomId(null);
    };
  }, [chatId]);

  useEffect(() => {
    if (pendingInfo && chats?.some((c) => c.id === chatId)) {
      removePendingChat(chatId);
      setPendingInfo(null);
    }
  }, [chats, chatId, pendingInfo]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [live.length, history?.length]);

  const messages = useMemo(() => {
    const byId = new Map<string, Message>();
    for (const message of [...live, ...(history ?? [])]) {
      byId.set(message.id, message);
    }
    return [...byId.values()].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );
  }, [live, history]);

  const otherUser =
    chat?.type === 'direct'
      ? chat.chatUsers.find((cu) => cu.userId !== currentUser?.id)?.user
      : null;

  const displayName = chat
    ? chat.type === 'group'
      ? (chat.name ?? 'Group chat')
      : (otherUser
          ? `${otherUser.firstName} ${otherUser.lastName}`
          : 'Direct chat')
    : (pendingInfo?.otherName ?? 'Conversation');

  const subtitle = chat
    ? chat.type === 'group'
      ? 'Group chat'
      : 'Direct chat'
    : 'Direct chat';

  const avatarUser = otherUser
    ? otherUser
    : pendingInfo
      ? {
          firstName: pendingInfo.otherName.split(' ')[0] ?? '',
          lastName:
            pendingInfo.otherName.split(' ').slice(1).join(' ') ?? '',
          profile: null,
        }
      : null;

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || !currentUser || sending) return;

    setSending(true);
    try {
      if (pendingInfo) {
        await api.createChat({
          id: chatId,
          type: 'direct',
          createdBy: currentUser.id,
          userIds: [pendingInfo.otherUserId],
        });
        await queryClient.invalidateQueries({ queryKey: chatsKeys.mine });
      }

      const payload: SendMessagePayload = {
        chatId,
        senderId: currentUser.id,
        text,
      };
      socket.emit('sendMessage', payload);
      setDraft('');
    } catch (error) {
      console.error('Failed to create conversation', error);
    } finally {
      setSending(false);
    }
  };

  if (!chat && !pendingInfo) {
    return (
      <PaneEmptyState
        icon={MessageSquare}
        title="Conversation not found"
        description="This conversation could not be loaded."
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b border-border px-6 py-4">
        {avatarUser ? (
          <UserAvatar user={avatarUser} />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Hash className="size-4" />
          </span>
        )}
        <div>
          <h1 className="text-sm font-semibold">{displayName}</h1>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-6 py-4">
        {historyLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-2/3" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <MessageSquare className="size-6" />
            </span>
            <h2 className="text-base font-semibold">No messages yet</h2>
            <p className="max-w-xs text-sm text-muted-foreground">
              Say hello to start the conversation.
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwn = message.senderId === currentUser?.id;
            return (
              <div
                key={message.id}
                className={cn(
                  'flex',
                  isOwn ? 'justify-end' : 'justify-start',
                )}
              >
                <div
                  className={cn(
                    'max-w-[75%] rounded-2xl px-3.5 py-2 text-sm',
                    isOwn
                      ? 'rounded-br-sm bg-primary text-primary-foreground'
                      : 'rounded-bl-sm bg-muted',
                  )}
                >
                  {message.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <footer className="border-t border-border p-4">
        <div className="flex items-center gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Type a message…"
            disabled={sending}
            aria-label="Message"
          />
          <Button
            onClick={handleSend}
            disabled={!draft.trim() || sending}
            aria-label="Send message"
          >
            <Send />
          </Button>
        </div>
      </footer>
    </div>
  );
};
