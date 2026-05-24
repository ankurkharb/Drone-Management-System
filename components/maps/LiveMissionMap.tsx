'use client';

import { useEffect, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Waypoint {
  latitude: number;
  longitude: number;
  sequence: number;
  altitude?: number;
  action?: string;
  duration?: number;
}

interface LiveMissionMapProps {
  mission: {
    name?: string;
    altitude?: number;
    patternType?: string;
    waypoints?: Waypoint[];
  };
  dronePosition?: {
    lat: number;
    lng: number;
  };
  currentWaypoint?: number;
  progress?: number;
}

export default function LiveMissionMap({ 
  mission, 
  dronePosition, 
  currentWaypoint = 0,
  progress = 0 
}: LiveMissionMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [droneMarker, setDroneMarker] = useState<L.Marker | null>(null);
  const [pathLine, setPathLine] = useState<L.Polyline | null>(null);
  const [completedPath, setCompletedPath] = useState<L.Polyline | null>(null);

  // Initialize map
  useEffect(() => {
    const mapInstance = L.map('live-mission-map').setView(
      dronePosition ? [dronePosition.lat, dronePosition.lng] : [37.7749, -122.4194],
      14
    );

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapInstance);

    setMap(mapInstance);

    return () => {
      mapInstance.remove();
    };
  }, []);

  // Draw waypoints with detailed popups
  useEffect(() => {
    if (!map || !mission.waypoints) return;

    // Clear existing waypoints
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker && !(layer as any)._isDrone) {
        map.removeLayer(layer);
      }
    });

    // Add waypoint markers with detailed popups
    mission.waypoints.forEach((wp, index) => {
      const isCompleted = index < currentWaypoint;
      const isCurrent = index === currentWaypoint;
      const isNext = index === currentWaypoint + 1;

      // Determine marker color
      let bgColor = '#94A3B8'; // Future waypoints (gray)
      if (isCompleted) bgColor = '#10B981'; // Completed (green)
      if (isCurrent) bgColor = '#F59E0B'; // Current (orange)
      if (isNext) bgColor = '#3B82F6'; // Next (blue)

      const marker = L.marker([wp.latitude, wp.longitude], {
        icon: L.divIcon({
          className: 'waypoint-marker',
          html: `
            <div style="
              background: ${bgColor}; 
              color: white; 
              border: 3px solid black; 
              border-radius: 50%; 
              width: ${isCurrent ? '36px' : '30px'}; 
              height: ${isCurrent ? '36px' : '30px'}; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              font-weight: bold; 
              font-size: ${isCurrent ? '16px' : '14px'};
              box-shadow: ${isCurrent ? '0 0 15px rgba(245, 158, 11, 0.6)' : 'none'};
              animation: ${isCurrent ? 'pulse 2s infinite' : 'none'};
            ">
              ${index + 1}
            </div>
          `,
        }),
      }).addTo(map);

      // Create detailed popup
      const popupContent = `
        <div style="font-family: monospace; min-width: 200px;">
          <h3 style="margin: 0 0 8px 0; font-weight: bold; font-size: 16px; border-bottom: 2px solid black; padding-bottom: 4px;">
            Waypoint #${index + 1}
          </h3>
          <div style="font-size: 13px; line-height: 1.6;">
            <p style="margin: 4px 0;"><strong>Status:</strong> ${
              isCompleted ? '✅ Completed' : 
              isCurrent ? '🔄 In Progress' : 
              isNext ? '⏭️ Next' : 
              '⏸️ Pending'
            }</p>
            <p style="margin: 4px 0;"><strong>Sequence:</strong> ${wp.sequence + 1} of ${mission.waypoints?.length || 0}</p>
            <p style="margin: 4px 0;"><strong>Coordinates:</strong><br/>
              Lat: ${wp.latitude.toFixed(6)}<br/>
              Lng: ${wp.longitude.toFixed(6)}
            </p>
            <p style="margin: 4px 0;"><strong>Altitude:</strong> ${wp.altitude || mission.altitude || 100}m</p>
            ${wp.action ? `<p style="margin: 4px 0;"><strong>Action:</strong> ${wp.action}</p>` : ''}
            ${wp.duration ? `<p style="margin: 4px 0;"><strong>Duration:</strong> ${wp.duration}s</p>` : ''}
            ${index === 0 ? '<p style="margin: 8px 0 0 0; padding: 4px; background: #DBEAFE; border: 2px solid black;">📍 <strong>Start Point</strong></p>' : ''}
            ${index === (mission.waypoints?.length || 0) - 1 ? '<p style="margin: 8px 0 0 0; padding: 4px; background: #FEE2E2; border: 2px solid black;">🏁 <strong>End Point</strong></p>' : ''}
          </div>
        </div>
      `;

      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'waypoint-popup'
      });

      // Auto-open popup for current waypoint
      if (isCurrent) {
        marker.openPopup();
      }

      // Add tooltip for quick info
      marker.bindTooltip(`WP ${index + 1}${isCurrent ? ' (Current)' : ''}`, {
        permanent: false,
        direction: 'top',
        className: 'waypoint-tooltip'
      });
    });

    // Fit bounds to show all waypoints
    if (mission.waypoints.length > 0) {
      const bounds = L.latLngBounds(
        mission.waypoints.map(wp => [wp.latitude, wp.longitude] as [number, number])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, mission.waypoints, currentWaypoint]);

  // Draw flight paths (completed and planned)
  useEffect(() => {
    if (!map || !mission.waypoints || mission.waypoints.length < 2) return;

    // Remove old paths
    if (pathLine) map.removeLayer(pathLine);
    if (completedPath) map.removeLayer(completedPath);

    const allCoords = mission.waypoints.map(wp => [wp.latitude, wp.longitude] as [number, number]);

    // Draw planned path (full route in dashed line)
    const plannedLine = L.polyline(allCoords, {
      color: '#94A3B8',
      weight: 3,
      dashArray: '10, 10',
      opacity: 0.6,
    }).addTo(map);
    setPathLine(plannedLine);

    // Draw completed path (solid line up to current waypoint)
    if (currentWaypoint > 0) {
      const completedCoords = allCoords.slice(0, currentWaypoint + 1);
      const completedLine = L.polyline(completedCoords, {
        color: '#10B981',
        weight: 4,
        opacity: 0.8,
      }).addTo(map);
      setCompletedPath(completedLine);
    }
  }, [map, mission.waypoints, currentWaypoint]);

  // Update drone position
  useEffect(() => {
    if (!map || !dronePosition) return;

    // Remove old drone marker
    if (droneMarker) {
      map.removeLayer(droneMarker);
    }

    // Add new drone marker with animation
    const newDroneMarker = L.marker([dronePosition.lat, dronePosition.lng], {
      icon: L.divIcon({
        className: 'drone-marker',
        html: `
          <div style="
            background: linear-gradient(135deg, #FF3366 0%, #FF6B9D 100%); 
            color: white; 
            border: 3px solid black; 
            border-radius: 50%; 
            width: 40px; 
            height: 40px; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-size: 22px; 
            box-shadow: 0 0 20px rgba(255, 51, 102, 0.6);
            animation: drone-pulse 2s infinite;
          ">
            🚁
          </div>
        `,
      }),
    }).addTo(map);

    // Add drone info popup
    const dronePopup = `
      <div style="font-family: monospace; min-width: 180px;">
        <h3 style="margin: 0 0 8px 0; font-weight: bold; font-size: 16px; border-bottom: 2px solid black; padding-bottom: 4px;">
          🚁 Drone Position
        </h3>
        <div style="font-size: 13px; line-height: 1.6;">
          <p style="margin: 4px 0;"><strong>Status:</strong> 🟢 Active</p>
          <p style="margin: 4px 0;"><strong>Progress:</strong> ${progress.toFixed(1)}%</p>
          <p style="margin: 4px 0;"><strong>Current WP:</strong> ${currentWaypoint + 1} of ${mission.waypoints?.length || 0}</p>
          <p style="margin: 4px 0;"><strong>Position:</strong><br/>
            Lat: ${dronePosition.lat.toFixed(6)}<br/>
            Lng: ${dronePosition.lng.toFixed(6)}
          </p>
        </div>
      </div>
    `;

    newDroneMarker.bindPopup(dronePopup);
    newDroneMarker.bindTooltip('🚁 Drone', { permanent: false, direction: 'top' });

    (newDroneMarker as any)._isDrone = true;
    setDroneMarker(newDroneMarker);

    // Smoothly pan to drone position
    map.panTo([dronePosition.lat, dronePosition.lng], { animate: true, duration: 0.5 });
  }, [map, dronePosition, progress, currentWaypoint, mission.waypoints]);

  return (
    <>
      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        @keyframes drone-pulse {
          0%, 100% { 
            transform: scale(1); 
            box-shadow: 0 0 20px rgba(255, 51, 102, 0.6);
          }
          50% { 
            transform: scale(1.15); 
            box-shadow: 0 0 30px rgba(255, 51, 102, 0.9);
          }
        }

        .waypoint-popup .leaflet-popup-content-wrapper {
          border: 3px solid black !important;
          border-radius: 0 !important;
          box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.3) !important;
        }

        .waypoint-tooltip {
          background: black !important;
          color: white !important;
          border: none !important;
          font-weight: bold !important;
          font-size: 12px !important;
          padding: 4px 8px !important;
        }

        .leaflet-popup-tip {
          border: 2px solid black !important;
        }
      `}</style>
      
      <div 
        id="live-mission-map" 
        className="border-4 border-brutal-black"
        style={{ height: '500px', width: '100%' }}
      />
      
      {/* Map Legend */}
      <div className="mt-4 p-4 border-4 border-brutal-black bg-white">
        <h4 className="font-black text-sm uppercase mb-2">Map Legend</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#10B981] border-2 border-black flex items-center justify-center text-white font-bold">✓</div>
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#F59E0B] border-2 border-black flex items-center justify-center text-white font-bold">→</div>
            <span>Current</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#3B82F6] border-2 border-black flex items-center justify-center text-white font-bold">⏭</div>
            <span>Next</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#94A3B8] border-2 border-black flex items-center justify-center text-white font-bold">○</div>
            <span>Pending</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t-2 border-brutal-black">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF3366] to-[#FF6B9D] border-2 border-black flex items-center justify-center text-lg">🚁</div>
            <span className="font-bold">Drone Position (Live)</span>
          </div>
        </div>
      </div>
    </>
  );
}
