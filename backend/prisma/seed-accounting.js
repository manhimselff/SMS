import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const chartOfAccounts = [
  // ASSETS
  { code: '1000', name: 'Cash', type: 'ASSET', description: 'Cash on hand', balance: 0 },
  { code: '1010', name: 'Bank Account', type: 'ASSET', description: 'Bank account balance', balance: 0 },
  { code: '1020', name: 'Accounts Receivable', type: 'ASSET', description: 'Money owed to school', balance: 0 },
  { code: '1030', name: 'Inventory', type: 'ASSET', description: 'School supplies and books', balance: 0 },
  { code: '1100', name: 'Property & Equipment', type: 'ASSET', description: 'Buildings, furniture, equipment', balance: 0 },
  
  // LIABILITIES
  { code: '2000', name: 'Accounts Payable', type: 'LIABILITY', description: 'Money owed to suppliers', balance: 0 },
  { code: '2010', name: 'Loans Payable', type: 'LIABILITY', description: 'Bank loans and debt', balance: 0 },
  { code: '2020', name: 'Accrued Salaries', type: 'LIABILITY', description: 'Unpaid salary obligations', balance: 0 },
  
  // EQUITY
  { code: '3000', name: 'Owner\'s Equity', type: 'EQUITY', description: 'School capital', balance: 0 },
  { code: '3010', name: 'Retained Earnings', type: 'EQUITY', description: 'Accumulated profits', balance: 0 },
  
  // INCOME
  { code: '4000', name: 'Tuition & Fees Income', type: 'INCOME', description: 'Student fees and tuition', balance: 0 },
  { code: '4010', name: 'Registration Fees', type: 'INCOME', description: 'Student registration fees', balance: 0 },
  { code: '4020', name: 'Examination Fees', type: 'INCOME', description: 'Examination and assessment fees', balance: 0 },
  { code: '4030', name: 'Other Income', type: 'INCOME', description: 'Miscellaneous income', balance: 0 },
  
  // EXPENSES
  { code: '5000', name: 'Salaries & Wages', type: 'EXPENSE', description: 'Teacher and staff salaries', balance: 0 },
  { code: '5010', name: 'Utilities Expense', type: 'EXPENSE', description: 'Electricity, water, internet', balance: 0 },
  { code: '5020', name: 'Rent Expense', type: 'EXPENSE', description: 'Building rent', balance: 0 },
  { code: '5030', name: 'Supplies Expense', type: 'EXPENSE', description: 'Office and teaching supplies', balance: 0 },
  { code: '5040', name: 'Maintenance Expense', type: 'EXPENSE', description: 'Repairs and maintenance', balance: 0 },
  { code: '5050', name: 'Marketing Expense', type: 'EXPENSE', description: 'Advertising and promotion', balance: 0 },
  { code: '5060', name: 'Insurance Expense', type: 'EXPENSE', description: 'Insurance premiums', balance: 0 },
  { code: '5070', name: 'Transportation Expense', type: 'EXPENSE', description: 'Vehicle and transport costs', balance: 0 },
];

async function seedAccounting() {
  console.log('🌱 Seeding Chart of Accounts...');
  
  try {
    // Clear existing accounts (be careful in production!)
    // await prisma.account.deleteMany({});
    
    // Create accounts
    for (const account of chartOfAccounts) {
      const existing = await prisma.account.findUnique({
        where: { code: account.code }
      });
      
      if (!existing) {
        await prisma.account.create({ data: account });
        console.log(`✅ Created account: ${account.code} - ${account.name}`);
      } else {
        console.log(`⏭️  Skipped (exists): ${account.code} - ${account.name}`);
      }
    }
    
    console.log('\n✅ Chart of Accounts seeded successfully!');
    console.log(`\n📊 Summary:`);
    const counts = await prisma.account.groupBy({
      by: ['type'],
      _count: { type: true }
    });
    
    counts.forEach(item => {
      console.log(`   ${item.type}: ${item._count.type} accounts`);
    });
    
  } catch (error) {
    console.error('❌ Error seeding accounts:', error);
    throw error;
  }
}

async function main() {
  await seedAccounting();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
