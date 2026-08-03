import { Users } from 'lucide-react';
import { PaneEmptyState } from '@/components/layout/PaneEmptyState';
import { UserAvatar } from '@/components/UserAvatar';
import { useUsers } from '@/hooks/useUsers';
import { useEffect } from 'react';
import { socket } from '@/lib/sockets';

export const UserProfilePane = ({ userId }: { userId: string }) => {
  const { users } = useUsers('');
  const user = users.find((u) => u.id === userId);
  useEffect(() => {
    //TODO: cleanup
    console.log("ChatPane mounted");
    socket.connect();
    socket.emit("joinRoom", "test");
  if(!socket.connected) {
    socket.once("connect", () => {
      socket.emit("joinRoom", "test");
    });
  }
  }, []);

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
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Conversations with this user are not available yet.
        </p>
      </div>
    </div>
  );
};
