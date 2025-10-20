import { useState, useEffect } from 'react';
import axios from 'axios';

function FinancialReports() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [incomeStatement, setIncomeStatement] = useState(null);
  const [balanceSheet, setBalanceSheet] = useState(null);
  const [trialBalance, setTrialBalance] = useState(null);
  const [cashbook, setCashbook] = useState(null);

  const [dateFilter, setDateFilter] = useState({
    from: '',
    to: ''
  });

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Load all reports
      const [dashboardRes, incomeRes, balanceRes, trialRes] = await Promise.all([
        axios.get('http://localhost:5000/api/accounting/reports/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/accounting/reports/income-statement', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/accounting/reports/balance-sheet', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/accounting/reports/trial-balance', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (dashboardRes.data.success) setDashboard(dashboardRes.data.data);
      if (incomeRes.data.success) setIncomeStatement(incomeRes.data.data);
      if (balanceRes.data.success) setBalanceSheet(balanceRes.data.data);
      if (trialRes.data.success) setTrialBalance(trialRes.data.data);
      
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCashbook = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (dateFilter.from) params.append('from', dateFilter.from);
      if (dateFilter.to) params.append('to', dateFilter.to);
      
      const response = await axios.get(
        `http://localhost:5000/api/accounting/reports/cashbook?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setCashbook(response.data.data);
      }
    } catch (error) {
      console.error('Error loading cashbook:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'cashbook') {
      loadCashbook();
    }
  }, [activeTab, dateFilter]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'income-statement', label: 'Income Statement', icon: '📈' },
    { id: 'balance-sheet', label: 'Balance Sheet', icon: '⚖️' },
    { id: 'trial-balance', label: 'Trial Balance', icon: '📋' },
    { id: 'cashbook', label: 'Cashbook', icon: '💰' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Financial Reports</h1>
        <p className="text-gray-600 mt-1">Comprehensive financial statements and analysis</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-md p-2">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                activeTab === tab.id
                  ? 'bg-[#F05326] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && dashboard && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-md p-6 text-white">
              <span className="text-3xl mb-2 block">💰</span>
              <p className="text-sm opacity-90 mb-1">Cash Balance</p>
              <p className="text-3xl font-bold">{formatCurrency(dashboard.cashBalance)}</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-md p-6 text-white">
              <span className="text-3xl mb-2 block">🏦</span>
              <p className="text-sm opacity-90 mb-1">Bank Balance</p>
              <p className="text-3xl font-bold">{formatCurrency(dashboard.bankBalance)}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-md p-6 text-white">
              <span className="text-3xl mb-2 block">📚</span>
              <p className="text-sm opacity-90 mb-1">Fees Collected</p>
              <p className="text-3xl font-bold">{formatCurrency(dashboard.totalFeesPaid)}</p>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-md p-6 text-white">
              <span className="text-3xl mb-2 block">⏳</span>
              <p className="text-sm opacity-90 mb-1">Pending Salaries</p>
              <p className="text-3xl font-bold">{dashboard.pendingSalaries}</p>
            </div>
          </div>

          {/* Recent Transactions */}
          {dashboard.recentTransactions && dashboard.recentTransactions.length > 0 && (
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Transactions</h2>
              <div className="space-y-3">
                {dashboard.recentTransactions.slice(0, 10).map((txn) => (
                  <div key={txn.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">{txn.description}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(txn.date).toLocaleDateString()} - {txn.type}
                      </p>
                    </div>
                    <span className="font-semibold text-gray-800">{formatCurrency(txn.totalAmount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Income Statement Tab */}
      {activeTab === 'income-statement' && incomeStatement && (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
            <h2 className="text-2xl font-bold">Income Statement (Profit & Loss)</h2>
            <p className="text-sm opacity-90">Statement of financial performance</p>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Income Section */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                <span className="text-2xl mr-2">📈</span>
                Income
              </h3>
              <table className="w-full">
                <tbody className="divide-y divide-gray-200">
                  {incomeStatement.income.map((item) => (
                    <tr key={item.code}>
                      <td className="py-3 text-gray-700">{item.code} - {item.name}</td>
                      <td className="py-3 text-right font-semibold text-green-600">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-green-50 font-bold">
                    <td className="py-3">Total Income</td>
                    <td className="py-3 text-right text-green-600 text-lg">
                      {formatCurrency(incomeStatement.summary.totalIncome)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Expenses Section */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                <span className="text-2xl mr-2">💸</span>
                Expenses
              </h3>
              <table className="w-full">
                <tbody className="divide-y divide-gray-200">
                  {incomeStatement.expenses.map((item) => (
                    <tr key={item.code}>
                      <td className="py-3 text-gray-700">{item.code} - {item.name}</td>
                      <td className="py-3 text-right font-semibold text-red-600">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-red-50 font-bold">
                    <td className="py-3">Total Expenses</td>
                    <td className="py-3 text-right text-red-600 text-lg">
                      {formatCurrency(incomeStatement.summary.totalExpenses)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Net Income */}
            <div className={`p-6 rounded-xl ${
              incomeStatement.summary.netIncome >= 0 
                ? 'bg-green-50 border-2 border-green-200' 
                : 'bg-red-50 border-2 border-red-200'
            }`}>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-800">Net Income</h3>
                <p className={`text-3xl font-bold ${
                  incomeStatement.summary.netIncome >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(incomeStatement.summary.netIncome)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Balance Sheet Tab */}
      {activeTab === 'balance-sheet' && balanceSheet && (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 text-white">
            <h2 className="text-2xl font-bold">Balance Sheet</h2>
            <p className="text-sm opacity-90">Statement of financial position</p>
          </div>
          
          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Assets */}
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                <span className="text-2xl mr-2">💰</span>
                Assets
              </h3>
              <table className="w-full">
                <tbody className="divide-y divide-gray-200">
                  {balanceSheet.assets.map((item) => (
                    <tr key={item.code}>
                      <td className="py-3 text-gray-700 text-sm">{item.code} - {item.name}</td>
                      <td className="py-3 text-right font-semibold text-gray-800">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-blue-50 font-bold">
                    <td className="py-3">Total Assets</td>
                    <td className="py-3 text-right text-blue-600 text-lg">
                      {formatCurrency(balanceSheet.summary.totalAssets)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Liabilities & Equity */}
            <div className="space-y-6">
              {/* Liabilities */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                  <span className="text-2xl mr-2">📊</span>
                  Liabilities
                </h3>
                <table className="w-full">
                  <tbody className="divide-y divide-gray-200">
                    {balanceSheet.liabilities.map((item) => (
                      <tr key={item.code}>
                        <td className="py-3 text-gray-700 text-sm">{item.code} - {item.name}</td>
                        <td className="py-3 text-right font-semibold text-gray-800">
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-red-50 font-bold">
                      <td className="py-3">Total Liabilities</td>
                      <td className="py-3 text-right text-red-600">
                        {formatCurrency(balanceSheet.summary.totalLiabilities)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Equity */}
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                  <span className="text-2xl mr-2">🏛️</span>
                  Equity
                </h3>
                <table className="w-full">
                  <tbody className="divide-y divide-gray-200">
                    {balanceSheet.equity.map((item) => (
                      <tr key={item.code}>
                        <td className="py-3 text-gray-700 text-sm">{item.code} - {item.name}</td>
                        <td className="py-3 text-right font-semibold text-gray-800">
                          {formatCurrency(item.amount)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-purple-50 font-bold">
                      <td className="py-3">Total Equity</td>
                      <td className="py-3 text-right text-purple-600">
                        {formatCurrency(balanceSheet.summary.totalEquity)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Balance Check */}
              <div className={`p-4 rounded-xl ${
                balanceSheet.summary.balanced 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}>
                <p className="text-sm text-gray-600 mb-2">Liabilities + Equity</p>
                <p className="text-xl font-bold text-gray-800">
                  {formatCurrency(balanceSheet.summary.liabilitiesAndEquity)}
                </p>
                <p className={`text-sm mt-2 font-medium ${
                  balanceSheet.summary.balanced ? 'text-green-600' : 'text-red-600'
                }`}>
                  {balanceSheet.summary.balanced ? '✅ Balanced' : '⚠️ Not Balanced'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trial Balance Tab */}
      {activeTab === 'trial-balance' && trialBalance && (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-gray-700 to-gray-800 p-6 text-white">
            <h2 className="text-2xl font-bold">Trial Balance</h2>
            <p className="text-sm opacity-90">All account balances</p>
          </div>
          
          <div className="p-6">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Code</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Account Name</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Type</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Debit</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {trialBalance.accounts.map((account) => (
                  <tr key={account.code} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-sm font-semibold">{account.code}</td>
                    <td className="px-4 py-3 text-gray-800">{account.name}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {account.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">
                      {account.debit > 0 ? formatCurrency(account.debit) : '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-800">
                      {account.credit > 0 ? formatCurrency(account.credit) : '-'}
                    </td>
                  </tr>
                ))}
                <tr className="bg-gray-100 font-bold">
                  <td colSpan="3" className="px-4 py-4 text-right">Totals:</td>
                  <td className="px-4 py-4 text-right text-blue-600 text-lg">
                    {formatCurrency(trialBalance.summary.totalDebits)}
                  </td>
                  <td className="px-4 py-4 text-right text-green-600 text-lg">
                    {formatCurrency(trialBalance.summary.totalCredits)}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Balance Status */}
            <div className={`mt-6 p-4 rounded-xl ${
              trialBalance.summary.balanced 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <p className={`text-center font-bold ${
                trialBalance.summary.balanced ? 'text-green-600' : 'text-red-600'
              }`}>
                {trialBalance.summary.balanced 
                  ? '✅ Trial Balance is Balanced' 
                  : `⚠️ Difference: ${formatCurrency(Math.abs(trialBalance.summary.difference))}`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cashbook Tab */}
      {activeTab === 'cashbook' && (
        <div className="space-y-6">
          {/* Date Filter */}
          <div className="bg-white rounded-2xl shadow-md p-4">
            <div className="flex flex-wrap gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
                <input
                  type="date"
                  value={dateFilter.from}
                  onChange={(e) => setDateFilter({ ...dateFilter, from: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                <input
                  type="date"
                  value={dateFilter.to}
                  onChange={(e) => setDateFilter({ ...dateFilter, to: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {cashbook && (
            <>
              {/* Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Receipts</p>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(cashbook.summary.totalReceipts)}
                  </p>
                </div>
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-6">
                  <p className="text-sm text-gray-600 mb-1">Total Payments</p>
                  <p className="text-3xl font-bold text-red-600">
                    {formatCurrency(cashbook.summary.totalPayments)}
                  </p>
                </div>
                <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                  <p className="text-sm text-gray-600 mb-1">Net Cash Flow</p>
                  <p className={`text-3xl font-bold ${
                    cashbook.summary.netCashFlow >= 0 ? 'text-blue-600' : 'text-red-600'
                  }`}>
                    {formatCurrency(cashbook.summary.netCashFlow)}
                  </p>
                </div>
              </div>

              {/* Cashbook Entries */}
              <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Reference</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Receipts</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Payments</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {cashbook.entries.map((entry, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {new Date(entry.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{entry.reference || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-800">{entry.description}</td>
                        <td className="px-6 py-4 text-right font-semibold text-green-600">
                          {entry.receipts > 0 ? formatCurrency(entry.receipts) : '-'}
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-red-600">
                          {entry.payments > 0 ? formatCurrency(entry.payments) : '-'}
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-gray-800">
                          {formatCurrency(entry.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default FinancialReports;
