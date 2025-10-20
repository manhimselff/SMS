import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Generate monthly salaries
// @route   POST /api/accounting/salaries/generate
// @access  Private (Admin, Accountant)
export const generateSalaries = async (req, res) => {
  try {
    const { month, year, teacherIds } = req.body;
    
    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: 'Month and year are required'
      });
    }
    
    // Get teachers to generate salaries for
    const where = {};
    if (teacherIds && teacherIds.length > 0) {
      where.id = { in: teacherIds };
    }
    
    const teachers = await prisma.teacher.findMany({
      where,
      include: {
        user: {
          select: {
            email: true
          }
        }
      }
    });
    
    if (teachers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No teachers found'
      });
    }
    
    const salaries = [];
    
    for (const teacher of teachers) {
      // Check if salary already exists
      const existingSalary = await prisma.teacherSalary.findUnique({
        where: {
          teacherId_month_year: {
            teacherId: teacher.id,
            month,
            year: parseInt(year)
          }
        }
      });
      
      if (existingSalary) {
        continue; // Skip if already generated
      }
      
      // TODO: Get salary details from teacher profile or salary structure
      // For now, using default values
      const basicSalary = 3000; // Default salary
      const allowances = 500;
      const deductions = 200;
      const netSalary = basicSalary + allowances - deductions;
      
      const salary = await prisma.teacherSalary.create({
        data: {
          teacherId: teacher.id,
          month,
          year: parseInt(year),
          basicSalary,
          allowances,
          deductions,
          netSalary,
          generatedBy: req.user.id
        }
      });
      
      salaries.push(salary);
    }
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'GENERATE_SALARIES',
        details: `Generated ${salaries.length} salaries for ${month} ${year}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.status(201).json({
      success: true,
      message: `Generated ${salaries.length} salaries successfully`,
      data: salaries
    });
  } catch (error) {
    console.error('Error generating salaries:', error);
    res.status(500).json({
      success: false,
      message: 'Server error generating salaries',
      error: error.message
    });
  }
};

// @desc    Get all salaries
// @route   GET /api/accounting/salaries
// @access  Private (Admin, Accountant, Teacher - own only)
export const getSalaries = async (req, res) => {
  try {
    const { month, year, status, teacherId } = req.query;
    
    const where = {};
    if (month) where.month = month;
    if (year) where.year = parseInt(year);
    if (status) where.status = status;
    if (teacherId) where.teacherId = teacherId;
    
    // Teachers can only view their own salaries
    if (req.user.role === 'TEACHER') {
      const teacher = await prisma.teacher.findUnique({
        where: { userId: req.user.id }
      });
      where.teacherId = teacher.id;
    }
    
    const salaries = await prisma.teacherSalary.findMany({
      where,
      orderBy: [
        { year: 'desc' },
        { month: 'desc' }
      ],
      include: {
        teacher: {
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
        payment: true
      }
    });
    
    res.json({
      success: true,
      data: salaries
    });
  } catch (error) {
    console.error('Error fetching salaries:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching salaries',
      error: error.message
    });
  }
};

// @desc    Pay salary
// @route   POST /api/accounting/salaries/:id/pay
// @access  Private (Admin, Accountant)
export const paySalary = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentMethod, reference, remarks, bankAccountId, expenseAccountId } = req.body;
    
    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Payment method is required'
      });
    }
    
    const salary = await prisma.teacherSalary.findUnique({
      where: { id },
      include: {
        teacher: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });
    
    if (!salary) {
      return res.status(404).json({
        success: false,
        message: 'Salary not found'
      });
    }
    
    if (salary.status === 'PAID') {
      return res.status(400).json({
        success: false,
        message: 'Salary already paid'
      });
    }
    
    // Get accounts
    const bankAccount = bankAccountId
      ? await prisma.account.findUnique({ where: { id: bankAccountId } })
      : await prisma.account.findFirst({ where: { code: '1010', type: 'ASSET' } });
      
    const expenseAccount = expenseAccountId
      ? await prisma.account.findUnique({ where: { id: expenseAccountId } })
      : await prisma.account.findFirst({ where: { code: '5000', type: 'EXPENSE' } });
    
    if (!bankAccount || !expenseAccount) {
      return res.status(400).json({
        success: false,
        message: 'Bank or Expense account not found'
      });
    }
    
    // Create payment with transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create accounting transaction
      const transaction = await tx.accountingTransaction.create({
        data: {
          date: new Date(),
          type: 'SALARY_PAYMENT',
          reference,
          description: `Salary payment to ${salary.teacher.firstName} ${salary.teacher.lastName} for ${salary.month} ${salary.year}`,
          totalAmount: salary.netSalary,
          createdBy: req.user.id
        }
      });
      
      // 2. Create entries (Debit Salary Expense, Credit Bank)
      await tx.entry.createMany({
        data: [
          {
            transactionId: transaction.id,
            accountId: expenseAccount.id,
            entryType: 'DEBIT',
            amount: salary.netSalary,
            description: `Salary expense: ${salary.teacher.firstName} ${salary.teacher.lastName}`
          },
          {
            transactionId: transaction.id,
            accountId: bankAccount.id,
            entryType: 'CREDIT',
            amount: salary.netSalary,
            description: `Salary payment`
          }
        ]
      });
      
      // 3. Update account balances
      await tx.account.update({
        where: { id: expenseAccount.id },
        data: { balance: { increment: salary.netSalary } }
      });
      
      await tx.account.update({
        where: { id: bankAccount.id },
        data: { balance: { decrement: salary.netSalary } }
      });
      
      // 4. Create salary payment
      const payment = await tx.salaryPayment.create({
        data: {
          salaryId: id,
          transactionId: transaction.id,
          amount: salary.netSalary,
          paymentMethod,
          reference,
          remarks,
          paidBy: req.user.id
        }
      });
      
      // 5. Update salary status
      await tx.teacherSalary.update({
        where: { id },
        data: { status: 'PAID' }
      });
      
      return { payment, transaction };
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'PAY_SALARY',
        details: `Paid salary of $${salary.netSalary} to ${salary.teacher.firstName} ${salary.teacher.lastName}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    const completeSalary = await prisma.teacherSalary.findUnique({
      where: { id },
      include: {
        teacher: {
          select: {
            firstName: true,
            lastName: true
          }
        },
        payment: {
          include: {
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
        }
      }
    });
    
    res.json({
      success: true,
      message: 'Salary paid successfully',
      data: completeSalary
    });
  } catch (error) {
    console.error('Error paying salary:', error);
    res.status(500).json({
      success: false,
      message: 'Server error paying salary',
      error: error.message
    });
  }
};
