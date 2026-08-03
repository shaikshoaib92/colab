import { useParams } from 'react-router-dom';
import { Users } from 'lucide-react';
import { PaneLayout } from '@/components/layout/PaneLayout';
import { UsersSidebar } from '@/components/layout/UsersSidebar';
import { PaneEmptyState } from '@/components/layout/PaneEmptyState';
import { UserProfilePane } from '@/components/layout/UserProfilePane';

export const UsersPage = () => {
  return (
    <PaneLayout sidebar={<UsersSidebar />}>
      <RouteContent />
    </PaneLayout>
  );
};

const RouteContent = () => {
  const { userId } = useParams();
  if (userId) {
    return <UserProfilePane userId={userId} />;
  }
  return (
    <PaneEmptyState
      icon={Users}
      title="Select a user"
      description="Choose a person from the list to view their profile."
    />
  );
};
