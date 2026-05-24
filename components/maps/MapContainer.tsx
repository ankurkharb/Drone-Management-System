'use client';

import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface MapContainerProps {
  center: [number, number];
  zoom: number;
  onMapReady?: (map: L.Map) => void;
  className?: string;
}

export default function MapContainer({ center, zoom, onMapReady, className = '' }: MapContainerProps) {
  useEffect(() => {
    // Create map
    const map = L.map('mission-map').setView(center, zoom);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Call onMapReady callback
    if (onMapReady) {
      onMapReady(map);
    }

    // Cleanup
    return () => {
      map.remove();
    };
  }, []);

  return (
    <div 
      id="mission-map" 
      className={`border-4 border-brutal-black ${className}`}
      style={{ height: '600px', width: '100%' }}
    />
  );
}
