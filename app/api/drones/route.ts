import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getOrganizationId } from '@/lib/auth/helpers';

// GET /api/drones - List all drones
export async function GET(request: NextRequest) {
    try {
        // Optional authentication
        const organizationId = await getOrganizationId(request);

        // Get query parameters
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');

        // Build filter
        const where: any = {};
        if (organizationId) {
            where.organizationId = organizationId;
        }
        if (status) {
            where.status = status;
        }

        // Fetch drones
        const drones = await prisma.drone.findMany({
            where,
            include: {
                organization: {
                    select: {
                        id: true,
                        name: true,
                        region: true,
                    },
                },
                missionLogs: {
                    take: 1,
                    orderBy: {
                        timestamp: 'desc',
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });

        return NextResponse.json({
            success: true,
            data: drones,
            count: drones.length,
        });
    } catch (error) {
        console.error('Get drones error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST /api/drones - Create a new drone
export async function POST(request: NextRequest) {
    try {
        // Optional authentication
        const organizationId = await getOrganizationId(request);

        const body = await request.json();
        const {
            serialNumber,
            model,
            batteryLevel = 100,
            status = 'AVAILABLE',
            latitude,
            longitude,
            altitude,
        } = body;

        // Validate required fields
        if (!serialNumber || !model) {
            return NextResponse.json(
                { error: 'Serial number and model are required' },
                { status: 400 }
            );
        }

        // Check if serial number already exists
        const existingDrone = await prisma.drone.findUnique({
            where: { serialNumber },
        });

        if (existingDrone) {
            return NextResponse.json(
                { error: 'Drone with this serial number already exists' },
                { status: 409 }
            );
        }

        // Use first organization if not authenticated
        if (!organizationId) {
            return NextResponse.json(
                { error: 'Organization not found' },
                { status: 400 }
            );
        }

        // Create drone
        const drone = await prisma.drone.create({
            data: {
                serialNumber,
                model,
                batteryLevel,
                status,
                latitude,
                longitude,
                altitude,
                organizationId,
                lastHeartbeat: new Date(),
            },
            include: {
                organization: true,
            },
        });

        return NextResponse.json({
            success: true,
            data: drone,
        }, { status: 201 });
    } catch (error: any) {
        console.error('Create drone error:', error);

        // Handle Prisma unique constraint error
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'Drone with this serial number already exists' },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
