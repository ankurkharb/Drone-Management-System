import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../lib/auth/password';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seed...');

    // Create Organizations
    console.log('📦 Creating organizations...');
    const org1 = await prisma.organization.upsert({
        where: { id: 'org-1' },
        update: {},
        create: {
            id: 'org-1',
            name: 'FlytBase Operations',
            region: 'North America',
        },
    });

    console.log('✅ Organizations created');

    // Create Users
    console.log('👥 Creating users...');
    const adminPassword = await hashPassword('admin123');

    const admin = await prisma.user.upsert({
        where: { email: 'admin@flytbase.com' },
        update: {},
        create: {
            name: 'Admin User',
            email: 'admin@flytbase.com',
            password: adminPassword,
            role: 'ADMIN',
            organizationId: org1.id,
        },
    });

    console.log('✅ Users created');

    // Create Drones
    console.log('🚁 Creating drones...');
    const drones = await Promise.all([
        prisma.drone.upsert({
            where: { serialNumber: 'SN-2024-001' },
            update: {},
            create: {
                serialNumber: 'SN-2024-001',
                model: 'DJI Matrice 300',
                batteryLevel: 78,
                status: 'IN_MISSION',
                latitude: 37.7749,
                longitude: -122.4194,
                organizationId: org1.id,
                lastHeartbeat: new Date(),
            },
        }),
        prisma.drone.upsert({
            where: { serialNumber: 'SN-2024-002' },
            update: {},
            create: {
                serialNumber: 'SN-2024-002',
                model: 'DJI Matrice 300',
                batteryLevel: 100,
                status: 'AVAILABLE',
                latitude: 37.7749,
                longitude: -122.4194,
                organizationId: org1.id,
                lastHeartbeat: new Date(),
            },
        }),
        prisma.drone.upsert({
            where: { serialNumber: 'SN-2024-003' },
            update: {},
            create: {
                serialNumber: 'SN-2024-003',
                model: 'DJI Phantom 4 RTK',
                batteryLevel: 92,
                status: 'IN_MISSION',
                latitude: 37.7849,
                longitude: -122.4094,
                organizationId: org1.id,
                lastHeartbeat: new Date(),
            },
        }),
        prisma.drone.upsert({
            where: { serialNumber: 'SN-2024-007' },
            update: {},
            create: {
                serialNumber: 'SN-2024-007',
                model: 'DJI Mavic 3',
                batteryLevel: 100,
                status: 'AVAILABLE',
                latitude: 37.7749,
                longitude: -122.4194,
                organizationId: org1.id,
                lastHeartbeat: new Date(),
            },
        }),
        prisma.drone.upsert({
            where: { serialNumber: 'SN-2024-012' },
            update: {},
            create: {
                serialNumber: 'SN-2024-012',
                model: 'DJI Matrice 300',
                batteryLevel: 45,
                status: 'MAINTENANCE',
                latitude: 37.7749,
                longitude: -122.4194,
                organizationId: org1.id,
                lastHeartbeat: new Date(Date.now() - 15 * 60 * 1000), // 15 min ago
            },
        }),
        prisma.drone.upsert({
            where: { serialNumber: 'SN-2024-015' },
            update: {},
            create: {
                serialNumber: 'SN-2024-015',
                model: 'DJI Phantom 4 RTK',
                batteryLevel: 0,
                status: 'OFFLINE',
                organizationId: org1.id,
                lastHeartbeat: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
            },
        }),
    ]);

    console.log('✅ Drones created');

    console.log('');
    console.log('🎉 Database seeded successfully!');
    console.log('');
    console.log('📋 Summary:');
    console.log(`   - Organizations: 1`);
    console.log(`   - Users: 1`);
    console.log(`   - Drones: ${drones.length}`);
    console.log('');
    console.log('🔐 Test Credentials:');
    console.log('   Admin:');
    console.log('     Email: admin@flytbase.com');
    console.log('     Password: admin123');
}

main()
    .catch((e) => {
        console.error('❌ Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
