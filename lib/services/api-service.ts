// API Service Layer for Frontend
// Handles all HTTP requests to the backend API

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Helper function to get auth token from localStorage
const getAuthToken = (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
};

// Helper function to make authenticated requests
async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = getAuthToken();

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'API request failed');
    }

    return data;
}

// ============================================
// AUTH SERVICES
// ============================================

export const authService = {
    login: async (email: string, password: string) => {
        const data = await apiRequest<any>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        // Store token in localStorage
        if (data.token) {
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    },

    register: async (name: string, email: string, password: string, role?: string) => {
        const data = await apiRequest<any>('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, role }),
        });

        // Store token in localStorage
        if (data.token) {
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    },

    getCurrentUser: async () => {
        return await apiRequest<any>('/api/auth/me');
    },

    logout: () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
    },

    isAuthenticated: (): boolean => {
        return !!getAuthToken();
    },
};

// ============================================
// DRONE SERVICES
// ============================================

export const droneService = {
    getAll: async (filters?: { status?: string; organizationId?: string }) => {
        const params = new URLSearchParams();
        if (filters?.status) params.append('status', filters.status);
        if (filters?.organizationId) params.append('organizationId', filters.organizationId);

        const queryString = params.toString();
        return await apiRequest<any>(`/api/drones${queryString ? `?${queryString}` : ''}`);
    },

    getById: async (id: string) => {
        return await apiRequest<any>(`/api/drones/${id}`);
    },

    create: async (droneData: any) => {
        return await apiRequest<any>('/api/drones', {
            method: 'POST',
            body: JSON.stringify(droneData),
        });
    },

    update: async (id: string, droneData: any) => {
        return await apiRequest<any>(`/api/drones/${id}`, {
            method: 'PUT',
            body: JSON.stringify(droneData),
        });
    },

    delete: async (id: string) => {
        return await apiRequest<any>(`/api/drones/${id}`, {
            method: 'DELETE',
        });
    },
};

// ============================================
// MISSION SERVICES
// ============================================

export const missionService = {
    getAll: async (filters?: { status?: string; organizationId?: string }) => {
        const params = new URLSearchParams();
        if (filters?.status) params.append('status', filters.status);
        if (filters?.organizationId) params.append('organizationId', filters.organizationId);

        const queryString = params.toString();
        return await apiRequest<any>(`/api/missions${queryString ? `?${queryString}` : ''}`);
    },

    getById: async (id: string) => {
        return await apiRequest<any>(`/api/missions/${id}`);
    },

    create: async (missionData: any) => {
        return await apiRequest<any>('/api/missions', {
            method: 'POST',
            body: JSON.stringify(missionData),
        });
    },

    update: async (id: string, missionData: any) => {
        return await apiRequest<any>(`/api/missions/${id}`, {
            method: 'PUT',
            body: JSON.stringify(missionData),
        });
    },

    delete: async (id: string) => {
        return await apiRequest<any>(`/api/missions/${id}`, {
            method: 'DELETE',
        });
    },

    start: async (id: string, droneId: string) => {
        return await apiRequest<any>(`/api/missions/${id}/start`, {
            method: 'POST',
            body: JSON.stringify({ droneId }),
        });
    },

    pause: async (id: string) => {
        return await apiRequest<any>(`/api/missions/${id}/pause`, {
            method: 'POST',
        });
    },

    abort: async (id: string, reason?: string) => {
        return await apiRequest<any>(`/api/missions/${id}/abort`, {
            method: 'POST',
            body: JSON.stringify({ reason }),
        });
    },
};

// ============================================
// REPORT SERVICES
// ============================================

export const reportService = {
    getAll: async (filters?: { missionId?: string; organizationId?: string }) => {
        const params = new URLSearchParams();
        if (filters?.missionId) params.append('missionId', filters.missionId);
        if (filters?.organizationId) params.append('organizationId', filters.organizationId);

        const queryString = params.toString();
        return await apiRequest<any>(`/api/reports${queryString ? `?${queryString}` : ''}`);
    },

    generate: async (missionId: string) => {
        return await apiRequest<any>('/api/reports', {
            method: 'POST',
            body: JSON.stringify({ missionId }),
        });
    },
};

// ============================================
// DASHBOARD SERVICES
// ============================================

export const dashboardService = {
    getStats: async () => {
        return await apiRequest<any>('/api/dashboard/stats');
    },
};
