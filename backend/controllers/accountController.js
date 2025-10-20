import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all accounts (Chart of Accounts)
// @route   GET /api/accounting/accounts
// @access  Private (Admin, Accountant)
export const getAccounts = async (req, res) => {
  try {
    const { type, isActive } = req.query;
    
    const where = {};
    if (type) where.type = type;
    if (isActive !== undefined) where.isActive = isActive === 'true';
    
    const accounts = await prisma.account.findMany({
      where,
      orderBy: { code: 'asc' },
      include: {
        _count: {
          select: {
            entries: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      data: accounts
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching accounts',
      error: error.message
    });
  }
};

// @desc    Get single account
// @route   GET /api/accounting/accounts/:id
// @access  Private (Admin, Accountant)
export const getAccount = async (req, res) => {
  try {
    const { id } = req.params;
    
    const account = await prisma.account.findUnique({
      where: { id },
      include: {
        entries: {
          take: 20,
          orderBy: { createdAt: 'desc' },
          include: {
            transaction: true
          }
        }
      }
    });
    
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }
    
    res.json({
      success: true,
      data: account
    });
  } catch (error) {
    console.error('Error fetching account:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching account',
      error: error.message
    });
  }
};

// @desc    Create new account
// @route   POST /api/accounting/accounts
// @access  Private (Admin, Accountant)
export const createAccount = async (req, res) => {
  try {
    const { code, name, type, description, balance } = req.body;
    
    // Validation
    if (!code || !name || !type) {
      return res.status(400).json({
        success: false,
        message: 'Code, name, and type are required'
      });
    }
    
    // Check if code already exists
    const existingAccount = await prisma.account.findUnique({
      where: { code }
    });
    
    if (existingAccount) {
      return res.status(400).json({
        success: false,
        message: 'Account code already exists'
      });
    }
    
    const account = await prisma.account.create({
      data: {
        code,
        name,
        type,
        description,
        balance: balance || 0
      }
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'CREATE_ACCOUNT',
        details: `Created account: ${code} - ${name}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: account
    });
  } catch (error) {
    console.error('Error creating account:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating account',
      error: error.message
    });
  }
};

// @desc    Update account
// @route   PUT /api/accounting/accounts/:id
// @access  Private (Admin, Accountant)
export const updateAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;
    
    const account = await prisma.account.findUnique({
      where: { id }
    });
    
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }
    
    const updatedAccount = await prisma.account.update({
      where: { id },
      data: {
        name: name || account.name,
        description: description !== undefined ? description : account.description,
        isActive: isActive !== undefined ? isActive : account.isActive
      }
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'UPDATE_ACCOUNT',
        details: `Updated account: ${updatedAccount.code} - ${updatedAccount.name}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.json({
      success: true,
      message: 'Account updated successfully',
      data: updatedAccount
    });
  } catch (error) {
    console.error('Error updating account:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating account',
      error: error.message
    });
  }
};

// @desc    Delete account
// @route   DELETE /api/accounting/accounts/:id
// @access  Private (Admin only)
export const deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;
    
    const account = await prisma.account.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            entries: true
          }
        }
      }
    });
    
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }
    
    // Check if account has transactions
    if (account._count.entries > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete account with existing transactions. Please deactivate instead.'
      });
    }
    
    await prisma.account.delete({
      where: { id }
    });
    
    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'DELETE_ACCOUNT',
        details: `Deleted account: ${account.code} - ${account.name}`,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });
    
    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting account',
      error: error.message
    });
  }
};

// @desc    Get account balances summary
// @route   GET /api/accounting/accounts/summary
// @access  Private (Admin, Accountant)
export const getAccountsSummary = async (req, res) => {
  try {
    const accounts = await prisma.account.findMany({
      where: { isActive: true }
    });
    
    const summary = accounts.reduce((acc, account) => {
      if (!acc[account.type]) {
        acc[account.type] = {
          count: 0,
          totalBalance: 0
        };
      }
      acc[account.type].count++;
      acc[account.type].totalBalance += account.balance;
      return acc;
    }, {});
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Error fetching accounts summary:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching summary',
      error: error.message
    });
  }
};
