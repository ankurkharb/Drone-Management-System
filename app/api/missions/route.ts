import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getOrganizationId } from '@/lib/auth/helpers';

// GET /api/missions - List all missions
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

        // Fetch missions
        const missions = await prisma.mission.findMany({
            where,
            include: {
                organization: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                waypoints: {
                    orderBy: {
                        sequence: 'asc',
                    },
                },
                missionLogs: {
                    take: 1,
                    orderBy: {
                        timestamp: 'desc',
                    },
                    include: {
                        drone: {
                            select: {
                                id: true,
                                serialNumber: true,
                                batteryLevel: true,
                                latitude: true,
                                longitude: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                updatedAt: 'desc',
            },
        });

        // Transform to include drone and progress
        const transformedMissions = missions.map(m => ({
            ...m,
            drone: m.missionLogs[0]?.drone,
            progress: m.missionLogs[0]?.progress || 0,
        }));

        return NextResponse.json({
            success: true,
            data: transformedMissions,
            count: transformedMissions.length,
        });
    } catch (error) {
        console.error('Get missions error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST /api/missions - Create a new mission
export async function POST(request: NextRequest) {
    try {
        // Optional authentication
        const organizationId = await getOrganizationId(request);

        if (!organizationId) {
            return NextResponse.json(
                { error: 'Organization not found' },
                { status: 400 }
            );
        }

        const body = await request.json();
        const {
            name,
            description,
            areaGeojson,
            patternType,
            altitude,
            speed,
            overlapPercentage,
            waypoints,
        } = body;

        // Validate required fields
        if (!name || !patternType || !altitude) {
            return NextResponse.json(
                { error: 'Name, pattern type, and altitude are required' },
                { status: 400 }
            );
        }

        // Create mission with waypoints
        const mission = await prisma.mission.create({
            data: {
                name,
                description,
                areaGeojson,
                patternType,
                altitude,
                speed,
                overlapPercentage,
                organizationId,
                waypoints: {
                    create: waypoints?.map((wp: any, index: number) => ({
                        latitude: wp.latitude,
                        longitude: wp.longitude,
                        altitude: wp.altitude || altitude,
                        sequence: wp.sequence !== undefined ? wp.sequence : index,
                        action: wp.action,
                        duration: wp.duration,
                    })) || [],
                },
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
        }, { status: 201 });
    } catch (error) {
        console.error('Create mission error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
