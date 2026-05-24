'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import BrutalNavbar from '@/components/brutal/BrutalNavbar';
import BrutalCard from '@/components/brutal/BrutalCard';
import BrutalButton from '@/components/brutal/BrutalButton';
import BrutalBadge from '@/components/brutal/BrutalBadge';
import { missionService, droneService } from '@/lib/services/api-service';

// Dynamically import map to avoid SSR issues
const LiveMissionMap = dynamic(
  () => import('@/components/maps/LiveMissionMap'),
  { ssr: false }
);

interface Mission {
  id: string;
  name: string;
  status: string;
  drone?: {
    id: string;
    serialNumber: string;
    batteryLevel: number;
    latitude?: number;
    longitude?: number;
  };
  waypoints?: Array<{
    latitude: number;
    longitude: number;
    sequence: number;
  }>;
  progress?: number;
}

export default function MonitoringPage() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [simulationActive, setSimulationActive] = useState(false);

  useEffect(() => {
    loadActiveMissions();
  }, []);

  // Simulate real-time updates
  useEffect(() => {
    if (!simulationActive || !selectedMission) return;

    const interval = setInterval(() => {
      setSelectedMission(prev => {
        if (!prev || !prev.waypoints || prev.waypoints.length === 0) return prev;
        
        const newProgress = Math.min((prev.progress || 0) + 5, 100);
        const newBattery = Math.max((prev.drone?.batteryLevel || 100) - 1, 0);
        
        // Calculate current waypoint index based on progress
        const waypointIndex = Math.floor((newProgress / 100) * prev.waypoints.length);
        const currentWaypoint = prev.waypoints[Math.min(waypointIndex, prev.waypoints.length - 1)];
        
        // Interpolate position between waypoints for smooth movement
        let newLat = currentWaypoint.latitude;
        let newLng = currentWaypoint.longitude;
        
        if (waypointIndex < prev.waypoints.length - 1) {
          const nextWaypoint = prev.waypoints[waypointIndex + 1];
          const progressInSegment = ((newProgress / 100) * prev.waypoints.length) - waypointIndex;
          
          newLat = currentWaypoint.latitude + (nextWaypoint.latitude - currentWaypoint.latitude) * progressInSegment;
          newLng = currentWaypoint.longitude + (nextWaypoint.longitude - currentWaypoint.longitude) * progressInSegment;
        }
        
        return {
          ...prev,
          progress: newProgress,
          drone: prev.drone ? {
            ...prev.drone,
            batteryLevel: newBattery,
            latitude: newLat,
            longitude: newLng,
          } : undefined,
        };
      });
    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [simulationActive, selectedMission?.id]);

  const loadActiveMissions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await missionService.getAll({ status: 'ACTIVE' });
      
      // If no active missions, use mock data
      if (!response.data || response.data.length === 0) {
        console.log('No active missions found, using mock data');
        const mockMissions = getMockMissions();
        setMissions(mockMissions);
        if (mockMissions.length > 0) {
          setSelectedMission(mockMissions[0]);
        }
        setError('No active missions in database. Using demo data.');
      } else {
        setMissions(response.data);
        if (response.data.length > 0) {
          setSelectedMission(response.data[0]);
        }
      }
    } catch (err: any) {
      console.error('Failed to load missions:', err);
      setError(err.message || 'Failed to load missions');
      // Use mock data
      const mockMissions = getMockMissions();
      setMissions(mockMissions);
      if (mockMissions.length > 0) {
        setSelectedMission(mockMissions[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  const getMockMissions = (): Mission[] => [
    {
      id: '1',
      name: 'Site Survey Alpha',
      status: 'ACTIVE',
      progress: 45,
      drone: {
        id: 'drn-1',
        serialNumber: 'DRN-001',
        batteryLevel: 78,
        latitude: 37.7749,
        longitude: -122.4194,
      },
      waypoints: [
        { latitude: 37.7749, longitude: -122.4194, sequence: 0 },
        { latitude: 37.7749, longitude: -122.4144, sequence: 1 },
        { latitude: 37.7699, longitude: -122.4144, sequence: 2 },
        { latitude: 37.7699, longitude: -122.4194, sequence: 3 },
      ],
    },
    {
      id: '2',
      name: 'Infrastructure Inspection',
      status: 'ACTIVE',
      progress: 72,
      drone: {
        id: 'drn-2',
        serialNumber: 'DRN-003',
        batteryLevel: 92,
        latitude: 37.7849,
        longitude: -122.4094,
      },
      waypoints: [
        { latitude: 37.7849, longitude: -122.4094, sequence: 0 },
        { latitude: 37.7849, longitude: -122.4044, sequence: 1 },
        { latitude: 37.7799, longitude: -122.4044, sequence: 2 },
      ],
    },
  ];

  const handlePauseMission = async (missionId: string) => {
    try {
      await missionService.pause(missionId);
      loadActiveMissions();
    } catch (err: any) {
      alert(err.message || 'Failed to pause mission');
    }
  };

  const handleAbortMission = async (missionId: string) => {
    if (!confirm('Are you sure you want to abort this mission?')) return;
    
    try {
      await missionService.abort(missionId, 'Aborted from monitoring');
      loadActiveMissions();
    } catch (err: any) {
      alert(err.message || 'Failed to abort mission');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <BrutalNavbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="mb-4 text-4xl">🔄</div>
              <p className="text-xl font-bold">Loading Missions...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <BrutalNavbar />
      
      <main className="mx-auto max-w-[1800px] px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-black uppercase">Live Monitoring</h1>
            <p className="text-lg font-medium text-gray-600">
              Real-time mission tracking and drone telemetry
            </p>
          </div>
          <div className="flex gap-3">
            <BrutalButton
              onClick={() => setSimulationActive(!simulationActive)}
              variant={simulationActive ? 'success' : 'default'}
            >
              {simulationActive ? '⏸️ Stop' : '▶️ Start'} Simulation
            </BrutalButton>
            <BrutalButton onClick={loadActiveMissions} variant="secondary">
              🔄 Refresh
            </BrutalButton>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 border-4 border-brutal-red bg-red-50 p-4">
            <p className="font-bold text-brutal-red">⚠️ {error}</p>
            <p className="text-sm text-gray-600">Using mock data for demonstration.</p>
          </div>
        )}

        {missions.length === 0 ? (
          <BrutalCard>
            <div className="py-12 text-center">
              <div className="mb-4 text-6xl">📡</div>
              <h2 className="mb-2 text-2xl font-black">No Active Missions</h2>
              <p className="text-gray-600">Start a mission to see real-time monitoring</p>
            </div>
          </BrutalCard>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Mission List */}
            <div className="space-y-4">
              <BrutalCard>
                <h2 className="mb-4 text-2xl font-black uppercase">Active Missions</h2>
                <div className="space-y-3">
                  {missions.map(mission => (
                    <div
                      key={mission.id}
                      onClick={() => setSelectedMission(mission)}
                      className={`cursor-pointer border-2 p-3 transition-all ${
                        selectedMission?.id === mission.id
                          ? 'border-brutal-blue bg-brutal-blue text-white'
                          : 'border-brutal-black bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <h3 className="font-bold">{mission.name}</h3>
                        <BrutalBadge status={mission.status} size="sm" />
                      </div>
                      <p className="text-sm">
                        Drone: {mission.drone?.serialNumber || 'N/A'}
                      </p>
                      <div className="mt-2">
                        <div className="mb-1 flex justify-between text-xs font-bold">
                          <span>Progress</span>
                          <span>{mission.progress || 0}%</span>
                        </div>
                        <div className={`h-2 border-2 ${
                          selectedMission?.id === mission.id
                            ? 'border-white bg-brutal-blue'
                            : 'border-brutal-black bg-white'
                        }`}>
                          <div
                            className={selectedMission?.id === mission.id
                              ? 'h-full bg-white'
                              : 'h-full bg-brutal-green'
                            }
                            style={{ width: `${mission.progress || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </BrutalCard>
            </div>

            {/* Map and Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Map */}
              <BrutalCard>
                <h2 className="mb-4 text-2xl font-black uppercase">
                  {selectedMission?.name || 'Select a Mission'}
                </h2>
                {selectedMission && (
                  <LiveMissionMap
                    mission={selectedMission}
                    dronePosition={selectedMission.drone ? {
                      lat: selectedMission.drone.latitude || 37.7749,
                      lng: selectedMission.drone.longitude || -122.4194,
                    } : undefined}
                    currentWaypoint={Math.floor(((selectedMission.progress || 0) / 100) * (selectedMission.waypoints?.length || 1))}
                    progress={selectedMission.progress || 0}
                  />
                )}
              </BrutalCard>

              {/* Telemetry */}
              {selectedMission && (
                <div className="grid gap-6 md:grid-cols-2">
                  {/* Drone Status */}
                  <BrutalCard>
                    <h3 className="mb-4 text-xl font-black uppercase">Drone Status</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-bold text-gray-600">Serial Number</p>
                        <p className="text-lg font-black">
                          {selectedMission.drone?.serialNumber || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-600">Battery Level</p>
                        <div className="mt-1">
                          <div className="mb-1 flex justify-between text-sm font-bold">
                            <span>Battery</span>
                            <span className={
                              (selectedMission.drone?.batteryLevel || 0) < 30
                                ? 'text-brutal-red'
                                : ''
                            }>
                              {selectedMission.drone?.batteryLevel || 0}%
                            </span>
                          </div>
                          <div className="h-4 border-2 border-brutal-black bg-white">
                            <div
                              className={`h-full ${
                                (selectedMission.drone?.batteryLevel || 0) < 30
                                  ? 'bg-brutal-red'
                                  : (selectedMission.drone?.batteryLevel || 0) < 60
                                  ? 'bg-brutal-yellow'
                                  : 'bg-brutal-green'
                              }`}
                              style={{ width: `${selectedMission.drone?.batteryLevel || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-600">Position</p>
                        <p className="font-mono text-sm">
                          {selectedMission.drone?.latitude?.toFixed(6) || 'N/A'},{' '}
                          {selectedMission.drone?.longitude?.toFixed(6) || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </BrutalCard>

                  {/* Mission Progress */}
                  <BrutalCard>
                    <h3 className="mb-4 text-xl font-black uppercase">Mission Progress</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-bold text-gray-600">Status</p>
                        <BrutalBadge status={selectedMission.status} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-600">Completion</p>
                        <div className="mt-1">
                          <div className="mb-1 flex justify-between text-sm font-bold">
                            <span>Progress</span>
                            <span>{selectedMission.progress || 0}%</span>
                          </div>
                          <div className="h-4 border-2 border-brutal-black bg-white">
                            <div
                              className="h-full bg-brutal-blue"
                              style={{ width: `${selectedMission.progress || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-600">Waypoints</p>
                        <p className="text-lg font-black">
                          {selectedMission.waypoints?.length || 0} total
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-600">ETA</p>
                        <p className="text-lg font-black">
                          {Math.round(((100 - (selectedMission.progress || 0)) / 100) * 15)} min
                        </p>
                      </div>
                    </div>
                  </BrutalCard>
                </div>
              )}

              {/* Controls */}
              {selectedMission && (
                <BrutalCard variant="accent">
                  <h3 className="mb-4 text-xl font-black uppercase">Mission Controls</h3>
                  <div className="flex gap-3">
                    <BrutalButton
                      onClick={() => handlePauseMission(selectedMission.id)}
                      variant="secondary"
                    >
                      ⏸️ Pause Mission
                    </BrutalButton>
                    <BrutalButton
                      onClick={() => handleAbortMission(selectedMission.id)}
                      variant="danger"
                    >
                      🛑 Abort Mission
                    </BrutalButton>
                  </div>
                </BrutalCard>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
