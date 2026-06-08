import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { v2 as cloudinary } from 'cloudinary';
import { verifyAdmin } from '@/lib/auth';

// ─── Cloudinary config ─────────────────────────────────────────────────────────

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── Types ─────────────────────────────────────────────────────────────────────

interface OrderItemInput {
    productId: string;
    name: string;
    price: number;
    qty: number;
    selectedSize: string;
    selectedColor: string;
}

interface CreateOrderBody {
    firstName: string;
    lastName: string;
    phone: string;
    email?: string;
    address: string;
    city: string;
    department: string;
    notes?: string;
    items: OrderItemInput[];
    paymentProof?: string;   // base64 image string
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function generateOrderNumber(): string {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `LUXE-${ts}-${rand}`;
}

async function uploadPaymentProof(base64: string): Promise<string | null> {
    try {
        // Ensure it has the data URI prefix
        const dataUri = base64.startsWith('data:')
            ? base64
            : `data:image/jpeg;base64,${base64}`;

        const result = await cloudinary.uploader.upload(dataUri, {
            folder: 'luxe-fashion/payment-proofs',
            allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        });

        return result.secure_url;
    } catch (err) {
        console.error('[Cloudinary] Payment proof upload failed:', err);
        return null;
    }
}

function calcTotals(items: OrderItemInput[]) {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shippingFee = subtotal >= 150 ? 0 : 15;
    const total = subtotal + shippingFee;
    return { subtotal, shippingFee, total };
}

// ─── POST /api/orders — Create a new order ─────────────────────────────────────

export async function POST(req: NextRequest) {
    try {
        const body: CreateOrderBody = await req.json();

        // ── Validate required fields ──────────────────────────────────────────────
        const required = ['firstName', 'lastName', 'phone', 'address', 'city', 'department', 'items'];
        for (const field of required) {
            if (!body[field as keyof CreateOrderBody]) {
                return NextResponse.json(
                    { error: `Missing required field: ${field}` },
                    { status: 400 }
                );
            }
        }

        if (!Array.isArray(body.items) || body.items.length === 0) {
            return NextResponse.json(
                { error: 'Order must contain at least one item' },
                { status: 400 }
            );
        }

        // ── Upload payment proof to Cloudinary ────────────────────────────────────
        let paymentProofUrl: string | null = null;
        if (body.paymentProof) {
            paymentProofUrl = await uploadPaymentProof(body.paymentProof);
        }

        // ── Calculate totals ──────────────────────────────────────────────────────
        const { subtotal, shippingFee, total } = calcTotals(body.items);

        // ── Create order in DB ────────────────────────────────────────────────────
        const order = await prisma.order.create({
            data: {
                orderNumber: generateOrderNumber(),
                customerName: `${body.firstName} ${body.lastName}`,
                customerPhone: body.phone,
                customerEmail: body.email ?? null,
                address: body.address,
                city: body.city,
                department: body.department,
                notes: body.notes ?? null,
                subtotal,
                shippingFee,
                total,
                status: 'PAYMENT_SUBMITTED',
                paymentProofUrl,
                items: {
                    create: body.items.map(item => ({
                        productId: item.productId,
                        name: item.name,
                        price: item.price,
                        qty: item.qty,
                        size: item.selectedSize,
                        color: item.selectedColor,
                    })),
                },
            },
            include: {
                items: true,
            },
        });

        return NextResponse.json(
            { success: true, order },
            { status: 201 }
        );

    } catch (err) {
        console.error('[POST /api/orders]', err);
        return NextResponse.json(
            { error: 'Failed to create order. Please try again.' },
            { status: 500 }
        );
    }
}

// ─── GET /api/orders — List all orders (admin only) ───────────────────────────

export async function GET(req: NextRequest) {
    try {
        // Verify admin JWT
        const auth = await verifyAdmin(req);
        if (!auth.ok) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Query params
        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');
        const page = Math.max(1, Number(searchParams.get('page') ?? 1));
        const limit = Math.min(50, Number(searchParams.get('limit') ?? 20));
        const skip = (page - 1) * limit;
        const search = searchParams.get('search') ?? '';

        const where = {
            ...(status ? { status: status as any } : {}),
            ...(search
                ? {
                    OR: [
                        { orderNumber: { contains: search, mode: 'insensitive' as const } },
                        { customerName: { contains: search, mode: 'insensitive' as const } },
                        { customerPhone: { contains: search, mode: 'insensitive' as const } },
                    ],
                }
                : {}),
        };

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                include: {
                    items: {
                        include: { product: { select: { name: true, images: { take: 1 } } } },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            prisma.order.count({ where }),
        ]);

        return NextResponse.json({
            orders,
            pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        });

    } catch (err) {
        console.error('[GET /api/orders]', err);
        return NextResponse.json(
            { error: 'Failed to fetch orders.' },
            { status: 500 }
        );
    }
}