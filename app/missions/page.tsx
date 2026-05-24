'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import BrutalNavbar from '@/components/brutal/BrutalNavbar';
import BrutalCard from '@/components/brutal/BrutalCard';
import BrutalButton from '@/components/brutal/BrutalButton';
import { missionService } from '@/lib/services/api-service';

// Dynamically import MissionPlanner to avoid SSR issues with Leaflet
const MissionPlanner = dynamic(
  () => import('@/components/maps/MissionPlanner'),
  { ssr: false }
);

export default function MissionsPage() {
  const [creating, setCreating] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMissionCreate = async (missionData: any) => {
    try {
      setCreating(true);
      setError(null);
      
      console.log('Creating mission:', missionData);
      
      const response = await missionService.create(missionData);
      
      console.log('Mission created:', response);
      setSuccess(true);
      
      // Reset success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error('Failed to create mission:', err);
      setError(err.message || 'Failed to create mission. Please login first.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <BrutalNavbar />
      
      <main className="mx-auto max-w-[1600px] px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-black uppercase">Mission Planning</h1>
          <p className="text-lg font-medium text-gray-600">
            Draw survey areas and generate automated flight paths
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 border-4 border-brutal-green bg-green-50 p-4">
            <p className="font-bold text-brutal-green">
              ✅ Mission created successfully!
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 border-4 border-brutal-red bg-red-50 p-4">
            <p className="font-bold text-brutal-red">⚠️ {error}</p>
            <p className="text-sm text-gray-600">
              Please make sure you're logged in and try again.
            </p>
          </div>
        )}

        {/* Loading State */}
        {creating && (
          <div className="mb-6 border-4 border-brutal-blue bg-blue-50 p-4">
            <p className="font-bold text-brutal-blue">
              🔄 Creating mission...
            </p>
          </div>
        )}

        {/* Instructions */}
        <BrutalCard variant="accent" className="mb-6">
          <h2 className="mb-3 text-xl font-black uppercase">How to Use</h2>
          <ol className="space-y-2 font-medium">
            <li><strong>1.</strong> Click "📐 Draw Area" to start drawing your survey area</li>
            <li><strong>2.</strong> Click on the map to add points (minimum 3 points)</li>
            <li><strong>3.</strong> Click "✓ Finish Area" when done</li>
            <li><strong>4.</strong> Configure mission parameters (name, altitude, pattern, etc.)</li>
            <li><strong>5.</strong> Click "🎯 Generate Waypoints" to create flight path</li>
            <li><strong>6.</strong> Review the waypoints and click "🚀 Create Mission"</li>
          </ol>
        </BrutalCard>

        {/* Mission Planner */}
        <MissionPlanner onMissionCreate={handleMissionCreate} />

        {/* Feature Info */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <BrutalCard>
            <div className="mb-3 text-4xl">📐</div>
            <h3 className="mb-2 text-xl font-black uppercase">Draw Areas</h3>
            <p className="font-medium text-gray-600">
              Click on the map to define your survey area. The system will automatically
              generate optimal flight paths.
            </p>
          </BrutalCard>

          <BrutalCard>
            <div className="mb-3 text-4xl">🎯</div>
            <h3 className="mb-2 text-xl font-black uppercase">Auto Waypoints</h3>
            <p className="font-medium text-gray-600">
              Choose from Grid, Crosshatch, or Perimeter patterns. Waypoints are
              automatically generated with optimal spacing.
            </p>
          </BrutalCard>

          <BrutalCard>
            <div className="mb-3 text-4xl">⚙️</div>
            <h3 className="mb-2 text-xl font-black uppercase">Configure</h3>
            <p className="font-medium text-gray-600">
              Set altitude, speed, overlap percentage, and other parameters to
              customize your mission.
            </p>
          </BrutalCard>
        </div>
      </main>
    </div>
  );
}
