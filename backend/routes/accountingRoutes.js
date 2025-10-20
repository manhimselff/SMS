import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';

// Import controllers
import {
  getAccounts,
  getAccount,
  createAccount,
  updateAccount,
  deleteAccount,
  getAccountsSummary
} from '../controllers/accountController.js';

import {
  getTransactions,
  getTransaction,
  createTransaction,
  deleteTransaction
} from '../controllers/transactionController.js';

import {
  getFees,
  getStudentFees,
  createFee,
  updateFee,
  deleteFee,
  getFeesSummary
} from '../controllers/feeController.js';

import {
  recordPayment,
  getPayments,
  getPaymentReceipt
} from '../controllers/paymentController.js';

import {
  generateSalaries,
  getSalaries,
  paySalary
} from '../controllers/salaryController.js';

import {
  getCashbookReport,
  getIncomeStatement,
  getBalanceSheet,
  getTrialBalance,
  getDashboardSummary
} from '../controllers/accountingReportsController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// ============ ACCOUNTS ROUTES ============
router.get('/accounts/summary', authorize('ADMIN', 'ACCOUNTANT'), getAccountsSummary);
router.get('/accounts/:id', authorize('ADMIN', 'ACCOUNTANT'), getAccount);
router.get('/accounts', authorize('ADMIN', 'ACCOUNTANT'), getAccounts);
router.post('/accounts', authorize('ADMIN', 'ACCOUNTANT'), createAccount);
router.put('/accounts/:id', authorize('ADMIN', 'ACCOUNTANT'), updateAccount);
router.delete('/accounts/:id', authorize('ADMIN'), deleteAccount);

// ============ TRANSACTIONS ROUTES ============
router.get('/transactions/:id', authorize('ADMIN', 'ACCOUNTANT'), getTransaction);
router.get('/transactions', authorize('ADMIN', 'ACCOUNTANT'), getTransactions);
router.post('/transactions', authorize('ADMIN', 'ACCOUNTANT'), createTransaction);
router.delete('/transactions/:id', authorize('ADMIN'), deleteTransaction);

// ============ FEES ROUTES ============
router.get('/fees/summary', authorize('ADMIN', 'ACCOUNTANT'), getFeesSummary);
router.get('/fees/student/:studentId', getStudentFees); // Students can view their own
router.get('/fees', authorize('ADMIN', 'ACCOUNTANT'), getFees);
router.post('/fees', authorize('ADMIN', 'ACCOUNTANT'), createFee);
router.put('/fees/:id', authorize('ADMIN', 'ACCOUNTANT'), updateFee);
router.delete('/fees/:id', authorize('ADMIN'), deleteFee);

// ============ PAYMENTS ROUTES ============
router.post('/payments', authorize('ADMIN', 'ACCOUNTANT'), recordPayment);
router.get('/payments/:id/receipt', getPaymentReceipt); // Students can view their own
router.get('/payments', authorize('ADMIN', 'ACCOUNTANT'), getPayments);

// ============ SALARIES ROUTES ============
router.post('/salaries/generate', authorize('ADMIN', 'ACCOUNTANT'), generateSalaries);
router.post('/salaries/:id/pay', authorize('ADMIN', 'ACCOUNTANT'), paySalary);
router.get('/salaries', getSalaries); // Teachers can view their own

// ============ REPORTS ROUTES ============
router.get('/reports/dashboard', authorize('ADMIN', 'ACCOUNTANT'), getDashboardSummary);
router.get('/reports/cashbook', authorize('ADMIN', 'ACCOUNTANT'), getCashbookReport);
router.get('/reports/income-statement', authorize('ADMIN', 'ACCOUNTANT'), getIncomeStatement);
router.get('/reports/balance-sheet', authorize('ADMIN', 'ACCOUNTANT'), getBalanceSheet);
router.get('/reports/trial-balance', authorize('ADMIN', 'ACCOUNTANT'), getTrialBalance);

export default router;
