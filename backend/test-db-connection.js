require('dotenv').config({ path: '../.env' });
const { PrismaClient } = require('@prisma/client');

async function testConnection() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔄 Testing Neon database connection...\n');
    
    // Test 1: Basic connection
    await prisma.$connect();
    console.log('✅ Prisma connected successfully');
    
    // Test 2: Query database info
    const result = await prisma.$queryRaw`SELECT current_database() as db, version() as version`;
    console.log('✅ Database query successful');
    console.log('   Database:', result[0].db);
    console.log('   PostgreSQL:', result[0].version.split(' ')[1]);
    
    // Test 3: Check tables
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `;
    console.log(`\n✅ Found ${tables.length} tables in database:`);
    tables.slice(0, 10).forEach(t => console.log(`   - ${t.table_name}`));
    if (tables.length > 10) console.log(`   ... and ${tables.length - 10} more`);
    
    // Test 4: Check AI tables
    const aiTables = tables.filter(t => t.table_name.startsWith('ai_'));
    console.log(`\n✅ AI Tables: ${aiTables.length}/9`);
    aiTables.forEach(t => console.log(`   - ${t.table_name}`));
    
    // Test 5: Count some records
    const userCount = await prisma.user.count();
    const orderCount = await prisma.order.count();
    const productCount = await prisma.product.count();
    
    console.log('\n📊 Data Summary:');
    console.log(`   Users: ${userCount}`);
    console.log(`   Orders: ${orderCount}`);
    console.log(`   Products: ${productCount}`);
    
    console.log('\n🎉 All database tests passed!');
    console.log('✅ Neon database is working correctly across the entire project\n');
    
    await prisma.$disconnect();
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Database test failed:', error.message);
    if (error.code) console.error('   Error code:', error.code);
    console.error('\n');
    await prisma.$disconnect();
    process.exit(1);
  }
}

testConnection();
