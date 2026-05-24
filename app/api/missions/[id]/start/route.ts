import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

// POST /api/missions/[id]/start - Start a mission
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const body = await request.json();
        const { droneId } = body;

        if (!droneId) {
            return NextResponse.json(
                { error: 'Drone ID is required' },
                { status: 400 }
            );
        }

        // Get mission
        const mission = await prisma.mission.findUnique({
            where: { id },
        });

        if (!mission) {
            return NextResponse.json(
                { error: 'Mission not found' },
                { status: 404 }
            );
        }

        // Check mission status
        if (mission.status !== 'PLANNED' && mission.status !== 'PAUSED') {
            return NextResponse.json(
                { error: `Cannot start mission with status: ${mission.status}` },
                { status: 400 }
            );
        }

        // Get drone
        const drone = await prisma.drone.findUnique({
            where: { id: droneId },
        });

        if (!drone) {
            return NextResponse.json(
                { error: 'Drone not found' },
                { status: 404 }
            );
        }

        // Check drone availability
        if (drone.status !== 'AVAILABLE') {
            return NextResponse.json(
                { error: `Drone is not available. Current status: ${drone.status}` },
                { status: 400 }
            );
        }

        // Start mission
        const updatedMission = await prisma.mission.update({
            where: { id },
            data: {
                status: 'ACTIVE',
                startTime: mission.startTime || new Date(),
            },
        });

        // Update drone status
        await prisma.drone.update({
            where: { id: droneId },
            data: {
                status: 'IN_MISSION',
            },
        });

        // Create mission log
        await prisma.missionLog.create({
            data: {
                missionId: id,
                droneId,
                status: 'ACTIVE',
                progress: 0,
                latitude: drone.latitude,
                longitude: drone.longitude,
                altitude: drone.altitude,
                speed: 0,
                batteryLevel: drone.batteryLevel,
            },
        });

        return NextResponse.json({
            success: true,
            data: updatedMission,
        });
    } catch (error) {
        console.error('Start mission error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
