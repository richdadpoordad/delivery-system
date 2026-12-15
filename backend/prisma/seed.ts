import { PrismaClient, Role } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database initialization...\n');

  try {
    console.log('👑 Creating admin user...');

    // Admin password from .env (ADMIN_EMAIL env variable shows melesemuche70@gmail.com)
    const adminPasswordHash = await bcryptjs.hash('Mele@1234', 12);

    // Clear existing data in correct order (respect foreign keys)
    console.log('🧹 Cleaning existing demo data...');
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.cartItem.deleteMany({});
    await prisma.favorite.deleteMany({});
    await prisma.review.deleteMany({});
    await prisma.refreshToken.deleteMany({});
    await prisma.session.deleteMany({});
    await prisma.otpCode.deleteMany({});
    await prisma.authAuditLog.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.driver.deleteMany({});
    await prisma.vendor.deleteMany({});
    await prisma.address.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('  ✓ All demo data removed\n');

    // Create only the admin user
    const adminUser = {
      id: 'usr_admin_001',
      name: 'System Administrator',
      fullName: 'System Administrator',
      email: 'melesemuche70@gmail.com',
      phone: '+251911234567',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      isActive: true,
      isEmailVerified: true,
      isPhoneVerified: true,
    };

    await prisma.user.create({ data: adminUser });
    console.log(`  ✓ Created admin user: ${adminUser.email}\n`);

    // ═══════════════════════════════════════════════════════════════════════════
    // SUMMARY
    // ═══════════════════════════════════════════════════════════════════════════

    console.log('✅ Database initialization completed!\n');
    console.log('📊 Summary:');
    console.log('  • All demo/sample data removed');
    console.log('  • 1 admin user created');
    console.log('  • System ready for production use\n');

    console.log('🔑 Admin Credentials:');
    console.log('─────────────────────────────────────────');
    console.log('  Email:    melesemuche70@gmail.com');
    console.log('  Password: Mele@1234');
    console.log('─────────────────────────────────────────\n');

    console.log('📝 Next Steps:');
    console.log('  1. Users can register via /register');
    console.log('  2. Admin can add users via admin dashboard');
    console.log('  3. Vendors can add their own products');
    console.log('  4. Drivers can register and get verified\n');

    console.log('🚀 System Status:');
    console.log('  • No demo data in system');
    console.log('  • Clean production-ready database');
    console.log('  • All data will be user-generated\n');
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
