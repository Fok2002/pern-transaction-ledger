import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [accountsRes, transactionsRes] = await Promise.all([
        api.get('/accounts'),
        api.get('/transactions'),
      ]);
      setAccounts(accountsRes.data);
      setTransactions(transactionsRes.data.slice(0, 5));
    };

    load();
  }, []);

  const totalBalance = accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Total available balance</p>
        <h1 className="mt-2 text-3xl font-semibold">${totalBalance.toFixed(2)}</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Accounts</h2>
            <Link className="text-sm text-emerald-400" to="/accounts">Manage</Link>
          </div>
          <div className="space-y-3">
            {accounts.map((account) => (
              <div key={account.id} className="rounded-lg border border-slate-800 bg-slate-800/60 p-3">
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
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent transactions</h2>
            <Link className="text-sm text-emerald-400" to="/transactions">View all</Link>
          </div>
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="rounded-lg border border-slate-800 bg-slate-800/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="capitalize">{transaction.type}</span>
                  <span className="text-emerald-400">${Number(transaction.amount).toFixed(2)}</span>
                </div>
                <p className="text-sm text-slate-400">{transaction.reference || 'No reference'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
