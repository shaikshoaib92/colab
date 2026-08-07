import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Hash, LogOut, MessageSquare, Users } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLogout } from '@/hooks/useAuth';
import { usePresenceHeartbeat } from '@/hooks/usePresenceHeartbeat';
import { chatsKeys } from '@/hooks/useChats';
import { socket } from '@/lib/sockets';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/toast';
import type { Chat, NotificationPayload } from '@/types';
import { UserAvatar } from '@/components/UserAvatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const NAV_ITEMS = [
  { label: 'Users', to: '/users', icon: Users },
  { label: 'Chats', to: '/chats', icon: MessageSquare },
  { label: 'Channels', to: '/channels', icon: Hash },
];

const BrandMark = () => (
  <svg width="22" height="22" viewBox="0 0 26 26" fill="none" aria-hidden>
    <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <rect x="13" y="13" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" className="text-muted-foreground" />
  </svg>
);

const UserMenu = () => {
  const { user } = useAuth();
  const logoutMutation = useLogout();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex size-9 items-center justify-center rounded-full outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Account menu"
            >
              <UserAvatar user={user} />
            </button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="right">Account</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" side="right" sideOffset={8}>
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span>
            {user.firstName} {user.lastName}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={handleLogout}
          disabled={logoutMutation.isPending}
        >
          <LogOut />
          {logoutMutation.isPending ? 'Signing out…' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const WorkspaceLayout = () => {
  const queryClient = useQueryClient();
  usePresenceHeartbeat();

  useEffect(() => {
    const onChatsUpdated = (data: { chatId: string }) => {
      const cached = queryClient.getQueryData<Chat[]>(chatsKeys.mine);
      if (cached?.some((c) => c.id === data.chatId)) return;
      queryClient.invalidateQueries({ queryKey: chatsKeys.mine });
    };
    const onNotification = (notification: NotificationPayload) => {
      toast({
        title: notification.senderName,
        description: notification.preview,
      });
    };
    socket.on('chatsUpdated', onChatsUpdated);
    socket.on('notification', onNotification);
    return () => {
      socket.off('chatsUpdated', onChatsUpdated);
      socket.off('notification', onNotification);
    };
  }, [queryClient]);

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-background text-foreground">
        <aside className="flex w-14 shrink-0 flex-col items-center border-r border-border bg-card py-3">
          <NavLink
            to="/users"
            className="mb-4 flex size-9 items-center justify-center rounded-lg text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Colab home"
          >
            <BrandMark />
          </NavLink>

          <nav className="flex flex-1 flex-col items-center gap-1.5"          >
            {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
              <Tooltip key={to}>
                <TooltipTrigger asChild>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        'flex size-9 items-center justify-center rounded-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )
                    }
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Icon className="size-5" />
 ̰                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right">{label}</TooltipContent>
              </Tooltip>
            ))}
          </nav>

          <div className="mt-4">
            <UserMenu />
          </div>
        </aside>

        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </TooltipProvider>
  );
};
