import { NextRequest } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET ?? 'fallback-secret-change-in-production'
);

const COOKIE_NAME = 'luxe-admin-token';
const TOKEN_TTL = '7d';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface AdminPayload {
    adminId: string;
    email: string;
}

interface VerifyResult {
    ok: boolean;
    payload?: AdminPayload;
    error?: string;
}

// ─── Sign JWT ──────────────────────────────────────────────────────────────────

export async function signToken(payload: AdminPayload): Promise<string> {
    return new SignJWT({ ...payload })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(TOKEN_TTL)
        .sign(JWT_SECRET);
}

// ─── Verify JWT from request ───────────────────────────────────────────────────

export async function verifyAdmin(req: NextRequest): Promise<VerifyResult> {
    try {
        // 1. Try Authorization header (Bearer token)
        const authHeader = req.headers.get('authorization');
        let token: string | undefined;

        if (authHeader?.startsWith('Bearer ')) {
            token = authHeader.slice(7);
        }

        // 2. Fall back to cookie
        if (!token) {
            token = req.cookies.get(COOKIE_NAME)?.value;
        }

        if (!token) {
            return { ok: false, error: 'No token provided' };
        }

        const { payload } = await jwtVerify(token, JWT_SECRET);

        return {
            ok: true,
            payload: {
                adminId: payload.adminId as string,
                email: payload.email as string,
            },
        };
    } catch (err) {
        return { ok: false, error: 'Invalid or expired token' };
    }
}

// ─── Set auth cookie (called after successful login) ──────────────────────────

export async function setAuthCookie(token: string) {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,   // 7 days in seconds
        path: '/',
    });
}

// ─── Clear auth cookie (logout) ───────────────────────────────────────────────

export async function clearAuthCookie() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
}