import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Record fee payment
// @route   POST /api/accounting/payments
// @access  Private (Admin, Accountant)
export const recordPayment = async (req, res) => {
  try {
    const { feeId, amount, paymentMethod, reference, remarks, cashAccountId, incomeAccountId } = req.body;
    
    // Validation
    if (!feeId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Fee ID, amount, and payment method are required'
      });
    }
    
    // Get fee details
    const fee = await prisma.studentFee.findUnique({
      where: { id: feeId },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });
    
    if (!fee) {
      return res.status(404).json({
        success: false,
        message: 'Fee not found'
      });
    }
    
    const paymentAmount = parseFloat(amount);
    const remainingAmount = fee.amount - fee.paidAmount;
    
    if (paymentAmount > remainingAmount) {
      return res.status(400).json({
        success: false,
        message: `Payment amount ($${paymentAmount}) exceeds remaining balance ($${remainingAmount})`
      });
    }
    
    // Get default accounts if not provided
    const cashAccount = cashAccountId 
      ? await prisma.account.findUnique({ where: { id: cashAccountId } })
      : await prisma.account.findFirst({ where: { code: '1000', type: 'ASSET' } });
      
    const incomeAccount = incomeAccountId
      ? await prisma.account.findUnique({ where: { id: incomeAccountId } })
      : await prisma.account.findFirst({ where: { code: '4000', type: 'INCOME' } });
    
    if (!cashAccount || !incomeAccount) {
      return res.status(400).json({
        success: false,
        message: 'Cash or Income account not found. Please configure chart of accounts first.'
      });
    }
    
    // Create payment with transaction in atomic operation
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create accounting transaction
      const transaction = await tx.accountingTransaction.create({
        data: {
          date: new Date(),
          type: 'FEE_PAYMENT',
          reference,
          description: `Fee payment from ${fee.student.firstName} ${fee.student.lastName} for ${fee.name}`,
          totalAmount: paymentAmount,
          createdBy: req.user.id
        }
      });
      
      // 2. Create journal entries (Debit Cash, Credit Income)
      await tx.entry.createMany({
        data: [
          {
            transactionId: transaction.id,
            accountId: cashAccount.id,
            entryType: 'DEBIT',
            amount: paymentAmount,
            description: `Payment received from ${fee.student.firstName} ${fee.student.lastName}`
          },
          {
            transactionId: transaction.id,
            accountId: incomeAccount.id,
            entryType: 'CREDIT',
            amount: paymentAmount,
            description: `Fee income: ${fee.name}`
          }
        ]
      });
      
      // 3. Update account balances
      await tx.account.update({
        where: { id: cashAccount.id },
        data: { balance: { increment: paymentAmount } }
      });
      
      await tx.account.update({
        where: { id: incomeAccount.id },
        data: { balance: { increment: paymentAmount } }
      });
      
      // 4. Create payment record
      const payment = await tx.feePayment.create({
        data: {
          feeId,
          studentId: fee.studentId,
          transactionId: transaction.id,
          amount: paymentAmount,
          paymentMethod,
          reference,
          remarks,
          receivedBy: req.user.id
        }
      });
      
      // 5. Update fee status and paid amount
      const newPaidAmount = fee.paidAmount + paymentAmount;
      let newStatus = 'PENDING';
      
      if (newPaidAmount >= fee.amount) {
        newStatus = 'PAID';
      } else if (newPaidAmount > 0) {
        newStatus = 'PARTIAL';
      }
      
      await tx.studentFee.update({
        where: { id: feeId },
        data: {
          paidAmount: newPaidAmount,
          status: newStatus
        }
      });
      
      return { payment, transaction };
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'RECORD_PAYMENT',
        details: `Recorded payment of $${paymentAmount} for ${fee.name} from ${fee.student.firstName} ${fee.student.lastName}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    // Fetch complete payment with relations
    const completePayment = await prisma.feePayment.findUnique({
      where: { id: result.payment.id },
      include: {
        fee: true,
        student: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        transaction: {
          include: {
            entries: {
              include: {
                account: true
              }
            }
          }
        }
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: completePayment
    });
  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error recording payment',
      error: error.message
    });
  }
};

// @desc    Get all payments
// @route   GET /api/accounting/payments
// @access  Private (Admin, Accountant)
export const getPayments = async (req, res) => {
  try {
    const { studentId, from, to, page = 1, limit = 20 } = req.query;
    
    const where = {};
    if (studentId) where.studentId = studentId;
    if (from || to) {
      where.paymentDate = {};
      if (from) where.paymentDate.gte = new Date(from);
      if (to) where.paymentDate.lte = new Date(to);
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [payments, total] = await Promise.all([
      prisma.feePayment.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { paymentDate: 'desc' },
        include: {
          fee: true,
          student: {
            select: {
              firstName: true,
              lastName: true
            }
          },
          receiver: {
            select: {
              email: true
            }
          }
        }
      }),
      prisma.feePayment.count({ where })
    ]);
    
    res.json({
      success: true,
      data: payments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching payments',
      error: error.message
    });
  }
};

// @desc    Get payment receipt
// @route   GET /api/accounting/payments/:id/receipt
// @access  Private
export const getPaymentReceipt = async (req, res) => {
  try {
    const { id } = req.params;
    
    const payment = await prisma.feePayment.findUnique({
      where: { id },
      include: {
        fee: true,
        student: {
          select: {
            firstName: true,
            lastName: true,
            user: {
              select: {
                email: true
              }
            }
          }
        },
        receiver: {
          select: {
            email: true
          }
        },
        transaction: {
          include: {
            entries: {
              include: {
                account: true
              }
            }
          }
        }
      }
    });
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }
    
    // Check authorization for students
    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { id: payment.studentId }
      });
      
      if (!student || student.userId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this receipt'
        });
      }
    }
    
    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    console.error('Error fetching receipt:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching receipt',
      error: error.message
    });
  }
};
