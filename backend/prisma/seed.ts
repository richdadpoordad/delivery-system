import { PrismaClient, Role } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...\n');

  try {
    console.log('👥 Creating test users...');

    const passwordHash = await bcryptjs.hash('Password123!', 12);

    const testUsers = [
      {
        id: 'usr_admin_001',
        name: 'Admin User',
        email: 'admin@berrydelivery.com',
        phone: '+251911000001',
        passwordHash,
        role: Role.ADMINISTRATOR,
        isActive: true,
        isEmailVerified: true,
      },
      {
        id: 'usr_buyer_001',
        name: 'Selam Buyer',
        email: 'buyer@berrydelivery.com',
        phone: '+251911000002',
        passwordHash,
        role: Role.BUYER,
        isActive: true,
        isEmailVerified: true,
      },
      {
        id: 'usr_driver_001',
        name: 'Biruk Driver',
        email: 'driver@berrydelivery.com',
        phone: '+251911000003',
        passwordHash,
        role: Role.DELIVERY_WORKER,
        isActive: true,
        isEmailVerified: true,
      },
      {
        id: 'usr_farmer_001',
        name: 'Addis Farmer',
        email: 'farmer@berrydelivery.com',
        phone: '+251911000004',
        passwordHash,
        role: Role.FARMER,
        isActive: true,
        isEmailVerified: true,
      },
      {
        id: 'usr_buyer_002',
        name: 'Abeba Buyer',
        email: 'abeba@berrydelivery.com',
        phone: '+251911000005',
        passwordHash,
        role: Role.BUYER,
        isActive: true,
        isEmailVerified: true,
      },
      {
        id: 'usr_driver_002',
        name: 'Tadesse Driver',
        email: 'tadesse@berrydelivery.com',
        phone: '+251911000006',
        passwordHash,
        role: Role.DELIVERY_WORKER,
        isActive: true,
        isEmailVerified: true,
      },
      {
        id: 'usr_farmer_002',
        name: 'Yohannes Farmer',
        email: 'yohannes@berrydelivery.com',
        phone: '+251911000007',
        passwordHash,
        role: Role.FARMER,
        isActive: true,
        isEmailVerified: true,
      },
    ];

    // Clear existing data in correct order (respect foreign keys)
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.refreshToken.deleteMany({});
    await prisma.driver.deleteMany({});
    await prisma.vendor.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.user.deleteMany({});

    // Create users
    for (const user of testUsers) {
      await prisma.user.create({ data: user });
      console.log(`  ✓ Created ${user.role} - ${user.name}`);
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // SEED DRIVERS
    // ═══════════════════════════════════════════════════════════════════════════

    console.log('\n🚚 Creating drivers...');

    await prisma.driver.deleteMany({});

    const driver1User = await prisma.user.findUnique({ where: { id: 'usr_driver_001' } });
    const driver2User = await prisma.user.findUnique({ where: { id: 'usr_driver_002' } });

    const driver1 = driver1User
      ? await prisma.driver.create({
          data: {
            userId: driver1User.id,
            vehicleType: 'MOTORCYCLE',
            licensePlate: 'AA-001-AA',
            vehicleMake: 'Honda',
            vehicleModel: 'Wave',
            vehicleYear: 2022,
            licenseNumber: 'DL123456',
            isVerified: true,
            isOnline: true,
            rating: 4.8,
            reviewCount: 245,
            totalDeliveries: 500,
          },
        })
      : null;

    const driver2 = driver2User
      ? await prisma.driver.create({
          data: {
            userId: driver2User.id,
            vehicleType: 'CAR',
            licensePlate: 'AA-002-AA',
            vehicleMake: 'Toyota',
            vehicleModel: 'Corolla',
            vehicleYear: 2021,
            licenseNumber: 'DL123457',
            isVerified: true,
            isOnline: true,
            rating: 4.9,
            reviewCount: 312,
            totalDeliveries: 650,
          },
        })
      : null;

    if (driver1) console.log(`  ✓ Created driver: ${driver1.licensePlate}`);
    if (driver2) console.log(`  ✓ Created driver: ${driver2.licensePlate}`);

    console.log('\n🏪 Creating vendors...');

    const farmer1 = await prisma.user.findUnique({ where: { id: 'usr_farmer_001' } });
    const farmer2 = await prisma.user.findUnique({ where: { id: 'usr_farmer_002' } });

    const vendor1 = farmer1
      ? await prisma.vendor.create({
          data: {
            userId: farmer1.id,
            storeName: "Addis Fresh Farm",
            description: 'Fresh organic produce directly from farm to door',
            phone: farmer1.phone,
            email: farmer1.email,
            category: 'FARM',
            address: 'Farm Road, Addis Ababa',
            city: 'Addis Ababa',
            deliveryRadius: 10,
            minOrderAmount: 0,
            deliveryFee: 50,
            avgPrepTime: 30,
            isOpen: true,
          },
        })
      : null;

    const vendor2 = farmer2
      ? await prisma.vendor.create({
          data: {
            userId: farmer2.id,
            storeName: "Yohannes Organic Garden",
            description: 'Premium organic fruits and vegetables',
            phone: farmer2.phone,
            email: farmer2.email,
            category: 'FARM',
            address: 'Garden Street, Addis Ababa',
            city: 'Addis Ababa',
            deliveryRadius: 8,
            minOrderAmount: 0,
            deliveryFee: 40,
            avgPrepTime: 25,
            isOpen: true,
          },
        })
      : null;

    if (vendor1) console.log(`  ✓ Created vendor: ${vendor1.storeName}`);
    if (vendor2) console.log(`  ✓ Created vendor: ${vendor2.storeName}`);

    // ═══════════════════════════════════════════════════════════════════════════
    // SEED PRODUCTS
    // ═══════════════════════════════════════════════════════════════════════════

    console.log('\n🍇 Creating products...');

    if (vendor1 && vendor2) {
      const products = [
        // Vendor 1 - Fruits
        { vendorId: vendor1.id, name: 'Fresh Strawberries', description: 'Delicious red strawberries', price: 199.99, imageUrl: '🍓', stock: 50, isAvailable: true, tags: ['fresh', 'fruit', 'organic'] },
        { vendorId: vendor1.id, name: 'Organic Blueberries', description: 'Premium blueberries', price: 249.99, imageUrl: '🫐', stock: 40, isAvailable: true, tags: ['fresh', 'fruit', 'organic'] },
        { vendorId: vendor1.id, name: 'Ripe Bananas', description: 'Fresh yellow bananas', price: 49.99, imageUrl: '🍌', stock: 100, isAvailable: true, tags: ['fresh', 'fruit'] },
        { vendorId: vendor1.id, name: 'Juicy Oranges', description: 'Fresh citrus oranges', price: 89.99, imageUrl: '🍊', stock: 60, isAvailable: true, tags: ['fresh', 'fruit', 'citrus'] },

        // Vendor 2 - Fruits
        { vendorId: vendor2.id, name: 'Sweet Apples', description: 'Crispy red and green apples', price: 79.99, imageUrl: '🍎', stock: 80, isAvailable: true, tags: ['fresh', 'fruit'] },
        { vendorId: vendor2.id, name: 'Tropical Mangoes', description: 'Golden ripe mangoes', price: 159.99, imageUrl: '🥭', stock: 35, isAvailable: true, tags: ['fresh', 'fruit', 'tropical'] },

        // Vendor 1 - Vegetables
        { vendorId: vendor1.id, name: 'Fresh Tomatoes', description: 'Ripe tomatoes for salads', price: 69.99, imageUrl: '🍅', stock: 75, isAvailable: true, tags: ['fresh', 'vegetable'] },
        { vendorId: vendor1.id, name: 'Crispy Lettuce', description: 'Fresh green lettuce', price: 49.99, imageUrl: '🥬', stock: 50, isAvailable: true, tags: ['fresh', 'vegetable', 'organic'] },
        { vendorId: vendor1.id, name: 'Bell Peppers Mix', description: 'Assorted colored peppers', price: 89.99, imageUrl: '🫑', stock: 45, isAvailable: true, tags: ['fresh', 'vegetable'] },

        // Vendor 2 - Vegetables
        { vendorId: vendor2.id, name: 'Carrots Bundle', description: 'Fresh orange carrots', price: 59.99, imageUrl: '🥕', stock: 70, isAvailable: true, tags: ['fresh', 'vegetable'] },
        { vendorId: vendor2.id, name: 'Broccoli Crowns', description: 'Fresh green broccoli', price: 79.99, imageUrl: '🥦', stock: 40, isAvailable: true, tags: ['fresh', 'vegetable', 'organic'] },
        { vendorId: vendor2.id, name: 'Cucumber Pack', description: 'Fresh cucumbers', price: 39.99, imageUrl: '🥒', stock: 60, isAvailable: true, tags: ['fresh', 'vegetable'] },
      ];

      for (const product of products) {
        await prisma.product.create({ data: product });
        console.log(`  ✓ Created ${product.imageUrl} ${product.name}`);
      }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // SEED ORDERS
    // ═══════════════════════════════════════════════════════════════════════════

    console.log('\n📦 Creating sample orders...');

    const buyer = await prisma.user.findUnique({ where: { id: 'usr_buyer_001' } });
    const driverUser = await prisma.user.findUnique({ where: { id: 'usr_driver_001' } });
    const driver = driverUser ? await prisma.driver.findUnique({ where: { userId: driverUser.id } }) : null;

    if (buyer && driver && vendor1) {
      const strawberries = await prisma.product.findFirst({ where: { name: 'Fresh Strawberries' } });
      const blueberries = await prisma.product.findFirst({ where: { name: 'Organic Blueberries' } });

      if (strawberries && blueberries) {
        const idempotencyKey = `seed_order_${Date.now()}`;
        const order = await prisma.order.create({
          data: {
            idempotencyKey,
            customerId: buyer.id,
            vendorId: vendor1.id,
            driverId: driver.id,
            subtotal: strawberries.price * 2 + blueberries.price,
            deliveryFee: 50,
            total: strawberries.price * 2 + blueberries.price + 50,
            status: 'DELIVERED',
            paymentMethod: 'TELEBIRR',
            paymentStatus: 'COMPLETED',
            deliveryAddress: '123 Main Street, Addis Ababa, Ethiopia',
            items: {
              create: [
                { productId: strawberries.id, productName: strawberries.name, unitPrice: strawberries.price, qty: 2 },
                { productId: blueberries.id, productName: blueberries.name, unitPrice: blueberries.price, qty: 1 },
              ],
            },
          },
        });
        console.log(`  ✓ Created sample order: ${order.id}`);
      }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // SEED REFRESH TOKENS
    // ═══════════════════════════════════════════════════════════════════════════

    console.log('\n🔐 Creating refresh tokens...');

    await prisma.refreshToken.deleteMany({});

    const tokenUser = await prisma.user.findUnique({ where: { id: 'usr_buyer_001' } });
    if (tokenUser) {
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await prisma.refreshToken.create({
        data: {
          token: `refresh_token_seed_${Date.now()}`,
          userId: tokenUser.id,
          expiresAt,
        },
      });
      console.log(`  ✓ Created refresh token for ${tokenUser.name}`);
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // SUMMARY
    // ═══════════════════════════════════════════════════════════════════════════

    console.log('\n✅ Database seed completed!\n');
    console.log('📊 Summary:');
    console.log('  • 7 test users created');
    console.log('  • 2 vendors created');
    console.log('  • 12 products created');
    console.log('  • 1 sample order created\n');

    console.log('🔑 Test Credentials:');
    console.log('─────────────────────────────────────────');
    console.log('  Admin:   admin@berrydelivery.com');
    console.log('  Buyer:   buyer@berrydelivery.com');
    console.log('  Driver:  driver@berrydelivery.com');
    console.log('  Farmer:  farmer@berrydelivery.com');
    console.log('  Password: Password123!');
    console.log('─────────────────────────────────────────\n');

    console.log('🚀 Quick Start:');
    console.log('  1. npm run dev (start backend)');
    console.log('  2. Visit http://localhost:3001');
    console.log('  3. Login with test credentials\n');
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
