import { useEffect, useState } from 'react';
import api from '../services/api';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [filters, setFilters] = useState({ type: '', accountId: '', startDate: '', endDate: '' });
  const [form, setForm] = useState({ fromAccountId: '', toAccountId: '', amount: '', type: 'transfer', reference: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    const [txRes, accountRes] = await Promise.all([api.get('/transactions', { params: filters }), api.get('/accounts')]);
    setTransactions(txRes.data);
    setAccounts(accountRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFilterChange = (e) => {
    const newFilters = { ...filters, [e.target.name]: e.target.value };
    setFilters(newFilters);
    api.get('/transactions', { params: newFilters }).then((res) => setTransactions(res.data));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    // basic client-side validation
    if (!form.amount || Number(form.amount) <= 0) {
      setError('Amount must be greater than zero');
      return;
    }
    if (form.type === 'transfer' && (!form.fromAccountId || !form.toAccountId)) {
      setError('Select both source and destination accounts for transfer');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/transactions', { ...form, amount: Number(form.amount) });
      setForm({ fromAccountId: '', toAccountId: '', amount: '', type: 'transfer', reference: '' });
      await loadData();
    } catch (err) {
      if (err.response && err.response.data) {
        if (err.response.data.errors && err.response.data.errors.length) {
          setError(err.response.data.errors.map((e) => e.msg).join(', '));
        } else if (err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError('Failed to create transaction');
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
        <h2 className="mb-4 text-xl font-semibold">Transaction history</h2>
        <div className="mb-4 grid gap-3 md:grid-cols-3">
          <select name="type" className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" value={filters.type} onChange={handleFilterChange}>
            <option value="">All types</option>
            <option value="transfer">Transfer</option>
            <option value="debit">Debit</option>
            <option value="credit">Credit</option>
          </select>
          <select name="accountId" className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" value={filters.accountId} onChange={handleFilterChange}>
            <option value="">All accounts</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.accountNumber}</option>
            ))}
          </select>
          <input name="startDate" type="date" className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" onChange={handleFilterChange} />
        </div>
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="rounded-lg border border-slate-800 bg-slate-800/60 p-4">
              <div className="flex items-center justify-between">
                <span className="capitalize">{transaction.type}</span>
                <span className="text-emerald-400">${Number(transaction.amount).toFixed(2)}</span>
              </div>
              <p className="text-sm text-slate-400">{transaction.reference || 'No reference'}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="mb-4 text-xl font-semibold">Create transfer</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="rounded-md bg-red-900/60 px-3 py-2 text-sm text-red-200">{error}</div>}
          <select className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" value={form.fromAccountId} onChange={(e) => setForm({ ...form, fromAccountId: e.target.value })}>
            <option value="">From account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.accountNumber}</option>
            ))}
          </select>
          <select className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" value={form.toAccountId} onChange={(e) => setForm({ ...form, toAccountId: e.target.value })}>
            <option value="">To account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>{account.accountNumber}</option>
            ))}
          </select>
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <input className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2" placeholder="Reference" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
          <button className="w-full rounded-lg bg-emerald-500 px-4 py-2 font-semibold text-white" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit transfer'}</button>
        </form>
      </div>
    </div>
  );
};

export default Transactions;
