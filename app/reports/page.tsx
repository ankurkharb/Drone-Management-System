'use client';

import { useState, useEffect } from 'react';
import BrutalNavbar from '@/components/brutal/BrutalNavbar';
import BrutalCard from '@/components/brutal/BrutalCard';
import BrutalButton from '@/components/brutal/BrutalButton';
import BrutalBadge from '@/components/brutal/BrutalBadge';
import { reportService, missionService } from '@/lib/services/api-service';

interface Report {
  id: string;
  missionId: string;
  mission?: {
    name: string;
    status: string;
  };
  totalDistance: number;
  duration: number;
  coverageArea: number;
  completionRate: number;
  waypointsCompleted: number;
  waypointsTotal: number;
  averageSpeed?: number;
  averageBattery?: number;
  createdAt: string;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [selectedMissionId, setSelectedMissionId] = useState('');

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await reportService.getAll();
      setReports(response.data);
    } catch (err: any) {
      console.error('Failed to load reports:', err);
      setError(err.message);
      // Use mock data
      setReports(getMockReports());
    } finally {
      setLoading(false);
    }
  };

  const getMockReports = (): Report[] => [
    {
      id: '1',
      missionId: 'm1',
      mission: { name: 'Site Survey Alpha', status: 'COMPLETED' },
      totalDistance: 2500,
      duration: 1800,
      coverageArea: 15000,
      completionRate: 100,
      waypointsCompleted: 25,
      waypointsTotal: 25,
      averageSpeed: 10.5,
      averageBattery: 72,
      createdAt: new Date().toISOString(),
    },
    {
      id: '2',
      missionId: 'm2',
      mission: { name: 'Infrastructure Inspection', status: 'COMPLETED' },
      totalDistance: 1800,
      duration: 1200,
      coverageArea: 8500,
      completionRate: 100,
      waypointsCompleted: 15,
      waypointsTotal: 15,
      averageSpeed: 9.2,
      averageBattery: 85,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const handleGenerateReport = async () => {
    if (!selectedMissionId) {
      alert('Please enter a mission ID');
      return;
    }

    try {
      setGenerating(true);
      await reportService.generate(selectedMissionId);
      setSelectedMissionId('');
      loadReports();
    } catch (err: any) {
      alert(err.message || 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <BrutalNavbar />
        <main className="mx-auto max-w-7xl px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="mb-4 text-4xl">🔄</div>
              <p className="text-xl font-bold">Loading Reports...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const stats = {
    totalReports: reports.length,
    totalDistance: reports.reduce((sum, r) => sum + r.totalDistance, 0),
    totalDuration: reports.reduce((sum, r) => sum + r.duration, 0),
    avgCompletion: reports.length > 0
      ? Math.round(reports.reduce((sum, r) => sum + r.completionRate, 0) / reports.length)
      : 0,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <BrutalNavbar />
      
      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-black uppercase">Mission Reports</h1>
            <p className="text-lg font-medium text-gray-600">
              Analyze mission performance and generate insights
            </p>
          </div>
          <BrutalButton onClick={loadReports} variant="secondary">
            🔄 Refresh
          </BrutalButton>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 border-4 border-brutal-red bg-red-50 p-4">
            <p className="font-bold text-brutal-red">⚠️ {error}</p>
            <p className="text-sm text-gray-600">Using mock data for demonstration.</p>
          </div>
        )}

        {/* Generate Report */}
        <BrutalCard variant="accent" className="mb-8">
          <h2 className="mb-4 text-2xl font-black uppercase">Generate New Report</h2>
          <div className="flex gap-3">
            <input
              type="text"
              value={selectedMissionId}
              onChange={(e) => setSelectedMissionId(e.target.value)}
              placeholder="Enter Mission ID"
              className="flex-1 border-4 border-brutal-black bg-white p-3 font-bold"
            />
            <BrutalButton
              onClick={handleGenerateReport}
              variant="primary"
              disabled={generating || !selectedMissionId}
            >
              {generating ? '⏳ Generating...' : '📊 Generate Report'}
            </BrutalButton>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Enter the ID of a completed mission to generate a detailed performance report
          </p>
        </BrutalCard>

        {/* Stats */}
        <div className="mb-8 grid gap-6 md:grid-cols-4">
          <BrutalCard>
            <div className="text-3xl font-black">{stats.totalReports}</div>
            <div className="text-sm font-bold uppercase text-gray-600">Total Reports</div>
          </BrutalCard>
          <BrutalCard variant="success">
            <div className="text-3xl font-black">{(stats.totalDistance / 1000).toFixed(1)} km</div>
            <div className="text-sm font-bold uppercase text-gray-600">Total Distance</div>
          </BrutalCard>
          <BrutalCard variant="warning">
            <div className="text-3xl font-black">{formatDuration(stats.totalDuration)}</div>
            <div className="text-sm font-bold uppercase text-gray-600">Total Flight Time</div>
          </BrutalCard>
          <BrutalCard variant="accent">
            <div className="text-3xl font-black">{stats.avgCompletion}%</div>
            <div className="text-sm font-bold uppercase text-gray-600">Avg Completion</div>
          </BrutalCard>
        </div>

        {/* Reports List */}
        {reports.length === 0 ? (
          <BrutalCard>
            <div className="py-12 text-center">
              <div className="mb-4 text-6xl">📊</div>
              <h2 className="mb-2 text-2xl font-black">No Reports Yet</h2>
              <p className="text-gray-600">
                Complete a mission and generate a report to see analytics
              </p>
            </div>
          </BrutalCard>
        ) : (
          <div className="space-y-6">
            {reports.map(report => (
              <BrutalCard key={report.id}>
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h3 className="text-2xl font-black">
                      {report.mission?.name || `Mission ${report.missionId}`}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Generated: {formatDate(report.createdAt)}
                    </p>
                  </div>
                  <BrutalBadge status="COMPLETED" />
                </div>

                <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-6">
                  {/* Distance */}
                  <div className="border-l-4 border-brutal-blue pl-3">
                    <p className="text-sm font-bold text-gray-600">Distance</p>
                    <p className="text-xl font-black">{(report.totalDistance / 1000).toFixed(2)} km</p>
                  </div>

                  {/* Duration */}
                  <div className="border-l-4 border-brutal-green pl-3">
                    <p className="text-sm font-bold text-gray-600">Duration</p>
                    <p className="text-xl font-black">{formatDuration(report.duration)}</p>
                  </div>

                  {/* Coverage */}
                  <div className="border-l-4 border-brutal-yellow pl-3">
                    <p className="text-sm font-bold text-gray-600">Coverage</p>
                    <p className="text-xl font-black">{(report.coverageArea / 1000).toFixed(1)} km²</p>
                  </div>

                  {/* Completion */}
                  <div className="border-l-4 border-brutal-purple pl-3">
                    <p className="text-sm font-bold text-gray-600">Completion</p>
                    <p className="text-xl font-black">{report.completionRate}%</p>
                  </div>

                  {/* Waypoints */}
                  <div className="border-l-4 border-brutal-orange pl-3">
                    <p className="text-sm font-bold text-gray-600">Waypoints</p>
                    <p className="text-xl font-black">
                      {report.waypointsCompleted}/{report.waypointsTotal}
                    </p>
                  </div>

                  {/* Speed */}
                  <div className="border-l-4 border-brutal-pink pl-3">
                    <p className="text-sm font-bold text-gray-600">Avg Speed</p>
                    <p className="text-xl font-black">
                      {report.averageSpeed?.toFixed(1) || 'N/A'} m/s
                    </p>
                  </div>
                </div>

                {/* Additional Metrics */}
                <div className="mt-4 border-t-2 border-brutal-black pt-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-sm font-bold text-gray-600">Battery Performance</p>
                      <div className="flex items-center gap-3">
                        <div className="h-4 flex-1 border-2 border-brutal-black bg-white">
                          <div
                            className="h-full bg-brutal-green"
                            style={{ width: `${report.averageBattery || 0}%` }}
                          />
                        </div>
                        <span className="font-bold">{report.averageBattery || 0}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-sm font-bold text-gray-600">Mission Efficiency</p>
                      <div className="flex items-center gap-3">
                        <div className="h-4 flex-1 border-2 border-brutal-black bg-white">
                          <div
                            className="h-full bg-brutal-blue"
                            style={{ width: `${report.completionRate}%` }}
                          />
                        </div>
                        <span className="font-bold">{report.completionRate}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-3">
                  <BrutalButton variant="default" size="sm">
                    📄 View Details
                  </BrutalButton>
                  <BrutalButton variant="default" size="sm">
                    📥 Download PDF
                  </BrutalButton>
                  <BrutalButton variant="default" size="sm">
                    📊 Export Data
                  </BrutalButton>
                </div>
              </BrutalCard>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
