import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';

const AppShell = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="border-b border-slate-800 bg-slate-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold">Transaction Ledger System</h1>
            <p className="text-sm text-slate-400">Fintech-style account tracking</p>
          </div>
          {user ? (
            <div className="flex items-center gap-4">
              <a className="text-sm text-slate-300" href="/dashboard">Dashboard</a>
              <a className="text-sm text-slate-300" href="/accounts">Accounts</a>
              <a className="text-sm text-slate-300" href="/transactions">Transactions</a>
              <button className="rounded-lg bg-slate-800 px-3 py-2 text-sm" onClick={logout}>Logout</button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <a className="text-sm text-slate-300" href="/login">Login</a>
              <a className="text-sm text-slate-300" href="/register">Register</a>
            </div>
          )}
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/accounts" element={<ProtectedRoute><Accounts /></ProtectedRoute>} />
          <Route path="/transactions" element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
