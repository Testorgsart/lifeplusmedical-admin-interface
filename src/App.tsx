import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { useAuth } from './auth';
import { Layout } from './components/Layout';
import { INTERFACE } from './config';
import { Home } from './pages/Home';
import { AuditLog } from './pages/AuditLog';
import { Login } from './pages/Login';
import { ReminderRules } from './pages/ReminderRules';
import { Roles } from './pages/Roles';
import { Templates } from './pages/Templates';
import { Users } from './pages/Users';

export function App() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Login />;
  // UI check only, for a friendly message. The API enforces access on every request regardless.
  if (!user.interfaces.includes(INTERFACE)) {
    return <p className="p-6">Your account does not have access to this interface. Ask an admin.</p>;
  }
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="users" element={<Users />} />
          <Route path="roles" element={<Roles />} />
          <Route path="templates" element={<Templates />} />
          <Route path="reminders" element={<ReminderRules />} />
          <Route path="audit" element={<AuditLog />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
