import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper: Validate double-entry (debits must equal credits)
const validateDoubleEntry = (entries) => {
  const totalDebits = entries
    .filter(e => e.entryType === 'DEBIT')
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);
    
  const totalCredits = entries
    .filter(e => e.entryType === 'CREDIT')
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);
  
  const difference = Math.abs(totalDebits - totalCredits);
  
  return {
    isValid: difference < 0.01, // Allow for rounding errors
    totalDebits,
    totalCredits,
    difference
  };
};

// @desc    Get all transactions
// @route   GET /api/accounting/transactions
// @access  Private (Admin, Accountant)
export const getTransactions = async (req, res) => {
  try {
    const { type, from, to, page = 1, limit = 20 } = req.query;
    
    const where = {};
    if (type) where.type = type;
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [transactions, total] = await Promise.all([
      prisma.accountingTransaction.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { date: 'desc' },
        include: {
          entries: {
            include: {
              account: true
            }
          },
          user: {
            select: {
              id: true,
              email: true,
              role: true
            }
          }
        }
      }),
      prisma.accountingTransaction.count({ where })
    ]);
    
    res.json({
      success: true,
      data: transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching transactions',
      error: error.message
    });
  }
};

// @desc    Get single transaction
// @route   GET /api/accounting/transactions/:id
// @access  Private (Admin, Accountant)
export const getTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transaction = await prisma.accountingTransaction.findUnique({
      where: { id },
      include: {
        entries: {
          include: {
            account: true
          }
        },
        user: {
          select: {
            id: true,
            email: true,
            role: true
          }
        },
        payments: {
          include: {
            student: true,
            fee: true
          }
        },
        salaryPayment: {
          include: {
            salary: {
              include: {
                teacher: true
              }
            }
          }
        },
        billPayment: {
          include: {
            bill: {
              include: {
                supplier: true
              }
            }
          }
        }
      }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }
    
    res.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    console.error('Error fetching transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching transaction',
      error: error.message
    });
  }
};

// @desc    Create new transaction (journal entry)
// @route   POST /api/accounting/transactions
// @access  Private (Admin, Accountant)
export const createTransaction = async (req, res) => {
  try {
    const { date, type, reference, description, entries } = req.body;
    
    // Validation
    if (!type || !description || !entries || entries.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Type, description, and at least 2 entries are required'
      });
    }
    
    // Validate double-entry
    const validation = validateDoubleEntry(entries);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Transaction not balanced',
        details: {
          totalDebits: validation.totalDebits,
          totalCredits: validation.totalCredits,
          difference: validation.difference
        }
      });
    }
    
    // Verify all accounts exist
    const accountIds = entries.map(e => e.accountId);
    const accounts = await prisma.account.findMany({
      where: { id: { in: accountIds } }
    });
    
    if (accounts.length !== accountIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more accounts do not exist'
      });
    }
    
    // Create transaction with entries in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create transaction
      const transaction = await tx.accountingTransaction.create({
        data: {
          date: date ? new Date(date) : new Date(),
          type,
          reference,
          description,
          totalAmount: validation.totalDebits,
          createdBy: req.user.id
        }
      });
      
      // Create entries
      const entryPromises = entries.map(entry =>
        tx.entry.create({
          data: {
            transactionId: transaction.id,
            accountId: entry.accountId,
            entryType: entry.entryType,
            amount: parseFloat(entry.amount),
            description: entry.description
          }
        })
      );
      
      await Promise.all(entryPromises);
      
      // Update account balances
      for (const entry of entries) {
        const account = accounts.find(a => a.id === entry.accountId);
        let balanceChange = parseFloat(entry.amount);
        
        // For ASSET and EXPENSE: debit increases, credit decreases
        // For LIABILITY, EQUITY, INCOME: credit increases, debit decreases
        if (['ASSET', 'EXPENSE'].includes(account.type)) {
          balanceChange = entry.entryType === 'DEBIT' ? balanceChange : -balanceChange;
        } else {
          balanceChange = entry.entryType === 'CREDIT' ? balanceChange : -balanceChange;
        }
        
        await tx.account.update({
          where: { id: entry.accountId },
          data: {
            balance: {
              increment: balanceChange
            }
          }
        });
      }
      
      return transaction;
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'CREATE_TRANSACTION',
        details: `Created transaction: ${type} - ${description}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    // Fetch complete transaction with entries
    const completeTransaction = await prisma.accountingTransaction.findUnique({
      where: { id: result.id },
      include: {
        entries: {
          include: {
            account: true
          }
        }
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: completeTransaction
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating transaction',
      error: error.message
    });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/accounting/transactions/:id
// @access  Private (Admin only)
export const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    
    const transaction = await prisma.accountingTransaction.findUnique({
      where: { id },
      include: {
        entries: true,
        payments: true,
        salaryPayment: true,
        billPayment: true
      }
    });
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }
    
    // Check if transaction has linked payments
    if (transaction.payments.length > 0 || transaction.salaryPayment || transaction.billPayment) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete transaction with linked payments'
      });
    }
    
    // Reverse account balances and delete transaction
    await prisma.$transaction(async (tx) => {
      // Reverse balances
      for (const entry of transaction.entries) {
        const account = await tx.account.findUnique({
          where: { id: entry.accountId }
        });
        
        let balanceChange = parseFloat(entry.amount);
        
        if (['ASSET', 'EXPENSE'].includes(account.type)) {
          balanceChange = entry.entryType === 'DEBIT' ? -balanceChange : balanceChange;
        } else {
          balanceChange = entry.entryType === 'CREDIT' ? -balanceChange : balanceChange;
        }
        
        await tx.account.update({
          where: { id: entry.accountId },
          data: {
            balance: {
              increment: balanceChange
            }
          }
        });
      }
      
      // Delete transaction (entries will cascade)
      await tx.accountingTransaction.delete({
        where: { id }
      });
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'DELETE_TRANSACTION',
        details: `Deleted transaction: ${transaction.type} - ${transaction.description}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting transaction',
      error: error.message
    });
  }
};
