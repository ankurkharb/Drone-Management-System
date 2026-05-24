import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

// POST /api/missions/[id]/pause - Pause a mission
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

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
        if (mission.status !== 'ACTIVE') {
            return NextResponse.json(
                { error: `Cannot pause mission with status: ${mission.status}` },
                { status: 400 }
            );
        }

        // Pause mission
        const updatedMission = await prisma.mission.update({
            where: { id },
            data: {
                status: 'PAUSED',
            },
        });

        return NextResponse.json({
            success: true,
            data: updatedMission,
        });
    } catch (error) {
        console.error('Pause mission error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
