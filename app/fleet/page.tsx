'use client';

import { useState, useEffect } from 'react';
import BrutalNavbar from '@/components/brutal/BrutalNavbar';
import BrutalCard from '@/components/brutal/BrutalCard';
import BrutalButton from '@/components/brutal/BrutalButton';
import BrutalBadge from '@/components/brutal/BrutalBadge';
import BrutalModal from '@/components/brutal/BrutalModal';
import BrutalInput from '@/components/brutal/BrutalInput';
import { droneService } from '@/lib/services/api-service';

interface Drone {
  id: string;
  serialNumber: string;
  model: string;
  batteryLevel: number;
  status: 'AVAILABLE' | 'IN_MISSION' | 'MAINTENANCE' | 'OFFLINE';
  latitude?: number;
  longitude?: number;
  lastHeartbeat?: string;
  organization?: {
    name: string;
    region: string;
  };
}

export default function FleetPage() {
  const [drones, setDrones] = useState<Drone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDrone, setEditingDrone] = useState<Drone | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Form state
  const [formData, setFormData] = useState<{
    serialNumber: string;
    model: string;
    batteryLevel: number;
    status: 'AVAILABLE' | 'IN_MISSION' | 'MAINTENANCE' | 'OFFLINE';
    latitude: number;
    longitude: number;
  }>({
    serialNumber: '',
    model: '',
    batteryLevel: 100,
    status: 'AVAILABLE',
    latitude: 37.7749,
    longitude: -122.4194,
  });

  useEffect(() => {
    loadDrones();
  }, [filterStatus]);

  const loadDrones = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const filters = filterStatus !== 'ALL' ? { status: filterStatus } : undefined;
      const response = await droneService.getAll(filters);
      
      setDrones(response.data);
    } catch (err: any) {
      console.error('Failed to load drones:', err);
      setError(err.message || 'Failed to load drones');
      // Use mock data as fallback
      setDrones(getMockDrones());
    } finally {
      setLoading(false);
    }
  };

  const getMockDrones = (): Drone[] => [
    {
      id: '1',
      serialNumber: 'DRN-001',
      model: 'DJI Matrice 300',
      batteryLevel: 78,
      status: 'IN_MISSION',
      latitude: 37.7749,
      longitude: -122.4194,
      organization: { name: 'FlytBase', region: 'North America' },
    },
    {
      id: '2',
      serialNumber: 'DRN-002',
      model: 'DJI Mavic 3 Enterprise',
      batteryLevel: 100,
      status: 'AVAILABLE',
      latitude: 37.7849,
      longitude: -122.4094,
      organization: { name: 'FlytBase', region: 'North America' },
    },
    {
      id: '3',
      serialNumber: 'DRN-003',
      model: 'Autel EVO II Pro',
      batteryLevel: 45,
      status: 'MAINTENANCE',
      latitude: 37.7649,
      longitude: -122.4294,
      organization: { name: 'FlytBase', region: 'North America' },
    },
  ];

  const handleAddDrone = async () => {
    try {
      await droneService.create(formData);
      setIsAddModalOpen(false);
      resetForm();
      loadDrones();
    } catch (err: any) {
      alert(err.message || 'Failed to add drone. Please login first.');
    }
  };

  const handleUpdateDrone = async () => {
    if (!editingDrone) return;
    
    try {
      await droneService.update(editingDrone.id, formData);
      setEditingDrone(null);
      resetForm();
      loadDrones();
    } catch (err: any) {
      alert(err.message || 'Failed to update drone. Please login first.');
    }
  };

  const handleDeleteDrone = async (id: string) => {
    if (!confirm('Are you sure you want to delete this drone?')) return;
    
    try {
      await droneService.delete(id);
      loadDrones();
    } catch (err: any) {
      alert(err.message || 'Failed to delete drone. Admin access required.');
    }
  };

  const openEditModal = (drone: Drone) => {
    setEditingDrone(drone);
    setFormData({
      serialNumber: drone.serialNumber,
      model: drone.model,
      batteryLevel: drone.batteryLevel,
      status: drone.status,
      latitude: drone.latitude || 37.7749,
      longitude: drone.longitude || -122.4194,
    });
  };

  const resetForm = () => {
    setFormData({
      serialNumber: '',
      model: '',
      batteryLevel: 100,
      status: 'AVAILABLE',
      latitude: 37.7749,
      longitude: -122.4194,
    });
  };

  const filteredDrones = filterStatus === 'ALL' 
    ? drones 
    : drones.filter(d => d.status === filterStatus);

  const stats = {
    total: drones.length,
    available: drones.filter(d => d.status === 'AVAILABLE').length,
    inMission: drones.filter(d => d.status === 'IN_MISSION').length,
    maintenance: drones.filter(d => d.status === 'MAINTENANCE').length,
    offline: drones.filter(d => d.status === 'OFFLINE').length,
    avgBattery: drones.length > 0 
      ? Math.round(drones.reduce((sum, d) => sum + d.batteryLevel, 0) / drones.length)
      : 0,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <BrutalNavbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="mb-4 text-4xl">🔄</div>
              <p className="text-xl font-bold">Loading Fleet...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <BrutalNavbar />
      
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-black uppercase">Fleet Management</h1>
            <p className="text-lg font-medium text-gray-600">
              Manage your drone fleet and monitor status
            </p>
          </div>
          <div className="flex gap-3">
            <BrutalButton onClick={loadDrones} variant="secondary">
              🔄 Refresh
            </BrutalButton>
            <BrutalButton onClick={() => setIsAddModalOpen(true)} variant="primary">
              ➕ Add Drone
            </BrutalButton>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 border-4 border-brutal-red bg-red-50 p-4">
            <p className="font-bold text-brutal-red">⚠️ {error}</p>
            <p className="text-sm text-gray-600">Using mock data. Please login to see real data.</p>
          </div>
        )}

        {/* Stats */}
        <div className="mb-8 grid gap-6 md:grid-cols-6">
          <BrutalCard variant="default">
            <div className="text-3xl font-black">{stats.total}</div>
            <div className="text-sm font-bold uppercase text-gray-600">Total Drones</div>
          </BrutalCard>
          <BrutalCard variant="success">
            <div className="text-3xl font-black">{stats.available}</div>
            <div className="text-sm font-bold uppercase text-gray-600">Available</div>
          </BrutalCard>
          <BrutalCard variant="warning">
            <div className="text-3xl font-black">{stats.inMission}</div>
            <div className="text-sm font-bold uppercase text-gray-600">In Mission</div>
          </BrutalCard>
          <BrutalCard variant="default">
            <div className="text-3xl font-black">{stats.maintenance}</div>
            <div className="text-sm font-bold uppercase text-gray-600">Maintenance</div>
          </BrutalCard>
          <BrutalCard variant="default">
            <div className="text-3xl font-black">{stats.offline}</div>
            <div className="text-sm font-bold uppercase text-gray-600">Offline</div>
          </BrutalCard>
          <BrutalCard variant="accent">
            <div className="text-3xl font-black">{stats.avgBattery}%</div>
            <div className="text-sm font-bold uppercase text-gray-600">Avg Battery</div>
          </BrutalCard>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-3">
          {['ALL', 'AVAILABLE', 'IN_MISSION', 'MAINTENANCE', 'OFFLINE'].map(status => (
            <BrutalButton
              key={status}
              onClick={() => setFilterStatus(status)}
              variant={filterStatus === status ? 'primary' : 'default'}
              size="sm"
            >
              {status.replace('_', ' ')}
            </BrutalButton>
          ))}
        </div>

        {/* Drone Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDrones.map(drone => (
            <BrutalCard key={drone.id}>
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-black">{drone.serialNumber}</h3>
                  <p className="text-sm font-medium text-gray-600">{drone.model}</p>
                </div>
                <BrutalBadge status={drone.status} />
              </div>

              {/* Battery */}
              <div className="mb-4">
                <div className="mb-1 flex justify-between text-sm font-bold">
                  <span>Battery</span>
                  <span className={drone.batteryLevel < 30 ? 'text-brutal-red' : ''}>
                    {drone.batteryLevel}%
                  </span>
                </div>
                <div className="h-3 border-2 border-brutal-black bg-white">
                  <div
                    className={`h-full ${
                      drone.batteryLevel < 30
                        ? 'bg-brutal-red'
                        : drone.batteryLevel < 60
                        ? 'bg-brutal-yellow'
                        : 'bg-brutal-green'
                    }`}
                    style={{ width: `${drone.batteryLevel}%` }}
                  />
                </div>
              </div>

              {/* Location */}
              {drone.latitude && drone.longitude && (
                <div className="mb-4 text-sm">
                  <p className="font-bold">Location</p>
                  <p className="font-mono text-xs text-gray-600">
                    {drone.latitude.toFixed(4)}, {drone.longitude.toFixed(4)}
                  </p>
                </div>
              )}

              {/* Organization */}
              {drone.organization && (
                <div className="mb-4 text-sm">
                  <p className="font-bold">Organization</p>
                  <p className="text-gray-600">{drone.organization.name}</p>
                  <p className="text-xs text-gray-500">{drone.organization.region}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <BrutalButton
                  onClick={() => openEditModal(drone)}
                  variant="default"
                  size="sm"
                  className="flex-1"
                >
                  ✏️ Edit
                </BrutalButton>
                <BrutalButton
                  onClick={() => handleDeleteDrone(drone.id)}
                  variant="danger"
                  size="sm"
                  className="flex-1"
                >
                  🗑️ Delete
                </BrutalButton>
              </div>
            </BrutalCard>
          ))}
        </div>

        {filteredDrones.length === 0 && (
          <div className="py-12 text-center">
            <div className="mb-4 text-6xl">🚁</div>
            <p className="text-xl font-bold">No drones found</p>
            <p className="text-gray-600">
              {filterStatus === 'ALL' 
                ? 'Add your first drone to get started'
                : `No drones with status: ${filterStatus}`
              }
            </p>
          </div>
        )}
      </main>

      {/* Add/Edit Modal */}
      <BrutalModal
        isOpen={isAddModalOpen || editingDrone !== null}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingDrone(null);
          resetForm();
        }}
        title={editingDrone ? 'Edit Drone' : 'Add New Drone'}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block font-bold">Serial Number</label>
            <BrutalInput
              type="text"
              value={formData.serialNumber}
              onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
              placeholder="e.g., DRN-001"
            />
          </div>

          <div>
            <label className="mb-2 block font-bold">Model</label>
            <BrutalInput
              type="text"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              placeholder="e.g., DJI Matrice 300"
            />
          </div>

          <div>
            <label className="mb-2 block font-bold">Battery Level (%)</label>
            <BrutalInput
              type="number"
              value={formData.batteryLevel}
              onChange={(e) => setFormData({ ...formData, batteryLevel: Number(e.target.value) })}
              min={0}
              max={100}
            />
          </div>

          <div>
            <label className="mb-2 block font-bold">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              className="w-full border-4 border-brutal-black bg-white p-3 font-bold"
            >
              <option value="AVAILABLE">Available</option>
              <option value="IN_MISSION">In Mission</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="OFFLINE">Offline</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block font-bold">Latitude</label>
              <BrutalInput
                type="number"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: Number(e.target.value) })}
                step={0.0001}
              />
            </div>
            <div>
              <label className="mb-2 block font-bold">Longitude</label>
              <BrutalInput
                type="number"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: Number(e.target.value) })}
                step={0.0001}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <BrutalButton
              onClick={editingDrone ? handleUpdateDrone : handleAddDrone}
              variant="primary"
              className="flex-1"
            >
              {editingDrone ? '💾 Update' : '➕ Add'} Drone
            </BrutalButton>
            <BrutalButton
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingDrone(null);
                resetForm();
              }}
              variant="default"
            >
              Cancel
            </BrutalButton>
          </div>
        </div>
      </BrutalModal>
    </div>
  );
}
