import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function deleteUnverifiedUsers() {
  try {
    // Delete all users where isEmailVerified is false (except admin)
    const result = await prisma.user.deleteMany({
      where: {
        AND: [
          { isEmailVerified: false },
          { NOT: { email: 'melesemuche70@gmail.com' } } // Keep admin
        ]
      }
    });

    console.log(`✅ Deleted ${result.count} unverified user(s)`);
    
    // List remaining users
    const remainingUsers = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isEmailVerified: true,
        isActive: true
      }
    });
    
    console.log('\n📋 Remaining users:');
    remainingUsers.forEach(user => {
      console.log(`  - ${user.name} <${user.email}> [${user.role}] ${user.isEmailVerified ? '✓ Verified' : '✗ Unverified'}`);
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

deleteUnverifiedUsers();
