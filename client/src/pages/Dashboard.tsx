import { useAuth } from '../context/AuthContext';
import { useLogout } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const { user } = useAuth();
  const logoutMutation = useLogout();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-background px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 26 26" fill="none">
              <rect x="1" y="1" width="12" height="12" rx="2" stroke="var(--color-primary)" strokeWidth="1.6" />
              <rect x="13" y="13" width="12" height="12" rx="2" stroke="var(--color-muted)" strokeWidth="1.6" />
            </svg>
            <span className="font-mono text-[12.5px] tracking-[0.22em] text-muted uppercase">Colab</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-secondary">
              {user?.firstName} {user?.lastName}
            </span>
            <button
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="rounded bg-border/50 px-3 py-1.5 text-sm text-secondary transition-colors hover:bg-border hover:text-text disabled:opacity-50"
            >
              {logoutMutation.isPending ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <h1 className="text-2xl font-medium tracking-tight text-text">
          Welcome back, {user?.firstName}
        </h1>
        <p className="mt-2 text-secondary">
          This is your workspace dashboard.
        </p>
      </main>
    </div>
  );
};
