import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-16">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
        <h1 className="mb-2 text-2xl font-semibold">Welcome back</h1>
        <p className="mb-6 text-sm text-slate-400">Sign in to your Transaction Ledger account.</p>
        {error && <p className="mb-4 text-sm text-rose-400">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-white" type="submit">Log in</button>
        </form>
        <p className="mt-4 text-sm text-slate-400">
          Need an account? <Link className="text-emerald-400" to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
