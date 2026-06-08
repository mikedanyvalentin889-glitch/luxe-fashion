import { PrismaClient } from '@prisma/client';

// ─── Prevent multiple PrismaClient instances in development ───────────────────
// Next.js hot-reload creates new module instances on every file change.
// Without this pattern you'd get "Too many connections" errors in dev.
// In production there is only one instance so the global trick is harmless.

declare global {
    // eslint-disable-next-line no-var
    var __prisma: PrismaClient | undefined;
}

// ─── Client factory ────────────────────────────────────────────────────────────

function createPrismaClient() {
    return new PrismaClient({
        log:
            process.env.NODE_ENV === 'development'
                ? ['query', 'warn', 'error']   // verbose in dev
                : ['warn', 'error'],           // quiet in production
        errorFormat: 'pretty',
    });
}

// ─── Singleton ─────────────────────────────────────────────────────────────────

export const prisma: PrismaClient =
    globalThis.__prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
    globalThis.__prisma = prisma;
}

export default prisma;