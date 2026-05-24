'use client';

import { useEffect, useState } from 'react';
import BrutalNavbar from '@/components/brutal/BrutalNavbar';
import StatCard from '@/components/dashboard/StatCard';
import BrutalCard from '@/components/brutal/BrutalCard';
import BrutalBadge from '@/components/brutal/BrutalBadge';
import BrutalButton from '@/components/brutal/BrutalButton';
import Link from 'next/link';
import { dashboardService } from '@/lib/services/api-service';

interface DashboardStats {
  stats: {
    totalDrones: number;
    dronesAvailable: number;
    activeMissions: number;
    completedToday: number;
    fleetHealth: number;
  };
  recentMissions: Array<{
    id: string;
    name: string;
    status: string;
    progress: number;
    drone: string;
  }>;
  activeDrones: Array<{
    id: string;
    battery: number;
    status: string;
    location: string;
  }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardService.getStats();
      setStats(response.data);
    } catch (err: any) {
      console.error('Failed to load dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
      // Fallback to mock data if API fails
      setStats(getMockData());
    } finally {
      setLoading(false);
    }
  };

  // Mock data fallback
  const getMockData = (): DashboardStats => ({
    stats: {
      totalDrones: 24,
      activeMissions: 3,
      dronesAvailable: 18,
      completedToday: 5,
      fleetHealth: 85,
    },
    recentMissions: [
      { id: '1', name: 'Site Survey Alpha', status: 'ACTIVE', progress: 65, drone: 'DRN-001' },
      { id: '2', name: 'Infrastructure Inspection', status: 'ACTIVE', progress: 42, drone: 'DRN-003' },
      { id: '3', name: 'Perimeter Scan Beta', status: 'PLANNED', progress: 0, drone: 'DRN-007' },
      { id: '4', name: 'Agricultural Survey', status: 'COMPLETED', progress: 100, drone: 'DRN-002' },
    ],
    activeDrones: [
      { id: 'DRN-001', battery: 78, status: 'IN_MISSION', location: 'Zone A' },
      { id: 'DRN-003', battery: 92, status: 'IN_MISSION', location: 'Zone C' },
      { id: 'DRN-007', battery: 100, status: 'AVAILABLE', location: 'Base' },
      { id: 'DRN-012', battery: 45, status: 'MAINTENANCE', location: 'Hangar' },
    ],
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <BrutalNavbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="mb-4 text-4xl">🔄</div>
              <p className="text-xl font-bold">Loading Dashboard...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const dashboardStats = stats || getMockData();

  return (
    <div className="min-h-screen bg-gray-50">
      <BrutalNavbar />
      
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-black uppercase">Dashboard</h1>
            <p className="text-lg font-medium text-gray-600">
              Real-time overview of your drone fleet operations
            </p>
          </div>
          <BrutalButton onClick={loadDashboardData} variant="secondary">
            🔄 Refresh
          </BrutalButton>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 border-4 border-brutal-red bg-red-50 p-4">
            <p className="font-bold text-brutal-red">⚠️ {error}</p>
            <p className="text-sm text-gray-600">Using mock data. Please login to see real data.</p>
          </div>
        )}

        {/* Stats Grid */}
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Total Drones"
            value={dashboardStats.stats.totalDrones}
            icon="🚁"
            variant="info"
            subtitle="Fleet size"
          />
          <StatCard
            title="Active Missions"
            value={dashboardStats.stats.activeMissions}
            icon="🗺️"
            variant="warning"
            subtitle="In progress"
          />
          <StatCard
            title="Available Drones"
            value={dashboardStats.stats.dronesAvailable}
            icon="✅"
            variant="success"
            subtitle="Ready to deploy"
          />
          <StatCard
            title="Completed Today"
            value={dashboardStats.stats.completedToday}
            icon="📊"
            variant="default"
            subtitle="Missions finished"
          />
          <StatCard
            title="Fleet Health"
            value={`${dashboardStats.stats.fleetHealth}%`}
            icon="🔋"
            variant={dashboardStats.stats.fleetHealth > 70 ? 'success' : 'warning'}
            subtitle="Avg battery"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Missions */}
          <BrutalCard>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black uppercase">Recent Missions</h2>
              <Link href="/missions">
                <BrutalButton variant="secondary" size="sm">
                  View All
                </BrutalButton>
              </Link>
            </div>

            <div className="space-y-4">
              {dashboardStats.recentMissions.map((mission) => (
                <div
                  key={mission.id}
                  className="border-2 border-brutal-black bg-white p-4"
                >
                  <div className="mb-2 flex items-start justify-between">
                    <div>
                      <h3 className="font-bold">{mission.name}</h3>
                      <p className="text-sm text-gray-600">Drone: {mission.drone}</p>
                    </div>
                    <BrutalBadge status={mission.status} size="sm" />
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-sm font-medium">
                      <span>Progress</span>
                      <span>{mission.progress}%</span>
                    </div>
                    <div className="h-3 border-2 border-brutal-black bg-white">
                      <div
                        className="h-full bg-brutal-blue"
                        style={{ width: `${mission.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </BrutalCard>

          {/* Active Drones */}
          <BrutalCard>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black uppercase">Fleet Status</h2>
              <Link href="/fleet">
                <BrutalButton variant="secondary" size="sm">
                  Manage Fleet
                </BrutalButton>
              </Link>
            </div>

            <div className="space-y-4">
              {dashboardStats.activeDrones.map((drone) => (
                <div
                  key={drone.id}
                  className="border-2 border-brutal-black bg-white p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold">{drone.id}</h3>
                      <p className="text-sm text-gray-600">{drone.location}</p>
                    </div>
                    <BrutalBadge status={drone.status} size="sm" />
                  </div>

                  {/* Battery Level */}
                  <div>
                    <div className="mb-1 flex justify-between text-sm font-medium">
                      <span>Battery</span>
                      <span className={drone.battery < 50 ? 'text-brutal-red' : ''}>
                        {drone.battery}%
                      </span>
                    </div>
                    <div className="h-3 border-2 border-brutal-black bg-white">
                      <div
                        className={`h-full ${
                          drone.battery < 30
                            ? 'bg-brutal-red'
                            : drone.battery < 60
                            ? 'bg-brutal-yellow'
                            : 'bg-brutal-green'
                        }`}
                        style={{ width: `${drone.battery}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </BrutalCard>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <BrutalCard variant="accent">
            <h2 className="mb-4 text-2xl font-black uppercase">Quick Actions</h2>
            <div className="flex flex-wrap gap-4">
              <Link href="/missions">
                <BrutalButton variant="primary">
                  🗺️ Plan New Mission
                </BrutalButton>
              </Link>
              <Link href="/fleet">
                <BrutalButton variant="default">
                  🚁 Add Drone
                </BrutalButton>
              </Link>
              <Link href="/monitoring">
                <BrutalButton variant="success">
                  📡 Live Monitoring
                </BrutalButton>
              </Link>
              <Link href="/reports">
                <BrutalButton variant="default">
                  📊 View Reports
                </BrutalButton>
              </Link>
            </div>
          </BrutalCard>
        </div>
      </main>
    </div>
  );
}
