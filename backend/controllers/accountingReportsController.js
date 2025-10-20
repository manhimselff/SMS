import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get Cashbook Report
// @route   GET /api/accounting/reports/cashbook
// @access  Private (Admin, Accountant)
export const getCashbookReport = async (req, res) => {
  try {
    const { from, to } = req.query;
    
    const where = {};
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    
    const transactions = await prisma.accountingTransaction.findMany({
      where: {
        ...where,
        type: { in: ['RECEIPT', 'PAYMENT', 'FEE_PAYMENT'] }
      },
      orderBy: { date: 'asc' },
      include: {
        entries: {
          include: {
            account: true
          }
        }
      }
    });
    
    let runningBalance = 0;
    const cashbookEntries = transactions.map(txn => {
      const cashEntry = txn.entries.find(e => 
        e.account?.type === 'ASSET'
      );
      
      const amount = cashEntry?.amount || 0;
      const isReceipt = cashEntry?.entryType === 'DEBIT';
      
      runningBalance += isReceipt ? amount : -amount;
      
      return {
        date: txn.date,
        reference: txn.reference,
        description: txn.description,
        receipts: isReceipt ? amount : 0,
        payments: !isReceipt ? amount : 0,
        balance: runningBalance
      };
    });
    
    const summary = {
      totalReceipts: cashbookEntries.reduce((sum, e) => sum + e.receipts, 0),
      totalPayments: cashbookEntries.reduce((sum, e) => sum + e.payments, 0),
      netCashFlow: 0
    };
    summary.netCashFlow = summary.totalReceipts - summary.totalPayments;
    
    res.json({
      success: true,
      data: {
        entries: cashbookEntries,
        summary
      }
    });
  } catch (error) {
    console.error('Error generating cashbook report:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating cashbook report',
      error: error.message
    });
  }
};

// @desc    Get Income Statement (P&L)
// @route   GET /api/accounting/reports/income-statement
// @access  Private (Admin, Accountant)
export const getIncomeStatement = async (req, res) => {
  try {
    const { from, to } = req.query;
    
    const accounts = await prisma.account.findMany({
      where: {
        type: { in: ['INCOME', 'EXPENSE'] },
        isActive: true
      }
    });
    
    const incomeAccounts = accounts.filter(a => a.type === 'INCOME');
    const expenseAccounts = accounts.filter(a => a.type === 'EXPENSE');
    
    const totalIncome = incomeAccounts.reduce((sum, acc) => sum + acc.balance, 0);
    const totalExpenses = expenseAccounts.reduce((sum, acc) => sum + acc.balance, 0);
    const netIncome = totalIncome - totalExpenses;
    
    res.json({
      success: true,
      data: {
        income: incomeAccounts.map(a => ({
          code: a.code,
          name: a.name,
          amount: a.balance
        })),
        expenses: expenseAccounts.map(a => ({
          code: a.code,
          name: a.name,
          amount: a.balance
        })),
        summary: {
          totalIncome,
          totalExpenses,
          netIncome
        }
      }
    });
  } catch (error) {
    console.error('Error generating income statement:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating income statement',
      error: error.message
    });
  }
};

// @desc    Get Balance Sheet
// @route   GET /api/accounting/reports/balance-sheet
// @access  Private (Admin, Accountant)
export const getBalanceSheet = async (req, res) => {
  try {
    const accounts = await prisma.account.findMany({
      where: {
        type: { in: ['ASSET', 'LIABILITY', 'EQUITY'] },
        isActive: true
      }
    });
    
    const assets = accounts.filter(a => a.type === 'ASSET');
    const liabilities = accounts.filter(a => a.type === 'LIABILITY');
    const equity = accounts.filter(a => a.type === 'EQUITY');
    
    const totalAssets = assets.reduce((sum, acc) => sum + acc.balance, 0);
    const totalLiabilities = liabilities.reduce((sum, acc) => sum + acc.balance, 0);
    const totalEquity = equity.reduce((sum, acc) => sum + acc.balance, 0);
    
    res.json({
      success: true,
      data: {
        assets: assets.map(a => ({
          code: a.code,
          name: a.name,
          amount: a.balance
        })),
        liabilities: liabilities.map(a => ({
          code: a.code,
          name: a.name,
          amount: a.balance
        })),
        equity: equity.map(a => ({
          code: a.code,
          name: a.name,
          amount: a.balance
        })),
        summary: {
          totalAssets,
          totalLiabilities,
          totalEquity,
          liabilitiesAndEquity: totalLiabilities + totalEquity,
          balanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01
        }
      }
    });
  } catch (error) {
    console.error('Error generating balance sheet:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating balance sheet',
      error: error.message
    });
  }
};

// @desc    Get Trial Balance
// @route   GET /api/accounting/reports/trial-balance
// @access  Private (Admin, Accountant)
export const getTrialBalance = async (req, res) => {
  try {
    const accounts = await prisma.account.findMany({
      where: { isActive: true },
      orderBy: { code: 'asc' }
    });
    
    const trialBalanceData = accounts.map(account => {
      const debit = account.balance >= 0 ? account.balance : 0;
      const credit = account.balance < 0 ? Math.abs(account.balance) : 0;
      
      return {
        code: account.code,
        name: account.name,
        type: account.type,
        debit,
        credit
      };
    });
    
    const totalDebits = trialBalanceData.reduce((sum, item) => sum + item.debit, 0);
    const totalCredits = trialBalanceData.reduce((sum, item) => sum + item.credit, 0);
    
    res.json({
      success: true,
      data: {
        accounts: trialBalanceData,
        summary: {
          totalDebits,
          totalCredits,
          difference: totalDebits - totalCredits,
          balanced: Math.abs(totalDebits - totalCredits) < 0.01
        }
      }
    });
  } catch (error) {
    console.error('Error generating trial balance:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating trial balance',
      error: error.message
    });
  }
};

// @desc    Get Accounting Dashboard Summary
// @route   GET /api/accounting/reports/dashboard
// @access  Private (Admin, Accountant)
export const getDashboardSummary = async (req, res) => {
  try {
    const [
      cashAccount,
      bankAccount,
      totalFees,
      totalPaidFees,
      pendingSalaries,
      recentTransactions
    ] = await Promise.all([
      prisma.account.findFirst({ where: { code: '1000' } }),
      prisma.account.findFirst({ where: { code: '1010' } }),
      prisma.studentFee.aggregate({ _sum: { amount: true } }),
      prisma.studentFee.aggregate({ _sum: { paidAmount: true } }),
      prisma.teacherSalary.count({ where: { status: 'PENDING' } }),
      prisma.accountingTransaction.findMany({
        take: 10,
        orderBy: { date: 'desc' },
        include: {
          user: {
            select: {
              email: true
            }
          }
        }
      })
    ]);
    
    res.json({
      success: true,
      data: {
        cashBalance: cashAccount?.balance || 0,
        bankBalance: bankAccount?.balance || 0,
        totalFeesAmount: totalFees._sum.amount || 0,
        totalFeesPaid: totalPaidFees._sum.paidAmount || 0,
        pendingSalaries,
        recentTransactions
      }
    });
  } catch (error) {
    console.error('Error generating dashboard summary:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating dashboard summary',
      error: error.message
    });
  }
};
