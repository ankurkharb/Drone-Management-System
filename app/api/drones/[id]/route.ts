import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getOrganizationId } from '@/lib/auth/helpers';

// GET /api/drones/[id] - Get a single drone
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const drone = await prisma.drone.findUnique({
            where: { id },
            include: {
                organization: true,
                missionLogs: {
                    take: 10,
                    orderBy: {
                        timestamp: 'desc',
                    },
                },
            },
        });

        if (!drone) {
            return NextResponse.json(
                { error: 'Drone not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: drone,
        });
    } catch (error) {
        console.error('Get drone error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT /api/drones/[id] - Update a drone
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const body = await request.json();
        const {
            serialNumber,
            model,
            batteryLevel,
            status,
            latitude,
            longitude,
            altitude,
        } = body;

        // Check if drone exists
        const existingDrone = await prisma.drone.findUnique({
            where: { id },
        });

        if (!existingDrone) {
            return NextResponse.json(
                { error: 'Drone not found' },
                { status: 404 }
            );
        }

        // Update drone
        const drone = await prisma.drone.update({
            where: { id },
            data: {
                ...(serialNumber && { serialNumber }),
                ...(model && { model }),
                ...(batteryLevel !== undefined && { batteryLevel }),
                ...(status && { status }),
                ...(latitude !== undefined && { latitude }),
                ...(longitude !== undefined && { longitude }),
                ...(altitude !== undefined && { altitude }),
                lastHeartbeat: new Date(),
            },
            include: {
                organization: true,
            },
        });

        return NextResponse.json({
            success: true,
            data: drone,
        });
    } catch (error) {
        console.error('Update drone error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE /api/drones/[id] - Delete a drone
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Check if drone exists
        const existingDrone = await prisma.drone.findUnique({
            where: { id },
        });

        if (!existingDrone) {
            return NextResponse.json(
                { error: 'Drone not found' },
                { status: 404 }
            );
        }

        // Delete related mission logs first
        await prisma.missionLog.deleteMany({
            where: { droneId: id },
        });

        // Delete drone
        await prisma.drone.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: 'Drone deleted successfully',
        });
    } catch (error) {
        console.error('Delete drone error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
