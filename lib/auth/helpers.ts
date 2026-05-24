import { NextRequest } from 'next/server';
import { verifyToken } from './jwt';
import prisma from '@/lib/db/prisma';

/**
 * Get organization ID from request (optional auth)
 * If no auth token, returns first organization
 */
export async function getOrganizationId(request: NextRequest): Promise<string | null> {
    const authHeader = request.headers.get('authorization');

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const decoded = verifyToken(token);
        if (decoded && decoded.organizationId) {
            return decoded.organizationId;
        }
    }

    // If no auth, get first organization
    const firstOrg = await prisma.organization.findFirst();
    return firstOrg?.id || null;
}

/**
 * Get user ID from request (optional auth)
 */
export async function getUserId(request: NextRequest): Promise<string | null> {
    const authHeader = request.headers.get('authorization');

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const decoded = verifyToken(token);
        return decoded?.userId || null;
    }

    return null;
}
