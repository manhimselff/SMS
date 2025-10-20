import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function AccountingDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    cashBalance: 0,
    bankBalance: 0,
    totalFeesAmount: 0,
    totalFeesPaid: 0,
    pendingSalaries: 0,
    recentTransactions: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/accounting/reports/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setDashboardData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { icon: '💵', label: 'Record Payment', path: '/accounting/payments', color: 'bg-green-500' },
    { icon: '📝', label: 'Create Fee', path: '/accounting/fees', color: 'bg-blue-500' },
    { icon: '💼', label: 'Pay Salary', path: '/accounting/salaries', color: 'bg-purple-500' },
    { icon: '📊', label: 'View Reports', path: '/accounting/reports', color: 'bg-orange-500' }
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  const feesOutstanding = dashboardData.totalFeesAmount - dashboardData.totalFeesPaid;
  const collectionRate = dashboardData.totalFeesAmount > 0 
    ? ((dashboardData.totalFeesPaid / dashboardData.totalFeesAmount) * 100).toFixed(1)
    : 0;

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Accounting Dashboard</h1>
          <p className="text-gray-600 mt-1">Financial overview and quick actions</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Cash Balance */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">💰</span>
            <div className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">Cash</div>
          </div>
          <p className="text-sm opacity-90 mb-1">Cash on Hand</p>
          <p className="text-3xl font-bold">{formatCurrency(dashboardData.cashBalance)}</p>
        </div>

        {/* Bank Balance */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">🏦</span>
            <div className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">Bank</div>
          </div>
          <p className="text-sm opacity-90 mb-1">Bank Balance</p>
          <p className="text-3xl font-bold">{formatCurrency(dashboardData.bankBalance)}</p>
        </div>

        {/* Fees Collection */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">📚</span>
            <div className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">{collectionRate}%</div>
          </div>
          <p className="text-sm opacity-90 mb-1">Fees Collected</p>
          <p className="text-3xl font-bold">{formatCurrency(dashboardData.totalFeesPaid)}</p>
          <p className="text-xs opacity-75 mt-1">of {formatCurrency(dashboardData.totalFeesAmount)}</p>
        </div>

        {/* Outstanding Fees */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-md p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-3xl">⚠️</span>
            <div className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded">Pending</div>
          </div>
          <p className="text-sm opacity-90 mb-1">Outstanding Fees</p>
          <p className="text-3xl font-bold">{formatCurrency(feesOutstanding)}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => navigate(action.path)}
              className="flex flex-col items-center justify-center p-6 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors group"
            >
              <div className={`${action.color} w-16 h-16 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <span className="text-3xl">{action.icon}</span>
              </div>
              <span className="text-sm font-medium text-gray-700 text-center">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Transactions & Pending Salaries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">Recent Transactions</h2>
            <button
              onClick={() => navigate('/accounting/reports')}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              View All →
            </button>
          </div>
          <div className="space-y-3">
            {dashboardData.recentTransactions.length > 0 ? (
              dashboardData.recentTransactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      txn.type === 'RECEIPT' || txn.type === 'FEE_PAYMENT' 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {txn.type === 'RECEIPT' || txn.type === 'FEE_PAYMENT' ? '↓' : '↑'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{txn.description}</p>
                      <p className="text-xs text-gray-500">{new Date(txn.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`font-semibold ${
                    txn.type === 'RECEIPT' || txn.type === 'FEE_PAYMENT' 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {txn.type === 'RECEIPT' || txn.type === 'FEE_PAYMENT' ? '+' : '-'}
                    {formatCurrency(txn.totalAmount)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No recent transactions</p>
            )}
          </div>
        </div>

        {/* Pending Salaries */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">Pending Items</h2>
            <button
              onClick={() => navigate('/accounting/salaries')}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Manage →
            </button>
          </div>
          <div className="space-y-4">
            {/* Pending Salaries */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">💼</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Pending Salaries</p>
                    <p className="text-sm text-gray-600">Awaiting payment</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-yellow-600">{dashboardData.pendingSalaries}</p>
                  <p className="text-xs text-gray-500">items</p>
                </div>
              </div>
            </div>

            {/* Outstanding Fees Info */}
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">📋</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Outstanding Fees</p>
                    <p className="text-sm text-gray-600">Pending collection</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-orange-600">{formatCurrency(feesOutstanding)}</p>
                  <p className="text-xs text-gray-500">to collect</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountingDashboard;
