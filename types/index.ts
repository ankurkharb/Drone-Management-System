// Re-export Prisma types
export type {
    User,
    Organization,
    Drone,
    Mission,
    Waypoint,
    MissionLog,
    Report,
    SystemLog,
    Alert,
    UserRole,
    DroneStatus,
    PatternType,
    MissionStatus,
    LogLevel,
    AlertType,
    AlertSeverity,
} from '@prisma/client';

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

// ============================================
// Authentication Types
// ============================================

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterData {
    name: string;
    email: string;
    password: string;
    organizationId?: string;
}

export interface AuthToken {
    token: string;
    expiresIn: string;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: string;
    organizationId?: string;
}

// ============================================
// Mission Planning Types
// ============================================

export interface MissionCreateData {
    name: string;
    description?: string;
    areaGeojson: GeoJSON.Polygon | GeoJSON.MultiPolygon;
    patternType: 'GRID' | 'CROSSHATCH' | 'PERIMETER' | 'CUSTOM';
    altitude: number;
    speed?: number;
    overlapPercentage?: number;
    organizationId: string;
}

export interface WaypointData {
    latitude: number;
    longitude: number;
    altitude: number;
    sequence: number;
    action?: string;
    duration?: number;
}

export interface FlightPath {
    waypoints: WaypointData[];
    totalDistance: number;
    estimatedDuration: number;
    coverageArea: number;
}

// ============================================
// Drone Telemetry Types
// ============================================

export interface DroneTelemetry {
    droneId: string;
    latitude: number;
    longitude: number;
    altitude: number;
    batteryLevel: number;
    speed: number;
    heading: number;
    status: string;
    timestamp: Date;
}

export interface DroneHealth {
    droneId: string;
    batteryLevel: number;
    signalStrength: number;
    gpsAccuracy: number;
    lastHeartbeat: Date;
    errors: string[];
}

// ============================================
// Real-time WebSocket Types
// ============================================

export interface WebSocketMessage {
    type: 'TELEMETRY' | 'STATUS_UPDATE' | 'MISSION_UPDATE' | 'ALERT' | 'HEARTBEAT';
    payload: any;
    timestamp: Date;
}

export interface MissionUpdate {
    missionId: string;
    status: string;
    progress: number;
    currentWaypoint?: number;
    droneId?: string;
    eta?: number;
}

// ============================================
// Dashboard & Analytics Types
// ============================================

export interface DashboardStats {
    totalDrones: number;
    activeMissions: number;
    completedMissions: number;
    dronesAvailable: number;
    dronesInMission: number;
    dronesMaintenance: number;
    dronesOffline: number;
    totalFlightTime: number;
    totalDistance: number;
    averageCompletionRate: number;
}

export interface MissionSummary {
    id: string;
    name: string;
    status: string;
    progress: number;
    startTime?: Date;
    estimatedCompletion?: Date;
    droneId?: string;
    droneName?: string;
}

// ============================================
// Map & Geospatial Types
// ============================================

export interface MapBounds {
    north: number;
    south: number;
    east: number;
    west: number;
}

export interface MapCenter {
    latitude: number;
    longitude: number;
    zoom: number;
}

export interface DroneMarker {
    id: string;
    position: [number, number]; // [lng, lat]
    status: string;
    batteryLevel: number;
    heading: number;
}

export interface MissionArea {
    id: string;
    name: string;
    geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon;
    color: string;
}

// ============================================
// Form & Validation Types
// ============================================

export interface ValidationError {
    field: string;
    message: string;
}

export interface FormState<T> {
    data: T;
    errors: ValidationError[];
    isSubmitting: boolean;
    isValid: boolean;
}

// ============================================
// Filter & Sort Types
// ============================================

export interface FilterOptions {
    status?: string[];
    organizationId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    search?: string;
}

export interface SortOptions {
    field: string;
    direction: 'asc' | 'desc';
}

export interface PaginationOptions {
    page: number;
    limit: number;
}

// ============================================
// Notification Types
// ============================================

export interface Notification {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    timestamp: Date;
    read: boolean;
}
