import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

// GET /api/missions/[id] - Get a single mission
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const mission = await prisma.mission.findUnique({
            where: { id },
            include: {
                organization: true,
                waypoints: {
                    orderBy: {
                        sequence: 'asc',
                    },
                },
                missionLogs: {
                    orderBy: {
                        timestamp: 'desc',
                    },
                    include: {
                        drone: true,
                    },
                },
                report: true,
            },
        });

        if (!mission) {
            return NextResponse.json(
                { error: 'Mission not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            data: mission,
        });
    } catch (error) {
        console.error('Get mission error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT /api/missions/[id] - Update a mission
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const body = await request.json();
        const {
            name,
            description,
            status,
            altitude,
            speed,
            overlapPercentage,
        } = body;

        // Check if mission exists
        const existingMission = await prisma.mission.findUnique({
            where: { id },
        });

        if (!existingMission) {
            return NextResponse.json(
                { error: 'Mission not found' },
                { status: 404 }
            );
        }

        // Update mission
        const mission = await prisma.mission.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(description !== undefined && { description }),
                ...(status && { status }),
                ...(altitude !== undefined && { altitude }),
                ...(speed !== undefined && { speed }),
                ...(overlapPercentage !== undefined && { overlapPercentage }),
            },
            include: {
                organization: true,
                waypoints: {
                    orderBy: {
                        sequence: 'asc',
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            data: mission,
        });
    } catch (error) {
        console.error('Update mission error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE /api/missions/[id] - Delete a mission
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Check if mission exists
        const existingMission = await prisma.mission.findUnique({
            where: { id },
        });

        if (!existingMission) {
            return NextResponse.json(
                { error: 'Mission not found' },
                { status: 404 }
            );
        }

        // Delete mission (cascades to waypoints and logs)
        await prisma.mission.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: 'Mission deleted successfully',
        });
    } catch (error) {
        console.error('Delete mission error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
