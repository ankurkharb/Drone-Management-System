import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getOrganizationId } from '@/lib/auth/helpers';

// GET /api/reports - List all reports
export async function GET(request: NextRequest) {
    try {
        // Optional authentication
        const organizationId = await getOrganizationId(request);

        // Build filter
        const where: any = {};
        if (organizationId) {
            where.mission = {
                organizationId,
            };
        }

        // Fetch reports
        const reports = await prisma.report.findMany({
            where,
            include: {
                mission: {
                    select: {
                        id: true,
                        name: true,
                        status: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return NextResponse.json({
            success: true,
            data: reports,
            count: reports.length,
        });
    } catch (error) {
        console.error('Get reports error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST /api/reports - Generate a new report
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { missionId } = body;

        if (!missionId) {
            return NextResponse.json(
                { error: 'Mission ID is required' },
                { status: 400 }
            );
        }

        // Get mission with all data
        const mission = await prisma.mission.findUnique({
            where: { id: missionId },
            include: {
                waypoints: true,
                missionLogs: {
                    orderBy: {
                        timestamp: 'asc',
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

        // Calculate metrics
        const logs = mission.missionLogs;
        const waypoints = mission.waypoints;

        // Total distance (simplified calculation)
        let totalDistance = 0;
        for (let i = 1; i < logs.length; i++) {
            const prev = logs[i - 1];
            const curr = logs[i];
            if (prev.latitude && prev.longitude && curr.latitude && curr.longitude) {
                const dist = calculateDistance(
                    prev.latitude,
                    prev.longitude,
                    curr.latitude,
                    curr.longitude
                );
                totalDistance += dist;
            }
        }

        // Duration
        const duration = mission.endTime && mission.startTime
            ? Math.floor((mission.endTime.getTime() - mission.startTime.getTime()) / 1000)
            : 0;

        // Coverage area (simplified - using bounding box)
        const coverageArea = calculateCoverageArea(waypoints);

        // Completion rate
        const completedWaypoints = logs.filter(l => l.currentWaypoint !== null).length;
        const totalWaypoints = waypoints.length;
        const completionRate = totalWaypoints > 0
            ? Math.round((completedWaypoints / totalWaypoints) * 100)
            : 0;

        // Average speed and battery
        const avgSpeed = logs.length > 0
            ? logs.reduce((sum, l) => sum + (l.speed || 0), 0) / logs.length
            : 0;

        const avgBattery = logs.length > 0
            ? logs.reduce((sum, l) => sum + (l.batteryLevel || 0), 0) / logs.length
            : 0;

        // Create report
        const report = await prisma.report.create({
            data: {
                missionId,
                totalDistance,
                duration,
                coverageArea,
                completionRate,
                waypointsCompleted: completedWaypoints,
                waypointsTotal: totalWaypoints,
                averageSpeed: avgSpeed,
                averageBattery: avgBattery,
                incidents: logs.filter(l => l.errorMessage).map(l => ({
                    timestamp: l.timestamp,
                    message: l.errorMessage,
                })),
                metadata: {
                    patternType: mission.patternType,
                    altitude: mission.altitude,
                    overlapPercentage: mission.overlapPercentage,
                },
            },
            include: {
                mission: true,
            },
        });

        return NextResponse.json({
            success: true,
            data: report,
        }, { status: 201 });
    } catch (error) {
        console.error('Generate report error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Helper function to calculate distance between two points (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

// Helper function to calculate coverage area
function calculateCoverageArea(waypoints: any[]): number {
    if (waypoints.length < 3) return 0;

    // Simple bounding box area calculation
    const lats = waypoints.map(w => w.latitude);
    const lons = waypoints.map(w => w.longitude);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    const width = calculateDistance(minLat, minLon, minLat, maxLon);
    const height = calculateDistance(minLat, minLon, maxLat, minLon);

    return width * height; // Area in square meters
}
