import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function Salaries() {
  const [salaries, setSalaries] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedSalary, setSelectedSalary] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [generateData, setGenerateData] = useState({
    month: new Date().toLocaleString('default', { month: 'long' }),
    year: new Date().getFullYear(),
    teacherIds: []
  });
  const [paymentData, setPaymentData] = useState({
    paymentMethod: 'BANK_TRANSFER',
    reference: '',
    remarks: ''
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const paymentMethods = ['BANK_TRANSFER', 'CASH', 'CHEQUE'];

  useEffect(() => {
    fetchSalaries();
    fetchTeachers();
  }, [filterStatus]);

  const fetchSalaries = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = filterStatus ? `?status=${filterStatus}` : '';
      const response = await axios.get(`http://localhost:5000/api/accounting/salaries${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setSalaries(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching salaries:', error);
      toast.error('Failed to fetch salaries');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setTeachers(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/accounting/salaries/generate',
        generateData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success(response.data.message);
        fetchSalaries();
        closeGenerateModal();
      }
    } catch (error) {
      console.error('Error generating salaries:', error);
      toast.error(error.response?.data?.message || 'Failed to generate salaries');
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:5000/api/accounting/salaries/${selectedSalary.id}/pay`,
        paymentData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success('Salary paid successfully');
        fetchSalaries();
        closePayModal();
      }
    } catch (error) {
      console.error('Error paying salary:', error);
      toast.error(error.response?.data?.message || 'Failed to pay salary');
    }
  };

  const openPayModal = (salary) => {
    setSelectedSalary(salary);
    setShowPayModal(true);
  };

  const closeGenerateModal = () => {
    setShowGenerateModal(false);
    setGenerateData({
      month: new Date().toLocaleString('default', { month: 'long' }),
      year: new Date().getFullYear(),
      teacherIds: []
    });
  };

  const closePayModal = () => {
    setShowPayModal(false);
    setSelectedSalary(null);
    setPaymentData({
      paymentMethod: 'BANK_TRANSFER',
      reference: '',
      remarks: ''
    });
  };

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

  const pendingSalaries = salaries.filter(s => s.status === 'PENDING');
  const totalPending = pendingSalaries.reduce((sum, s) => sum + s.netSalary, 0);
  const totalPaid = salaries.filter(s => s.status === 'PAID').reduce((sum, s) => sum + s.netSalary, 0);

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Salary Management</h1>
          <p className="text-gray-600 mt-1">Generate and manage teacher salaries</p>
        </div>
        <button
          onClick={() => setShowGenerateModal(true)}
          className="bg-[#F05326] text-white px-6 py-3 rounded-xl hover:bg-[#d94820] transition-colors flex items-center space-x-2 shadow-md"
        >
          <span className="text-xl">💼</span>
          <span className="font-medium">Generate Salaries</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-2xl shadow-md p-6 text-white">
          <span className="text-3xl mb-2 block">⏳</span>
          <p className="text-sm opacity-90 mb-1">Pending Salaries</p>
          <p className="text-3xl font-bold">{formatCurrency(totalPending)}</p>
          <p className="text-xs opacity-75 mt-1">{pendingSalaries.length} pending</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-md p-6 text-white">
          <span className="text-3xl mb-2 block">✅</span>
          <p className="text-sm opacity-90 mb-1">Paid This Period</p>
          <p className="text-3xl font-bold">{formatCurrency(totalPaid)}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-md p-6 text-white">
          <span className="text-3xl mb-2 block">👥</span>
          <p className="text-sm opacity-90 mb-1">Total Teachers</p>
          <p className="text-3xl font-bold">{teachers.length}</p>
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
            All Salaries
          </button>
          <button
            onClick={() => setFilterStatus('PENDING')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filterStatus === 'PENDING' 
                ? 'bg-yellow-100 text-yellow-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ⏳ Pending
          </button>
          <button
            onClick={() => setFilterStatus('PAID')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filterStatus === 'PAID' 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ✅ Paid
          </button>
        </div>
      </div>

      {/* Salaries Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Teacher</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Period</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Basic Salary</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Allowances</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Deductions</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Net Salary</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {salaries.map((salary) => (
                <tr key={salary.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-800">
                        {salary.teacher.firstName} {salary.teacher.lastName}
                      </p>
                      <p className="text-xs text-gray-500">{salary.teacher.user.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm font-medium text-gray-700">{salary.month} {salary.year}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-sm text-gray-700">{formatCurrency(salary.basicSalary)}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-sm text-green-600">+{formatCurrency(salary.allowances)}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-sm text-red-600">-{formatCurrency(salary.deductions)}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-lg font-bold text-gray-800">{formatCurrency(salary.netSalary)}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      salary.status === 'PAID' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {salary.status === 'PAID' ? '✅ Paid' : '⏳ Pending'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {salary.status === 'PENDING' && (
                      <button
                        onClick={() => openPayModal(salary)}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium"
                      >
                        Pay Salary
                      </button>
                    )}
                    {salary.status === 'PAID' && salary.payment && (
                      <span className="text-xs text-gray-500">
                        Paid on {new Date(salary.payment.paymentDate).toLocaleDateString()}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {salaries.length === 0 && (
          <div className="p-12 text-center">
            <span className="text-6xl mb-4 block">💼</span>
            <p className="text-gray-600">No salaries generated yet</p>
            <p className="text-sm text-gray-500 mt-2">Generate salaries to get started</p>
          </div>
        )}
      </div>

      {/* Generate Salaries Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Generate Salaries</h2>
            
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Month *
                  </label>
                  <select
                    value={generateData.month}
                    onChange={(e) => setGenerateData({ ...generateData, month: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                    required
                  >
                    {months.map((month) => (
                      <option key={month} value={month}>{month}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year *
                  </label>
                  <input
                    type="number"
                    value={generateData.year}
                    onChange={(e) => setGenerateData({ ...generateData, year: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teachers (Leave empty for all)
                </label>
                <div className="border border-gray-300 rounded-lg max-h-48 overflow-y-auto p-2">
                  {teachers.map((teacher) => (
                    <label key={teacher.id} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input
                        type="checkbox"
                        checked={generateData.teacherIds.includes(teacher.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setGenerateData({
                              ...generateData,
                              teacherIds: [...generateData.teacherIds, teacher.id]
                            });
                          } else {
                            setGenerateData({
                              ...generateData,
                              teacherIds: generateData.teacherIds.filter(id => id !== teacher.id)
                            });
                          }
                        }}
                        className="rounded text-[#F05326] focus:ring-[#F05326]"
                      />
                      <span className="text-sm text-gray-700">
                        {teacher.firstName} {teacher.lastName}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {generateData.teacherIds.length === 0 
                    ? 'All teachers will be included' 
                    : `${generateData.teacherIds.length} selected`}
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closeGenerateModal}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-[#F05326] text-white rounded-xl hover:bg-[#d94820] transition-colors font-medium"
                >
                  Generate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Salary Modal */}
      {showPayModal && selectedSalary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Pay Salary</h2>
            
            {/* Salary Details */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-2">Teacher:</p>
              <p className="font-semibold text-gray-800 mb-4">
                {selectedSalary.teacher.firstName} {selectedSalary.teacher.lastName}
              </p>
              <p className="text-sm text-gray-600 mb-2">Period:</p>
              <p className="font-semibold text-gray-800 mb-4">
                {selectedSalary.month} {selectedSalary.year}
              </p>
              <p className="text-sm text-gray-600 mb-2">Net Salary:</p>
              <p className="text-3xl font-bold text-green-600">
                {formatCurrency(selectedSalary.netSalary)}
              </p>
            </div>

            <form onSubmit={handlePay} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method *
                </label>
                <select
                  value={paymentData.paymentMethod}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  required
                >
                  {paymentMethods.map((method) => (
                    <option key={method} value={method}>
                      {method.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reference Number
                </label>
                <input
                  type="text"
                  value={paymentData.reference}
                  onChange={(e) => setPaymentData({ ...paymentData, reference: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  placeholder="e.g., TXN-12345"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Remarks
                </label>
                <textarea
                  value={paymentData.remarks}
                  onChange={(e) => setPaymentData({ ...paymentData, remarks: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  rows="2"
                  placeholder="Additional notes..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={closePayModal}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-medium"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Salaries;
