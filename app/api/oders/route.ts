import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyAdmin } from '@/lib/auth';

// Valid order statuses
const VALID_STATUSES = [
    'PENDING_PAYMENT',
    'PAYMENT_SUBMITTED',
    'PAID',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
] as const;

type OrderStatus = typeof VALID_STATUSES[number];

// ─── GET /api/orders/[id] — Get single order ───────────────────────────────────

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const auth = await verifyAdmin(req);
        if (!auth.ok) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const order = await prisma.order.findUnique({
            where: { id: params.id },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                name: true,
                                slug: true,
                                images: { take: 1, select: { url: true } },
                            },
                        },
                    },
                },
            },
        });

        if (!order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        return NextResponse.json(order);

    } catch (err) {
        console.error('[GET /api/orders/[id]]', err);
        return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
    }
}

// ─── PATCH /api/orders/[id] — Update order status (admin only) ────────────────

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const auth = await verifyAdmin(req);
        if (!auth.ok) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body: { status?: OrderStatus; notes?: string; moncashRef?: string } =
            await req.json();

        // Validate status if provided
        if (body.status && !VALID_STATUSES.includes(body.status)) {
            return NextResponse.json(
                { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` },
                { status: 400 }
            );
        }

        // Check order exists
        const existing = await prisma.order.findUnique({ where: { id: params.id } });
        if (!existing) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        const updated = await prisma.order.update({
            where: { id: params.id },
            data: {
                ...(body.status ? { status: body.status } : {}),
                ...(body.notes ? { notes: body.notes } : {}),
                ...(body.moncashRef ? { moncashRef: body.moncashRef } : {}),
            },
            include: { items: true },
        });

        return NextResponse.json({ success: true, order: updated });

    } catch (err) {
        console.error('[PATCH /api/orders/[id]]', err);
        return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }
}

// ─── DELETE /api/orders/[id] — Delete order (admin only) ─────────────────────

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const auth = await verifyAdmin(req);
        if (!auth.ok) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const existing = await prisma.order.findUnique({ where: { id: params.id } });
        if (!existing) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        await prisma.order.delete({ where: { id: params.id } });

        return NextResponse.json({ success: true, message: 'Order deleted' });

    } catch (err) {
        console.error('[DELETE /api/orders/[id]]', err);
        return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 });
    }
}