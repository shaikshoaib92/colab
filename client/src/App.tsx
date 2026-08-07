import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { LoginPage } from './components/auth/LoginPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { WorkspaceLayout } from './components/layout/WorkspaceLayout';
import { UsersPage } from './pages/UsersPage';
import { ChatsPage } from './pages/ChatsPage';
import { ChannelsPage } from './pages/ChannelsPage';
import { Toaster } from './components/ui/toast';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<WorkspaceLayout />}>
                <Route index element={<Navigate to="/users" replace />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="users/:userId" element={<UsersPage />} />
                <Route path="chats" element={<ChatsPage />} />
                <Route path="chats/:chatId" element={<ChatsPage />} />
                <Route path="channels" element={<ChannelsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/users" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
