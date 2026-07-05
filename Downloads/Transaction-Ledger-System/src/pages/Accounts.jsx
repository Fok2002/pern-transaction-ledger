import { useEffect, useState } from 'react';
import api from '../services/api';

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ accountNumber: '', accountType: 'checking', balance: '0' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadAccounts = async () => {
    const response = await api.get('/accounts');
    setAccounts(response.data);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this account? This cannot be undone.')) return;
    setError(null);
    try {
      await api.delete(`/accounts/${id}`);
      await loadAccounts();
    } catch (err) {
      if (err.response && err.response.data) {
        setError(err.response.data.message || 'Failed to delete account');
      } else {
        setError('Network error');
      }
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.accountNumber || form.accountNumber.trim() === '') {
      setError('Account number is required');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/accounts', { ...form, balance: Number(form.balance) || 0 });
      setForm({ accountNumber: '', accountType: 'checking', balance: '0' });
      await loadAccounts();
    } catch (err) {
      if (err.response && err.response.data) {
        // Prefer validation errors array
        if (err.response.data.errors && err.response.data.errors.length) {
          setError(err.response.data.errors.map((e) => e.msg).join(', '));
        } else if (err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError('Failed to create account');
        }
      } else {
        setError('Network error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 text-xl font-semibold">Your accounts</h2>
        <div className="space-y-3">
          {accounts.map((account) => (
            <div key={account.id} className="rounded-lg border border-slate-800 bg-slate-800/60 p-4">
              <div className="flex items-center justify-between">
                <span>{account.accountNumber}</span>
                <div className="flex items-center gap-3">
                  <span className="text-emerald-400">${Number(account.balance).toFixed(2)}</span>
                  <button onClick={() => handleDelete(account.id)} className="rounded px-2 py-1 text-sm bg-red-600/80 text-white">Delete</button>
                </div>
              </div>
              <p className="text-sm text-slate-400">{account.accountType}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 text-xl font-semibold">Create account</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="rounded-md bg-red-900/60 px-3 py-2 text-sm text-red-200">{error}</div>}
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Account number" value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} />
          <select className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })}>
            <option value="checking">Checking</option>
            <option value="savings">Savings</option>
            <option value="investment">Investment</option>
          </select>
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Initial balance" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
          <button className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-white" type="submit" disabled={submitting}>{submitting ? 'Creating…' : 'Create'}</button>
        </form>
      </div>
    </div>
  );
};

export default Accounts;
