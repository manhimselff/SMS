import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'ASSET',
    description: '',
    balance: 0
  });
  const [editingId, setEditingId] = useState(null);

  const accountTypes = [
    { value: 'ASSET', label: 'Asset', color: 'text-green-600 bg-green-50', icon: '💰' },
    { value: 'LIABILITY', label: 'Liability', color: 'text-red-600 bg-red-50', icon: '📊' },
    { value: 'EQUITY', label: 'Equity', color: 'text-purple-600 bg-purple-50', icon: '🏛️' },
    { value: 'INCOME', label: 'Income', color: 'text-blue-600 bg-blue-50', icon: '📈' },
    { value: 'EXPENSE', label: 'Expense', color: 'text-orange-600 bg-orange-50', icon: '💸' }
  ];

  useEffect(() => {
    fetchAccounts();
  }, [filterType]);

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = filterType ? `?type=${filterType}` : '';
      const response = await axios.get(`http://localhost:5000/api/accounting/accounts${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setAccounts(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching accounts:', error);
      toast.error('Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      
      if (editingId) {
        // Update account
        const response = await axios.put(
          `http://localhost:5000/api/accounting/accounts/${editingId}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (response.data.success) {
          toast.success('Account updated successfully');
          fetchAccounts();
          closeModal();
        }
      } else {
        // Create new account
        const response = await axios.post(
          'http://localhost:5000/api/accounting/accounts',
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (response.data.success) {
          toast.success('Account created successfully');
          fetchAccounts();
          closeModal();
        }
      }
    } catch (error) {
      console.error('Error saving account:', error);
      toast.error(error.response?.data?.message || 'Failed to save account');
    }
  };

  const handleEdit = (account) => {
    setFormData({
      code: account.code,
      name: account.name,
      type: account.type,
      description: account.description || '',
      balance: account.balance
    });
    setEditingId(account.id);
    setShowModal(true);
  };

  const handleToggleActive = async (account) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/accounting/accounts/${account.id}`,
        { isActive: !account.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success(`Account ${account.isActive ? 'deactivated' : 'activated'}`);
      fetchAccounts();
    } catch (error) {
      console.error('Error toggling account:', error);
      toast.error('Failed to update account');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({
      code: '',
      name: '',
      type: 'ASSET',
      description: '',
      balance: 0
    });
  };

  const getTypeInfo = (type) => {
    return accountTypes.find(t => t.value === type) || accountTypes[0];
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const groupedAccounts = accounts.reduce((acc, account) => {
    if (!acc[account.type]) {
      acc[account.type] = [];
    }
    acc[account.type].push(account);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Chart of Accounts</h1>
          <p className="text-gray-600 mt-1">Manage your accounting structure</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F05326] text-white px-6 py-3 rounded-xl hover:bg-[#d94820] transition-colors flex items-center space-x-2 shadow-md"
        >
          <span className="text-xl">➕</span>
          <span className="font-medium">Add Account</span>
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl shadow-md p-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterType('')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filterType === '' 
                ? 'bg-gray-800 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Types
          </button>
          {accountTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setFilterType(type.value)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                filterType === type.value
                  ? type.color.replace('bg-', 'bg-opacity-100 ')
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{type.icon}</span>
              <span>{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Accounts List - Grouped by Type */}
      <div className="space-y-6">
        {Object.entries(groupedAccounts).map(([type, typeAccounts]) => {
          const typeInfo = getTypeInfo(type);
          const totalBalance = typeAccounts.reduce((sum, acc) => sum + acc.balance, 0);
          
          return (
            <div key={type} className="bg-white rounded-2xl shadow-md overflow-hidden">
              {/* Type Header */}
              <div className={`${typeInfo.color} p-4 border-b flex items-center justify-between`}>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{typeInfo.icon}</span>
                  <div>
                    <h2 className="text-xl font-bold">{typeInfo.label}</h2>
                    <p className="text-sm opacity-75">{typeAccounts.length} accounts</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-75">Total Balance</p>
                  <p className="text-2xl font-bold">{formatCurrency(totalBalance)}</p>
                </div>
              </div>

              {/* Accounts Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Code</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Account Name</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Balance</th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Status</th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {typeAccounts.map((account) => (
                      <tr key={account.id} className={`hover:bg-gray-50 ${!account.isActive ? 'opacity-50' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-mono font-semibold text-gray-800">{account.code}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-gray-800">{account.name}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-600">{account.description || '-'}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-semibold text-gray-800">{formatCurrency(account.balance)}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            account.isActive 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            {account.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => handleEdit(account)}
                              className="text-blue-600 hover:text-blue-800 p-2"
                              title="Edit"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleToggleActive(account)}
                              className="text-gray-600 hover:text-gray-800 p-2"
                              title={account.isActive ? 'Deactivate' : 'Activate'}
                            >
                              {account.isActive ? '🔒' : '🔓'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {accounts.length === 0 && (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <span className="text-6xl mb-4 block">📒</span>
            <p className="text-gray-600">No accounts found</p>
            <p className="text-sm text-gray-500 mt-2">Create your first account to get started</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              {editingId ? 'Edit Account' : 'Create New Account'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Code *
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  disabled={editingId !== null}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent disabled:bg-gray-100"
                  placeholder="e.g., 1000"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  placeholder="e.g., Cash on Hand"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Account Type *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  disabled={editingId !== null}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent disabled:bg-gray-100"
                  required
                >
                  {accountTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  rows="3"
                  placeholder="Account description..."
                />
              </div>

              {!editingId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Opening Balance
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.balance}
                    onChange={(e) => setFormData({ ...formData, balance: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  />
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-[#F05326] text-white rounded-xl hover:bg-[#d94820] transition-colors font-medium"
                >
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Accounts;
