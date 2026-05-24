import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

// POST /api/missions/[id]/abort - Abort a mission
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const body = await request.json();
        const { reason } = body;

        // Get mission with logs
        const mission = await prisma.mission.findUnique({
            where: { id },
            include: {
                missionLogs: {
                    take: 1,
                    orderBy: {
                        timestamp: 'desc',
                    },
                },
            },
        });

        if (!mission) {
            return NextResponse.json(
                { error: 'Mission not found' },
                { status: 404 }
            );
        }

        // Check mission status
        if (mission.status === 'COMPLETED' || mission.status === 'ABORTED') {
            return NextResponse.json(
                { error: `Cannot abort mission with status: ${mission.status}` },
                { status: 400 }
            );
        }

        // Abort mission
        const updatedMission = await prisma.mission.update({
            where: { id },
            data: {
                status: 'ABORTED',
                endTime: new Date(),
            },
        });

        // Update drone status if there's an active drone
        if (mission.missionLogs.length > 0 && mission.missionLogs[0].droneId) {
            await prisma.drone.update({
                where: { id: mission.missionLogs[0].droneId },
                data: {
                    status: 'AVAILABLE',
                },
            });
        }

        // Create abort log
        if (mission.missionLogs.length > 0 && mission.missionLogs[0].droneId) {
            await prisma.missionLog.create({
                data: {
                    missionId: id,
                    droneId: mission.missionLogs[0].droneId,
                    status: 'ABORTED',
                    errorMessage: reason || 'Mission aborted',
                    progress: mission.missionLogs[0].progress || 0,
                    latitude: mission.missionLogs[0].latitude,
                    longitude: mission.missionLogs[0].longitude,
                    altitude: mission.missionLogs[0].altitude,
                    speed: 0,
                    batteryLevel: mission.missionLogs[0].batteryLevel,
                },
            });
        }

        return NextResponse.json({
            success: true,
            data: updatedMission,
        });
    } catch (error) {
        console.error('Abort mission error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
