import { PrismaClient, Role } from '@prisma/client';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database initialization...\n');

  try {
    console.log('👑 Creating admin user...');

    // Credentials come from the environment. The fallback is dev-only.
    const adminEmail = process.env.ADMIN_EMAIL || 'melesemuche70@gmail.com';
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword && process.env.NODE_ENV === 'production') {
      throw new Error('ADMIN_PASSWORD must be set in production');
    }
    const adminPasswordHash = await bcryptjs.hash(adminPassword || 'Mele@1234', 12);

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
      email: adminEmail,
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
