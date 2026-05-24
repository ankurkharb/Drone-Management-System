'use client';

import { useState, useCallback } from 'react';
import L from 'leaflet';
import MapContainer from './MapContainer';
import BrutalButton from '../brutal/BrutalButton';
import BrutalCard from '../brutal/BrutalCard';
import BrutalInput from '../brutal/BrutalInput';

interface Waypoint {
  latitude: number;
  longitude: number;
  altitude: number;
  sequence: number;
}

interface MissionPlannerProps {
  onMissionCreate?: (missionData: any) => void;
}

type PatternType = 'GRID' | 'CROSSHATCH' | 'PERIMETER' | 'CUSTOM';

export default function MissionPlanner({ onMissionCreate }: MissionPlannerProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [drawingMode, setDrawingMode] = useState<'area' | 'waypoint' | null>(null);
  const [areaPolygon, setAreaPolygon] = useState<L.Polygon | null>(null);
  const [areaCoordinates, setAreaCoordinates] = useState<[number, number][]>([]);
  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);
  const [waypointMarkers, setWaypointMarkers] = useState<L.Marker[]>([]);
  
  // Mission parameters
  const [missionName, setMissionName] = useState('');
  const [patternType, setPatternType] = useState<PatternType>('GRID');
  const [altitude, setAltitude] = useState(100);
  const [speed, setSpeed] = useState(10);
  const [overlapPercentage, setOverlapPercentage] = useState(70);

  const handleMapReady = useCallback((mapInstance: L.Map) => {
    setMap(mapInstance);
  }, []);

  const startDrawingArea = () => {
    if (!map) return;
    
    // Clear existing area
    if (areaPolygon) {
      map.removeLayer(areaPolygon);
      setAreaPolygon(null);
    }
    
    // Clear existing markers and lines
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || (layer instanceof L.Polyline && !(layer instanceof L.Polygon))) {
        map.removeLayer(layer);
      }
    });
    
    setDrawingMode('area');
    setAreaCoordinates([]);
    const coords: [number, number][] = [];
    
    const clickHandler = (e: L.LeafletMouseEvent) => {
      coords.push([e.latlng.lat, e.latlng.lng]);
      setAreaCoordinates([...coords]); // Update state
      
      // Add marker for each point
      L.marker(e.latlng).addTo(map);
      
      // Draw temporary lines
      if (coords.length > 1) {
        L.polyline(coords, { color: '#3b82f6', weight: 3 }).addTo(map);
      }
    };
    
    map.on('click', clickHandler);
    
    // Store cleanup function
    (map as any)._areaClickHandler = clickHandler;
  };

  const finishDrawingArea = () => {
    if (!map || areaCoordinates.length < 3) return;
    
    // Remove click handler
    if ((map as any)._areaClickHandler) {
      map.off('click', (map as any)._areaClickHandler);
    }
    
    // Close the polygon
    const closedCoords = [...areaCoordinates, areaCoordinates[0]];
    
    // Create polygon
    const polygon = L.polygon(closedCoords, {
      color: '#3b82f6',
      fillColor: '#3b82f6',
      fillOpacity: 0.2,
      weight: 3,
    }).addTo(map);
    
    setAreaPolygon(polygon);
    setDrawingMode(null);
    
    // Fit map to polygon bounds
    map.fitBounds(polygon.getBounds());
  };

  const generateWaypoints = () => {
    if (areaCoordinates.length < 3) {
      alert('Please draw an area first!');
      return;
    }
    
    // Clear existing waypoints
    waypointMarkers.forEach(marker => map?.removeLayer(marker));
    setWaypointMarkers([]);
    
    // Simple grid generation
    const bounds = L.latLngBounds(areaCoordinates);
    const north = bounds.getNorth();
    const south = bounds.getSouth();
    const east = bounds.getEast();
    const west = bounds.getWest();
    
    const latStep = (north - south) / 4; // 4 rows
    const lngStep = (east - west) / 4; // 4 columns
    
    const newWaypoints: Waypoint[] = [];
    const newMarkers: L.Marker[] = [];
    let sequence = 0;
    
    if (patternType === 'GRID') {
      // Grid pattern (back and forth)
      for (let i = 0; i <= 4; i++) {
        const lat = south + (i * latStep);
        const isEvenRow = i % 2 === 0;
        
        for (let j = 0; j <= 4; j++) {
          const lng = isEvenRow 
            ? west + (j * lngStep)
            : east - (j * lngStep);
          
          const waypoint: Waypoint = {
            latitude: lat,
            longitude: lng,
            altitude,
            sequence,
          };
          
          newWaypoints.push(waypoint);
          
          // Add marker
          const marker = L.marker([lat, lng], {
            icon: L.divIcon({
              className: 'waypoint-marker',
              html: `<div style="background: #10b981; color: white; border: 2px solid black; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px;">${sequence + 1}</div>`,
            }),
          }).addTo(map!);
          
          newMarkers.push(marker);
          sequence++;
        }
      }
    } else if (patternType === 'PERIMETER') {
      // Perimeter pattern
      areaCoordinates.forEach((coord, index) => {
        const waypoint: Waypoint = {
          latitude: coord[0],
          longitude: coord[1],
          altitude,
          sequence: index,
        };
        
        newWaypoints.push(waypoint);
        
        const marker = L.marker(coord, {
          icon: L.divIcon({
            className: 'waypoint-marker',
            html: `<div style="background: #10b981; color: white; border: 2px solid black; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px;">${index + 1}</div>`,
          }),
        }).addTo(map!);
        
        newMarkers.push(marker);
      });
    }
    
    // Draw path between waypoints
    if (newWaypoints.length > 1) {
      const pathCoords = newWaypoints.map(wp => [wp.latitude, wp.longitude] as [number, number]);
      L.polyline(pathCoords, {
        color: '#10b981',
        weight: 2,
        dashArray: '5, 10',
      }).addTo(map!);
    }
    
    setWaypoints(newWaypoints);
    setWaypointMarkers(newMarkers);
  };

  const handleCreateMission = () => {
    if (!missionName || areaCoordinates.length < 3 || waypoints.length === 0) {
      alert('Please fill in all required fields and generate waypoints!');
      return;
    }
    
    const missionData = {
      name: missionName,
      description: `${patternType} pattern mission with ${waypoints.length} waypoints`,
      areaGeojson: {
        type: 'Polygon',
        coordinates: [areaCoordinates.map(coord => [coord[1], coord[0]])], // GeoJSON uses [lng, lat]
      },
      patternType,
      altitude,
      speed,
      overlapPercentage,
      waypoints: waypoints.map(wp => ({
        latitude: wp.latitude,
        longitude: wp.longitude,
        altitude: wp.altitude,
        sequence: wp.sequence,
      })),
    };
    
    if (onMissionCreate) {
      onMissionCreate(missionData);
    }
  };

  const clearAll = () => {
    // Clear area
    if (areaPolygon && map) {
      map.removeLayer(areaPolygon);
      setAreaPolygon(null);
    }
    
    // Clear waypoints
    waypointMarkers.forEach(marker => map?.removeLayer(marker));
    setWaypointMarkers([]);
    
    setAreaCoordinates([]);
    setWaypoints([]);
    setDrawingMode(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Map */}
      <div className="lg:col-span-2">
        <BrutalCard>
          <h2 className="mb-4 text-2xl font-black uppercase">Mission Area</h2>
          <MapContainer
            center={[37.7749, -122.4194]} // San Francisco
            zoom={13}
            onMapReady={handleMapReady}
          />
          
          <div className="mt-4 flex gap-3">
            <BrutalButton
              onClick={startDrawingArea}
              variant={drawingMode === 'area' ? 'primary' : 'default'}
              disabled={drawingMode === 'area'}
            >
              📐 Draw Area
            </BrutalButton>
            <BrutalButton
              onClick={finishDrawingArea}
              variant="success"
              disabled={!drawingMode || areaCoordinates.length < 3}
            >
              ✓ Finish Area
            </BrutalButton>
            <BrutalButton
              onClick={generateWaypoints}
              variant="primary"
              disabled={!areaPolygon}
            >
              🎯 Generate Waypoints
            </BrutalButton>
            <BrutalButton
              onClick={clearAll}
              variant="danger"
            >
              🗑️ Clear All
            </BrutalButton>
          </div>
        </BrutalCard>
      </div>

      {/* Mission Parameters */}
      <div>
        <BrutalCard>
          <h2 className="mb-4 text-2xl font-black uppercase">Mission Setup</h2>
          
          <div className="space-y-4">
            {/* Mission Name */}
            <div>
              <label className="mb-2 block font-bold">Mission Name</label>
              <BrutalInput
                type="text"
                value={missionName}
                onChange={(e) => setMissionName(e.target.value)}
                placeholder="Enter mission name"
              />
            </div>

            {/* Pattern Type */}
            <div>
              <label className="mb-2 block font-bold">Flight Pattern</label>
              <select
                value={patternType}
                onChange={(e) => setPatternType(e.target.value as PatternType)}
                className="w-full border-4 border-brutal-black bg-white p-3 font-bold"
              >
                <option value="GRID">Grid</option>
                <option value="CROSSHATCH">Crosshatch</option>
                <option value="PERIMETER">Perimeter</option>
                <option value="CUSTOM">Custom</option>
              </select>
            </div>

            {/* Altitude */}
            <div>
              <label className="mb-2 block font-bold">Altitude (m)</label>
              <BrutalInput
                type="number"
                value={altitude}
                onChange={(e) => setAltitude(Number(e.target.value))}
                min={10}
                max={500}
              />
            </div>

            {/* Speed */}
            <div>
              <label className="mb-2 block font-bold">Speed (m/s)</label>
              <BrutalInput
                type="number"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                min={1}
                max={20}
              />
            </div>

            {/* Overlap */}
            <div>
              <label className="mb-2 block font-bold">Overlap (%)</label>
              <BrutalInput
                type="number"
                value={overlapPercentage}
                onChange={(e) => setOverlapPercentage(Number(e.target.value))}
                min={0}
                max={100}
              />
            </div>

            {/* Stats */}
            <div className="border-t-4 border-brutal-black pt-4">
              <h3 className="mb-2 font-black uppercase">Mission Stats</h3>
              <div className="space-y-1 text-sm">
                <p><strong>Waypoints:</strong> {waypoints.length}</p>
                <p><strong>Est. Duration:</strong> {Math.round(waypoints.length * 60 / 60)} min</p>
                <p><strong>Pattern:</strong> {patternType}</p>
              </div>
            </div>

            {/* Create Button */}
            <BrutalButton
              onClick={handleCreateMission}
              variant="primary"
              className="w-full"
              disabled={!missionName || waypoints.length === 0}
            >
              🚀 Create Mission
            </BrutalButton>
          </div>
        </BrutalCard>
      </div>
    </div>
  );
}
