import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function Fees() {
  const navigate = useNavigate();
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [formData, setFormData] = useState({
    studentId: '',
    name: '',
    description: '',
    amount: '',
    dueDate: '',
    term: 'Term 1',
    academicYear: '2024/2025'
  });

  const feeStatuses = [
    { value: 'PENDING', label: 'Pending', color: 'bg-yellow-100 text-yellow-700', icon: '⏳' },
    { value: 'PARTIAL', label: 'Partial', color: 'bg-blue-100 text-blue-700', icon: '📊' },
    { value: 'PAID', label: 'Paid', color: 'bg-green-100 text-green-700', icon: '✅' }
  ];

  useEffect(() => {
    fetchFees();
    fetchStudents();
  }, [filterStatus]);

  const fetchFees = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = filterStatus ? `?status=${filterStatus}` : '';
      const response = await axios.get(`http://localhost:5000/api/accounting/fees${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setFees(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching fees:', error);
      toast.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setStudents(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/accounting/fees',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success('Fee created successfully');
        fetchFees();
        closeModal();
      }
    } catch (error) {
      console.error('Error creating fee:', error);
      toast.error(error.response?.data?.message || 'Failed to create fee');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({
      studentId: '',
      name: '',
      description: '',
      amount: '',
      dueDate: '',
      term: 'Term 1',
      academicYear: '2024/2025'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusInfo = (status) => {
    return feeStatuses.find(s => s.value === status) || feeStatuses[0];
  };

  const summary = fees.reduce((acc, fee) => {
    acc.totalAmount += fee.amount;
    acc.totalPaid += fee.paidAmount;
    acc.totalPending += (fee.amount - fee.paidAmount);
    if (fee.status === 'PAID') acc.paidCount++;
    if (fee.status === 'PENDING') acc.pendingCount++;
    if (fee.status === 'PARTIAL') acc.partialCount++;
    return acc;
  }, { totalAmount: 0, totalPaid: 0, totalPending: 0, paidCount: 0, pendingCount: 0, partialCount: 0 });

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
          <h1 className="text-3xl font-bold text-gray-800">Student Fees</h1>
          <p className="text-gray-600 mt-1">Manage student fee assignments</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F05326] text-white px-6 py-3 rounded-xl hover:bg-[#d94820] transition-colors flex items-center space-x-2 shadow-md"
        >
          <span className="text-xl">➕</span>
          <span className="font-medium">Create Fee</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-blue-500">
          <p className="text-sm text-gray-600 mb-1">Total Amount</p>
          <p className="text-2xl font-bold text-gray-800">{formatCurrency(summary.totalAmount)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-green-500">
          <p className="text-sm text-gray-600 mb-1">Total Collected</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalPaid)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-orange-500">
          <p className="text-sm text-gray-600 mb-1">Outstanding</p>
          <p className="text-2xl font-bold text-orange-600">{formatCurrency(summary.totalPending)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-md p-4 border-l-4 border-purple-500">
          <p className="text-sm text-gray-600 mb-1">Collection Rate</p>
          <p className="text-2xl font-bold text-purple-600">
            {summary.totalAmount > 0 ? ((summary.totalPaid / summary.totalAmount) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-md p-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterStatus('')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filterStatus === '' 
                ? 'bg-gray-800 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Fees ({fees.length})
          </button>
          {feeStatuses.map((status) => (
            <button
              key={status.value}
              onClick={() => setFilterStatus(status.value)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 ${
                filterStatus === status.value
                  ? status.color
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{status.icon}</span>
              <span>{status.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Fees Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Fee Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Term</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Amount</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Paid</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Balance</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Due Date</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {fees.map((fee) => {
                const statusInfo = getStatusInfo(fee.status);
                const balance = fee.amount - fee.paidAmount;
                
                return (
                  <tr key={fee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-800">
                          {fee.student.firstName} {fee.student.lastName}
                        </p>
                        <p className="text-xs text-gray-500">{fee.student.user.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-800">{fee.name}</p>
                      {fee.description && (
                        <p className="text-xs text-gray-500">{fee.description}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700">{fee.term}</span>
                      <p className="text-xs text-gray-500">{fee.academicYear}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-semibold text-gray-800">{formatCurrency(fee.amount)}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-semibold text-green-600">{formatCurrency(fee.paidAmount)}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-semibold ${balance > 0 ? 'text-orange-600' : 'text-gray-400'}`}>
                        {formatCurrency(balance)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {fee.dueDate ? (
                        <span className="text-sm text-gray-700">
                          {new Date(fee.dueDate).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        {statusInfo.icon} {statusInfo.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {balance > 0 && (
                        <button
                          onClick={() => navigate('/accounting/payments', { state: { feeId: fee.id } })}
                          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                        >
                          Record Payment
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {fees.length === 0 && (
          <div className="p-12 text-center">
            <span className="text-6xl mb-4 block">💵</span>
            <p className="text-gray-600">No fees found</p>
            <p className="text-sm text-gray-500 mt-2">Create your first fee to get started</p>
          </div>
        )}
      </div>

      {/* Create Fee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Create New Fee</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Student *
                </label>
                <select
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  required
                >
                  <option value="">Select student...</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.firstName} {student.lastName} - {student.user.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fee Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  placeholder="e.g., Tuition Fee"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  rows="2"
                  placeholder="Fee description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Term
                  </label>
                  <select
                    value={formData.term}
                    onChange={(e) => setFormData({ ...formData, term: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  >
                    <option>Term 1</option>
                    <option>Term 2</option>
                    <option>Term 3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                    placeholder="2024/2025"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                />
              </div>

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
                  Create Fee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Fees;
