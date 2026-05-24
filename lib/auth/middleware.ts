import { NextRequest } from 'next/server';
import { verifyToken, extractTokenFromHeader, type JWTPayload } from './jwt';
import prisma from '@/lib/db/prisma';

/**
 * Middleware to authenticate requests
 */
export async function authenticateRequest(request: NextRequest): Promise<JWTPayload | null> {
    const authHeader = request.headers.get('Authorization');
    const token = extractTokenFromHeader(authHeader);

    if (!token) return null;

    const payload = verifyToken(token);
    return payload;
}

/**
 * Check if user has required role
 */
export function hasRole(userRole: string, requiredRoles: string[]): boolean {
    return requiredRoles.includes(userRole);
}

/**
 * Get current user from token
 */
export async function getCurrentUser(request: NextRequest) {
    const payload = await authenticateRequest(request);

    if (!payload) return null;

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: {
            organization: true,
        },
    });

    return user;
}

/**
 * Require authentication middleware (now optional)
 */
export async function requireAuth(request: NextRequest) {
    const user = await getCurrentUser(request);

    // Return null instead of throwing error - makes auth optional
    return user;
}

/**
 * Require specific role middleware
 */
export async function requireRole(request: NextRequest, roles: string[]) {
    const user = await requireAuth(request);

    if (!user) {
        throw new Error('Unauthorized');
    }

    if (!hasRole(user.role, roles)) {
        throw new Error('Forbidden');
    }

    return user;
}
