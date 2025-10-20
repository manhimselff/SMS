import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function Payments() {
  const location = useLocation();
  const [payments, setPayments] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [formData, setFormData] = useState({
    feeId: location.state?.feeId || '',
    amount: '',
    paymentMethod: 'CASH',
    reference: '',
    remarks: ''
  });

  const paymentMethods = ['CASH', 'BANK_TRANSFER', 'CHEQUE', 'MOBILE_MONEY', 'CARD'];

  useEffect(() => {
    fetchPayments();
    fetchPendingFees();
  }, []);

  useEffect(() => {
    if (location.state?.feeId) {
      setFormData({ ...formData, feeId: location.state.feeId });
      setShowModal(true);
    }
  }, [location.state]);

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/accounting/payments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setPayments(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast.error('Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingFees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/accounting/fees?status=PENDING', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setFees(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching fees:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/accounting/payments',
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        toast.success('Payment recorded successfully');
        fetchPayments();
        fetchPendingFees();
        
        // Show receipt
        setSelectedReceipt(response.data.data);
        setShowReceiptModal(true);
        closeModal();
      }
    } catch (error) {
      console.error('Error recording payment:', error);
      toast.error(error.response?.data?.message || 'Failed to record payment');
    }
  };

  const viewReceipt = async (paymentId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:5000/api/accounting/payments/${paymentId}/receipt`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setSelectedReceipt(response.data.data);
        setShowReceiptModal(true);
      }
    } catch (error) {
      console.error('Error fetching receipt:', error);
      toast.error('Failed to fetch receipt');
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({
      feeId: '',
      amount: '',
      paymentMethod: 'CASH',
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

  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Payment Records</h1>
          <p className="text-gray-600 mt-1">Record and track fee payments</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-[#F05326] text-white px-6 py-3 rounded-xl hover:bg-[#d94820] transition-colors flex items-center space-x-2 shadow-md"
        >
          <span className="text-xl">💳</span>
          <span className="font-medium">Record Payment</span>
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-md p-6 text-white">
          <span className="text-3xl mb-2 block">💰</span>
          <p className="text-sm opacity-90 mb-1">Total Payments</p>
          <p className="text-3xl font-bold">{formatCurrency(totalPayments)}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-md p-6 text-white">
          <span className="text-3xl mb-2 block">📝</span>
          <p className="text-sm opacity-90 mb-1">Payment Count</p>
          <p className="text-3xl font-bold">{payments.length}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-md p-6 text-white">
          <span className="text-3xl mb-2 block">⏳</span>
          <p className="text-sm opacity-90 mb-1">Pending Fees</p>
          <p className="text-3xl font-bold">{fees.length}</p>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Student</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Fee</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Amount</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Method</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Reference</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-700">
                      {new Date(payment.paymentDate).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-800">
                        {payment.student.firstName} {payment.student.lastName}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-700">{payment.fee.name}</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-semibold text-green-600 text-lg">
                      {formatCurrency(payment.amount)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                      {payment.paymentMethod.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{payment.reference || '-'}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => viewReceipt(payment.id)}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      View Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {payments.length === 0 && (
          <div className="p-12 text-center">
            <span className="text-6xl mb-4 block">💳</span>
            <p className="text-gray-600">No payments recorded yet</p>
            <p className="text-sm text-gray-500 mt-2">Record your first payment to get started</p>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Record Payment</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Fee *
                </label>
                <select
                  value={formData.feeId}
                  onChange={(e) => setFormData({ ...formData, feeId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  required
                >
                  <option value="">Select fee...</option>
                  {fees.map((fee) => (
                    <option key={fee.id} value={fee.id}>
                      {fee.student.firstName} {fee.student.lastName} - {fee.name} ({formatCurrency(fee.amount - fee.paidAmount)} remaining)
                    </option>
                  ))}
                </select>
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method *
                </label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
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
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  placeholder="e.g., CHQ-12345"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Remarks
                </label>
                <textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F05326] focus:border-transparent"
                  rows="2"
                  placeholder="Additional notes..."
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
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceiptModal && selectedReceipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="print:block">
              {/* Receipt Header */}
              <div className="text-center mb-8 border-b-2 border-gray-300 pb-6">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Receipt</h1>
                <p className="text-gray-600">School Management System</p>
                <p className="text-sm text-gray-500 mt-2">
                  Date: {new Date(selectedReceipt.paymentDate).toLocaleString()}
                </p>
              </div>

              {/* Receipt Content */}
              <div className="space-y-6 mb-8">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Received From:</p>
                    <p className="font-semibold text-gray-800">
                      {selectedReceipt.student.firstName} {selectedReceipt.student.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Receipt No:</p>
                    <p className="font-semibold text-gray-800">{selectedReceipt.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-2">Payment For:</p>
                  <p className="font-semibold text-gray-800 text-lg">{selectedReceipt.fee.name}</p>
                  {selectedReceipt.remarks && (
                    <p className="text-sm text-gray-600 mt-2">{selectedReceipt.remarks}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Payment Method:</p>
                    <p className="font-semibold text-gray-800">
                      {selectedReceipt.paymentMethod.replace('_', ' ')}
                    </p>
                  </div>
                  {selectedReceipt.reference && (
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Reference:</p>
                      <p className="font-semibold text-gray-800">{selectedReceipt.reference}</p>
                    </div>
                  )}
                </div>

                <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
                  <p className="text-sm text-gray-600 mb-1">Amount Paid</p>
                  <p className="text-4xl font-bold text-green-600">
                    {formatCurrency(selectedReceipt.amount)}
                  </p>
                </div>
              </div>

              {/* Receipt Footer */}
              <div className="border-t-2 border-gray-300 pt-6 text-center">
                <p className="text-sm text-gray-600">Thank you for your payment!</p>
                <p className="text-xs text-gray-500 mt-2">
                  This is a computer-generated receipt and does not require a signature.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 mt-8 print:hidden">
              <button
                onClick={() => setShowReceiptModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
              >
                Close
              </button>
              <button
                onClick={printReceipt}
                className="flex-1 px-6 py-3 bg-[#F05326] text-white rounded-xl hover:bg-[#d94820] transition-colors font-medium"
              >
                🖨️ Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
