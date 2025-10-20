import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all fees
// @route   GET /api/accounting/fees
// @access  Private (Admin, Accountant)
export const getFees = async (req, res) => {
  try {
    const { studentId, status, term, page = 1, limit = 20 } = req.query;
    
    const where = {};
    if (studentId) where.studentId = studentId;
    if (status) where.status = status;
    if (term) where.term = term;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [fees, total] = await Promise.all([
      prisma.studentFee.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          student: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              user: {
                select: {
                  email: true
                }
              }
            }
          },
          payments: {
            include: {
              receiver: {
                select: {
                  email: true
                }
              }
            }
          }
        }
      }),
      prisma.studentFee.count({ where })
    ]);
    
    res.json({
      success: true,
      data: fees,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching fees:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching fees',
      error: error.message
    });
  }
};

// @desc    Get student fees
// @route   GET /api/accounting/fees/student/:studentId
// @access  Private
export const getStudentFees = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    // Check authorization
    if (req.user.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { id: studentId }
      });
      
      if (!student || student.userId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view these fees'
        });
      }
    }
    
    const fees = await prisma.studentFee.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
      include: {
        payments: {
          orderBy: { paymentDate: 'desc' }
        }
      }
    });
    
    const summary = fees.reduce((acc, fee) => {
      acc.totalAmount += fee.amount;
      acc.totalPaid += fee.paidAmount;
      acc.totalPending += (fee.amount - fee.paidAmount);
      return acc;
    }, { totalAmount: 0, totalPaid: 0, totalPending: 0 });
    
    res.json({
      success: true,
      data: {
        fees,
        summary
      }
    });
  } catch (error) {
    console.error('Error fetching student fees:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching student fees',
      error: error.message
    });
  }
};

// @desc    Create new fee
// @route   POST /api/accounting/fees
// @access  Private (Admin, Accountant)
export const createFee = async (req, res) => {
  try {
    const { studentId, name, description, amount, dueDate, term, academicYear } = req.body;
    
    // Validation
    if (!studentId || !name || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Student ID, name, and amount are required'
      });
    }
    
    // Verify student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId }
    });
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    const fee = await prisma.studentFee.create({
      data: {
        studentId,
        name,
        description,
        amount: parseFloat(amount),
        dueDate: dueDate ? new Date(dueDate) : null,
        term: term || 'Term 1',
        academicYear: academicYear || '2024/2025'
      },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'CREATE_FEE',
        details: `Created fee for ${student.firstName} ${student.lastName}: ${name} - $${amount}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Fee created successfully',
      data: fee
    });
  } catch (error) {
    console.error('Error creating fee:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating fee',
      error: error.message
    });
  }
};

// @desc    Update fee
// @route   PUT /api/accounting/fees/:id
// @access  Private (Admin, Accountant)
export const updateFee = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, amount, dueDate, status } = req.body;
    
    const fee = await prisma.studentFee.findUnique({
      where: { id }
    });
    
    if (!fee) {
      return res.status(404).json({
        success: false,
        message: 'Fee not found'
      });
    }
    
    const updatedFee = await prisma.studentFee.update({
      where: { id },
      data: {
        name: name || fee.name,
        description: description !== undefined ? description : fee.description,
        amount: amount ? parseFloat(amount) : fee.amount,
        dueDate: dueDate ? new Date(dueDate) : fee.dueDate,
        status: status || fee.status
      },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'UPDATE_FEE',
        details: `Updated fee: ${updatedFee.name}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.json({
      success: true,
      message: 'Fee updated successfully',
      data: updatedFee
    });
  } catch (error) {
    console.error('Error updating fee:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating fee',
      error: error.message
    });
  }
};

// @desc    Delete fee
// @route   DELETE /api/accounting/fees/:id
// @access  Private (Admin only)
export const deleteFee = async (req, res) => {
  try {
    const { id } = req.params;
    
    const fee = await prisma.studentFee.findUnique({
      where: { id },
      include: {
        payments: true
      }
    });
    
    if (!fee) {
      return res.status(404).json({
        success: false,
        message: 'Fee not found'
      });
    }
    
    if (fee.payments.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete fee with existing payments'
      });
    }
    
    await prisma.studentFee.delete({
      where: { id }
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'DELETE_FEE',
        details: `Deleted fee: ${fee.name}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.json({
      success: true,
      message: 'Fee deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting fee:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting fee',
      error: error.message
    });
  }
};

// @desc    Get fees summary/statistics
// @route   GET /api/accounting/fees/summary
// @access  Private (Admin, Accountant)
export const getFeesSummary = async (req, res) => {
  try {
    const { term, academicYear } = req.query;
    
    const where = {};
    if (term) where.term = term;
    if (academicYear) where.academicYear = academicYear;
    
    const fees = await prisma.studentFee.findMany({
      where
    });
    
    const summary = fees.reduce((acc, fee) => {
      acc.totalFees++;
      acc.totalAmount += fee.amount;
      acc.totalPaid += fee.paidAmount;
      acc.totalPending += (fee.amount - fee.paidAmount);
      
      if (fee.status === 'PAID') acc.paidCount++;
      if (fee.status === 'PENDING') acc.pendingCount++;
      if (fee.status === 'PARTIAL') acc.partialCount++;
      
      return acc;
    }, {
      totalFees: 0,
      totalAmount: 0,
      totalPaid: 0,
      totalPending: 0,
      paidCount: 0,
      pendingCount: 0,
      partialCount: 0
    });
    
    summary.collectionRate = summary.totalAmount > 0 
      ? ((summary.totalPaid / summary.totalAmount) * 100).toFixed(2) 
      : 0;
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Error fetching fees summary:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching fees summary',
      error: error.message
    });
  }
};
