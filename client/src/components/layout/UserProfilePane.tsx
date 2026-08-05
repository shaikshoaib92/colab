import { MessageSquare, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PaneEmptyState } from '@/components/layout/PaneEmptyState';
import { UserAvatar } from '@/components/UserAvatar';
import { useUsers } from '@/hooks/useUsers';
import { useAuth } from '@/context/AuthContext';
import { useChats } from '@/hooks/useChats';
import { registerPendingChat } from '@/lib/pendingChats';
import { Button } from '@/components/ui/button';

export const UserProfilePane = ({ userId }: { userId: string }) => {
  const { users } = useUsers('');
  const { user: currentUser } = useAuth();
  const { data: chats } = useChats();
  const navigate = useNavigate();
  const user = users.find((u) => u.id === userId);

  const handleStartChat = () => {
    if (!currentUser || !user) return;

    const existing = chats?.find(
      (chat) =>
        chat.type === 'direct' &&
        chat.chatUsers.some((cu) => cu.userId === currentUser.id) &&
        chat.chatUsers.some((cu) => cu.userId === user.id),
    );

    if (existing) {
      navigate(`/chats/${existing.id}`);
      return;
    }

    const chatId = crypto.randomUUID();
    registerPendingChat(chatId, {
      otherUserId: user.id,
      otherName: `${user.firstName} ${user.lastName}`.trim(),
    });
    navigate(`/chats/${chatId}`);
  };

  if (!user) {
    return (
      <PaneEmptyState
        icon={Users}
        title="User not found"
        description="This user could not be loaded. Try searching for them in the sidebar."
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-border px-6 py-4">
        <h1 className="text-sm font-semibold">Profile</h1>
      </header>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex flex-col items-center gap-4 py-10">
          <UserAvatar user={user} size="lg" />
          <div className="text-center">
            <h2 className="text-lg font-semibold">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {user.email ?? 'No email on file'}
            </p>
          </div>
        </div>
        {currentUser?.id !== user.id && (
          <div className="flex justify-center">
            <Button onClick={handleStartChat}>
              <MessageSquare />
              Message
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
