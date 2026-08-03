import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface UserAvatarProps {
  user: { firstName: string; lastName: string; profile?: string | null };
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

const getInitials = (firstName: string, lastName: string): string =>
  `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.trim().toUpperCase();

export const UserAvatar = ({
  user,
  size = 'default',
  className,
}: UserAvatarProps) => {
  const fullName = `${user.firstName} ${user.lastName}`.trim();
  const initials = getInitials(user.firstName, user.lastName);

  return (
    <Avatar size={size} className={cn('shrink-0', className)}>
      {user.profile ? (
        <AvatarImage src={user.profile} alt={fullName} />
      ) : null}
      <AvatarFallback>{initials || '?'}</AvatarFallback>
    </Avatar>
  );
};
