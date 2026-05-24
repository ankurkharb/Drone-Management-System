import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/password';
import { generateToken } from '@/lib/auth/jwt';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email, password, role = 'OPERATOR', organizationId } = body;

        // Validate input
        if (!name || !email || !password) {
            return NextResponse.json(
                { error: 'Name, email, and password are required' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'User with this email already exists' },
                { status: 409 }
            );
        }

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role,
                organizationId,
            },
            include: {
                organization: true,
            },
        });

        const token = generateToken({
            userId: user.id,
            email: user.email,
            role: user.role,
            organizationId: user.organizationId || undefined,
        });

        // Return user data (without password) and token
        const { password: _, ...userWithoutPassword } = user;

        return NextResponse.json({
            success: true,
            token,
            user: userWithoutPassword,
        }, { status: 201 });
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
