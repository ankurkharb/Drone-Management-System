import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyToken } from '@/lib/auth/jwt';

// GET /api/dashboard/stats - Get dashboard statistics
export async function GET(request: NextRequest) {
    try {
        // Optional authentication - if no token, use first organization
        let organizationId: string | undefined = undefined;

        const authHeader = request.headers.get('authorization');
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const decoded = verifyToken(token);
            if (decoded) {
                organizationId = decoded.organizationId;
            }
        }

        // If no auth, get first organization
        if (!organizationId) {
            const firstOrg = await prisma.organization.findFirst();
            if (firstOrg) {
                organizationId = firstOrg.id;
            }
        }

        // Build organization filter
        const orgFilter = organizationId ? { organizationId } : {};

        // Get total drones
        const totalDrones = await prisma.drone.count({
            where: orgFilter,
        });

        // Get available drones
        const dronesAvailable = await prisma.drone.count({
            where: {
                ...orgFilter,
                status: 'AVAILABLE',
            },
        });

        // Get active missions
        const activeMissions = await prisma.mission.count({
            where: {
                ...orgFilter,
                status: 'ACTIVE',
            },
        });

        // Get completed missions today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const completedToday = await prisma.mission.count({
            where: {
                ...orgFilter,
                status: 'COMPLETED',
                endTime: {
                    gte: today,
                },
            },
        });

        // Get drone status breakdown
        const dronesByStatus = await prisma.drone.groupBy({
            by: ['status'],
            where: orgFilter,
            _count: true,
        });

        // Get mission status breakdown
        const missionsByStatus = await prisma.mission.groupBy({
            by: ['status'],
            where: orgFilter,
            _count: true,
        });

        // Get recent missions (last 5)
        const recentMissions = await prisma.mission.findMany({
            where: orgFilter,
            take: 5,
            orderBy: {
                updatedAt: 'desc',
            },
            include: {
                missionLogs: {
                    take: 1,
                    orderBy: {
                        timestamp: 'desc',
                    },
                    include: {
                        drone: {
                            select: {
                                serialNumber: true,
                            },
                        },
                    },
                },
            },
        });

        // Get active drones (last 5)
        const activeDrones = await prisma.drone.findMany({
            where: {
                ...orgFilter,
                status: {
                    in: ['IN_MISSION', 'AVAILABLE', 'MAINTENANCE'],
                },
            },
            take: 5,
            orderBy: {
                lastHeartbeat: 'desc',
            },
        });

        // Calculate fleet health (average battery)
        const fleetBatteryAvg = await prisma.drone.aggregate({
            where: orgFilter,
            _avg: {
                batteryLevel: true,
            },
        });

        return NextResponse.json({
            success: true,
            data: {
                stats: {
                    totalDrones,
                    dronesAvailable,
                    activeMissions,
                    completedToday,
                    fleetHealth: Math.round(fleetBatteryAvg._avg.batteryLevel || 0),
                },
                dronesByStatus: dronesByStatus.reduce((acc: Record<string, number>, item: any) => {
                    acc[item.status] = item._count;
                    return acc;
                }, {} as Record<string, number>),
                missionsByStatus: missionsByStatus.reduce((acc: Record<string, number>, item: any) => {
                    acc[item.status] = item._count;
                    return acc;
                }, {} as Record<string, number>),
                recentMissions: recentMissions.map((m: any) => ({
                    id: m.id,
                    name: m.name,
                    status: m.status,
                    progress: m.missionLogs[0]?.progress || 0,
                    drone: m.missionLogs[0]?.drone.serialNumber || 'N/A',
                })),
                activeDrones: activeDrones.map((d: any) => ({
                    id: d.serialNumber,
                    battery: d.batteryLevel,
                    status: d.status,
                    location: d.latitude && d.longitude
                        ? `${d.latitude.toFixed(4)}, ${d.longitude.toFixed(4)}`
                        : 'Unknown',
                })),
            },
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
