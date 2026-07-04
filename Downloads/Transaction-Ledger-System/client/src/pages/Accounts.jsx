import { useEffect, useState } from 'react';
import api from '../services/api';

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ accountNumber: '', accountType: 'checking', balance: '0' });

  const loadAccounts = async () => {
    const response = await api.get('/accounts');
    setAccounts(response.data);
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/accounts', form);
    setForm({ accountNumber: '', accountType: 'checking', balance: '0' });
    loadAccounts();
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
                <span className="text-emerald-400">${Number(account.balance).toFixed(2)}</span>
              </div>
              <p className="text-sm text-slate-400">{account.accountType}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 text-xl font-semibold">Create account</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Account number" value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} />
          <select className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })}>
            <option value="checking">Checking</option>
            <option value="savings">Savings</option>
            <option value="investment">Investment</option>
          </select>
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Initial balance" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
          <button className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-white" type="submit">Create</button>
        </form>
      </div>
    </div>
  );
};

export default Accounts;
