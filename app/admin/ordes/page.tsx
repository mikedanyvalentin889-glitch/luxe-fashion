'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';

// ─── Types ─────────────────────────────────────────────────────────────────────

type OrderStatus =
    | 'PENDING_PAYMENT'
    | 'PAYMENT_SUBMITTED'
    | 'PAID'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED';

interface OrderItem {
    id: string;
    name: string;
    qty: number;
    price: number;
    size?: string;
    color?: string;
}

interface Order {
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    address: string;
    city: string;
    department: string;
    notes?: string;
    subtotal: number;
    shippingFee: number;
    total: number;
    status: OrderStatus;
    paymentProofUrl?: string;
    moncashRef?: string;
    createdAt: string;
    updatedAt: string;
    items: OrderItem[];
}

type SortKey = 'createdAt' | 'total' | 'status' | 'customerName';
type SortDir = 'asc' | 'desc';

// ─── Constants ─────────────────────────────────────────────────────────────────

const HTG_RATE = 130;

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string }> = {
    PENDING_PAYMENT: { label: 'Pending Payment', color: '#888', bg: 'rgba(136,136,136,0.12)' },
    PAYMENT_SUBMITTED: { label: 'Payment Submitted', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
    PAID: { label: 'Paid', color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
    PROCESSING: { label: 'Processing', color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
    SHIPPED: { label: 'Shipped', color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
    DELIVERED: { label: 'Delivered', color: '#22C55E', bg: 'rgba(34,197,94,0.12)' },
    CANCELLED: { label: 'Cancelled', color: '#EF4444', bg: 'rgba(239,68,68,0.12)' },
};

const MOCK_ORDERS: Order[] = [
    {
        id: '1', orderNumber: 'LUXE-ABC123', customerName: 'Marie-Claire Dupont',
        customerPhone: '+509 3456-7890', customerEmail: 'marie@email.com',
        address: 'Rue Capois #12', city: 'Port-au-Prince', department: 'Ouest',
        subtotal: 189, shippingFee: 0, total: 189,
        status: 'PAYMENT_SUBMITTED', paymentProofUrl: '',
        createdAt: '2025-06-08T10:30:00Z', updatedAt: '2025-06-08T10:30:00Z',
        items: [{ id: 'i1', name: 'Midnight Silk Dress', qty: 1, price: 189, size: 'M', color: '#1A1A2E' }],
    },
    {
        id: '2', orderNumber: 'LUXE-DEF456', customerName: 'Jean-Pierre Laurent',
        customerPhone: '+509 3789-0123',
        address: 'Delmas 32 #45', city: 'Delmas', department: 'Ouest',
        subtotal: 260, shippingFee: 0, total: 260,
        status: 'PAID', moncashRef: 'MC-XY9821',
        createdAt: '2025-06-08T09:15:00Z', updatedAt: '2025-06-08T11:00:00Z',
        items: [
            { id: 'i2', name: 'Classic Linen Blazer', qty: 1, price: 245, size: 'L' },
            { id: 'i3', name: 'Boys Sport Set', qty: 1, price: 15, size: '7-8Y' },
        ],
    },
    {
        id: '3', orderNumber: 'LUXE-GHI789', customerName: 'Sophia Marcelin',
        customerPhone: '+509 3234-5678',
        address: 'Bel Air Rue #8', city: 'Cap-Haïtien', department: 'Nord',
        subtotal: 89, shippingFee: 15, total: 104,
        status: 'PROCESSING',
        createdAt: '2025-06-07T18:45:00Z', updatedAt: '2025-06-07T20:00:00Z',
        items: [{ id: 'i4', name: 'Teen Streetwear Set', qty: 1, price: 89, size: 'S', color: '#FF6B35' }],
    },
    {
        id: '4', orderNumber: 'LUXE-JKL012', customerName: 'David Exantus',
        customerPhone: '+509 3567-8901', notes: 'Please call before delivery',
        address: 'Rue Pétion #22', city: 'Jacmel', department: 'Sud-Est',
        subtotal: 65, shippingFee: 15, total: 80,
        status: 'SHIPPED',
        createdAt: '2025-06-07T14:20:00Z', updatedAt: '2025-06-08T08:00:00Z',
        items: [{ id: 'i5', name: 'Girls Floral Collection', qty: 1, price: 65, size: '5-6Y' }],
    },
    {
        id: '5', orderNumber: 'LUXE-MNO345', customerName: 'Nathalie Pierre',
        customerPhone: '+509 3890-1234', customerEmail: 'nathalie@email.com',
        address: 'Lalue #5', city: 'Port-au-Prince', department: 'Ouest',
        subtotal: 320, shippingFee: 0, total: 320,
        status: 'DELIVERED',
        createdAt: '2025-06-06T11:00:00Z', updatedAt: '2025-06-07T16:00:00Z',
        items: [{ id: 'i6', name: 'Satin Evening Gown', qty: 1, price: 320, size: 'S', color: '#2D0A3F' }],
    },
    {
        id: '6', orderNumber: 'LUXE-PQR678', customerName: 'Claudette Moreau',
        customerPhone: '+509 3123-4567',
        address: 'Martissant #3', city: 'Port-au-Prince', department: 'Ouest',
        subtotal: 220, shippingFee: 0, total: 220,
        status: 'PENDING_PAYMENT',
        createdAt: '2025-06-06T08:30:00Z', updatedAt: '2025-06-06T08:30:00Z',
        items: [{ id: 'i7', name: 'Luxury Knit Sweater', qty: 1, price: 220, size: 'M', color: '#3A1A1A' }],
    },
    {
        id: '7', orderNumber: 'LUXE-STU901', customerName: 'Robert Jean',
        customerPhone: '+509 3456-0000',
        address: 'Pétion-Ville #18', city: 'Pétion-Ville', department: 'Ouest',
        subtotal: 175, shippingFee: 0, total: 175,
        status: 'CANCELLED',
        createdAt: '2025-06-05T16:00:00Z', updatedAt: '2025-06-05T18:00:00Z',
        items: [{ id: 'i8', name: 'Premium Denim Jacket', qty: 1, price: 175, size: 'L', color: '#1A2A3A' }],
    },
];

// ─── Helpers ───────────────────────────────────────────────────────────────────

function buildWhatsAppMsg(order: Order) {
    const lines = order.items
        .map(i => `  • ${i.name} ×${i.qty} — $${(i.price * i.qty).toFixed(2)}`)
        .join('\n');
    return encodeURIComponent(
        `🛍️ *Order Update — LUXE Fashion*\n\n` +
        `📦 Order: *${order.orderNumber}*\n` +
        `👤 ${order.customerName}\n` +
        `📞 ${order.customerPhone}\n\n` +
        `🧾 *Items:*\n${lines}\n\n` +
        `💰 Total: $${order.total.toFixed(2)} (HTG ${(order.total * HTG_RATE).toFixed(0)})\n` +
        `📍 ${order.address}, ${order.city}\n\n` +
        `✅ Status: ${STATUS_CONFIG[order.status].label}`
    );
}

// ─── Status Badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: OrderStatus }) {
    const cfg = STATUS_CONFIG[status];
    return (
        <span
            className="inline-flex items-center text-[0.6rem] font-bold
        tracking-[0.15em] uppercase px-2 py-1 whitespace-nowrap"
            style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}22` }}
        >
            {cfg.label}
        </span>
    );
}

// ─── Sidebar (same as dashboard) ──────────────────────────────────────────────

const NAV_LINKS = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: '◈' },
    { label: 'Orders', href: '/admin/orders', icon: '◉' },
    { label: 'Products', href: '/admin/products', icon: '◧' },
    { label: 'AI Models', href: '/admin/ai-models', icon: '◌' },
];

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
    return (
        <>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 bg-black/70 lg:hidden"
                        onClick={onClose}
                    />
                )}
            </AnimatePresence>
            <motion.aside
                initial={false}
                animate={{ x: open ? 0 : '-100%' }}
                transition={{ type: 'tween', duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#080808]
          border-r border-zinc-800/80 flex flex-col lg:translate-x-0 lg:static lg:z-auto"
            >
                <div className="px-6 py-6 border-b border-zinc-800/60">
                    <Link href="/" className="flex items-center gap-3">
                        <span className="text-xl font-bold tracking-[0.4em] text-gold uppercase">LUXE</span>
                        <span className="text-[0.6rem] tracking-[0.25em] text-zinc-600 uppercase
              border border-zinc-800 px-1.5 py-0.5">Admin</span>
                    </Link>
                </div>
                <nav className="flex-1 px-3 py-5 space-y-1">
                    {NAV_LINKS.map(link => (
                        <Link key={link.href} href={link.href} onClick={onClose}
                            className={`flex items-center gap-3 px-3 py-2.5 text-sm
                tracking-[0.15em] uppercase transition-colors duration-150
                ${link.href === '/admin/orders'
                                    ? 'text-gold bg-gold/8 border-l-2 border-gold'
                                    : 'text-zinc-500 hover:text-white hover:bg-zinc-900'}`}>
                            <span className="text-base">{link.icon}</span>{link.label}
                        </Link>
                    ))}
                </nav>
                <div className="px-4 py-5 border-t border-zinc-800/60">
                    <Link href="/admin/login"
                        className="flex items-center gap-2 text-zinc-500 hover:text-red-400
              text-[0.7rem] tracking-[0.2em] uppercase transition-colors duration-150">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="1.5">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        Logout
                    </Link>
                </div>
            </motion.aside>
        </>
    );
}

// ─── Order Detail Drawer ───────────────────────────────────────────────────────

function OrderDrawer({
    order,
    onClose,
    onStatusChange,
}: {
    order: Order;
    onClose: () => void;
    onStatusChange: (id: string, status: OrderStatus) => void;
}) {
    const [newStatus, setNewStatus] = useState<OrderStatus>(order.status);
    const [moncashRef, setMoncashRef] = useState(order.moncashRef ?? '');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await fetch(`/api/orders/${order.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus, moncashRef }),
            });
            onStatusChange(order.id, newStatus);
            setSaved(true);
            setTimeout(() => { setSaved(false); onClose(); }, 900);
        } catch {
            // handle error
        } finally {
            setSaving(false);
        }
    };

    const waUrl = `https://wa.me/${order.customerPhone.replace(/\D/g, '')}?text=${buildWhatsAppMsg(order)}`;

    return (
        <>
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Drawer */}
            <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'tween', duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                className="fixed top-0 right-0 bottom-0 z-[70] w-full sm:w-[480px]
          bg-[#0D0D0D] border-l border-zinc-800 flex flex-col"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4
          border-b border-zinc-800 shrink-0">
                    <div>
                        <p className="text-[0.62rem] tracking-[0.3em] uppercase text-zinc-500">
                            Order Details
                        </p>
                        <p className="font-mono font-bold text-gold text-sm mt-0.5">
                            {order.orderNumber}
                        </p>
                    </div>
                    <button onClick={onClose}
                        className="text-zinc-500 hover:text-white transition-colors duration-150">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="1.5">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Scrollable body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-6">

                    {/* Current status */}
                    <div className="flex items-center justify-between">
                        <StatusBadge status={order.status} />
                        <span className="text-[0.62rem] text-zinc-600">
                            {new Date(order.createdAt).toLocaleString('fr-HT', {
                                dateStyle: 'medium', timeStyle: 'short',
                            })}
                        </span>
                    </div>

                    {/* Customer */}
                    <section>
                        <p className="text-[0.62rem] tracking-[0.3em] uppercase text-zinc-500 mb-3">
                            Customer Info
                        </p>
                        <div className="bg-zinc-900 border border-zinc-800 p-4 space-y-2">
                            <Row label="Name" value={order.customerName} />
                            <Row label="Phone" value={order.customerPhone} copy />
                            {order.customerEmail && <Row label="Email" value={order.customerEmail} copy />}
                            <Row label="Address" value={`${order.address}, ${order.city}, ${order.department}`} />
                            {order.notes && (
                                <Row label="Notes" value={order.notes} italic />
                            )}
                        </div>
                    </section>

                    {/* Items */}
                    <section>
                        <p className="text-[0.62rem] tracking-[0.3em] uppercase text-zinc-500 mb-3">
                            Items ({order.items.reduce((s, i) => s + i.qty, 0)})
                        </p>
                        <div className="bg-zinc-900 border border-zinc-800 divide-y divide-zinc-800">
                            {order.items.map(item => (
                                <div key={item.id} className="flex items-center justify-between p-3 gap-3">
                                    <div className="min-w-0">
                                        <p className="text-xs text-white line-clamp-1">{item.name}</p>
                                        <p className="text-[0.62rem] text-zinc-500 mt-0.5 flex gap-2">
                                            {item.size && <span>Size: {item.size}</span>}
                                            {item.color && (
                                                <span className="flex items-center gap-1">
                                                    Color:
                                                    <span className="w-2.5 h-2.5 rounded-full inline-block border border-zinc-700"
                                                        style={{ background: item.color }} />
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-xs text-gold">
                                            ${(item.price * item.qty).toFixed(2)}
                                        </p>
                                        <p className="text-[0.6rem] text-zinc-600">×{item.qty}</p>
                                    </div>
                                </div>
                            ))}

                            {/* Totals */}
                            <div className="p-3 space-y-1.5">
                                <div className="flex justify-between text-xs text-zinc-400">
                                    <span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-zinc-400">
                                    <span>Shipping</span>
                                    <span className={order.shippingFee === 0 ? 'text-green-400' : ''}>
                                        {order.shippingFee === 0 ? 'FREE' : `$${order.shippingFee.toFixed(2)}`}
                                    </span>
                                </div>
                                <div className="flex justify-between items-baseline pt-1.5
                  border-t border-zinc-800">
                                    <span className="text-[0.65rem] uppercase tracking-widest text-zinc-400">
                                        Total
                                    </span>
                                    <div className="text-right">
                                        <p className="text-base font-bold text-gold">
                                            ${order.total.toFixed(2)}
                                        </p>
                                        <p className="text-[0.6rem] text-zinc-600">
                                            HTG {(order.total * HTG_RATE).toFixed(0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Payment proof */}
                    {order.paymentProofUrl && (
                        <section>
                            <p className="text-[0.62rem] tracking-[0.3em] uppercase text-zinc-500 mb-3">
                                Payment Proof
                            </p>
                            <a href={order.paymentProofUrl} target="_blank" rel="noopener noreferrer"
                                className="block">
                                <img
                                    src={order.paymentProofUrl}
                                    alt="Payment proof"
                                    className="w-full max-h-52 object-contain border border-zinc-800
                    hover:border-gold transition-colors duration-200"
                                />
                                <p className="text-[0.62rem] text-zinc-600 mt-1 text-center">
                                    Click to open full size ↗
                                </p>
                            </a>
                        </section>
                    )}

                    {/* MonCash ref */}
                    <section>
                        <p className="text-[0.62rem] tracking-[0.3em] uppercase text-zinc-500 mb-2">
                            MonCash Reference
                        </p>
                        <input
                            type="text"
                            value={moncashRef}
                            onChange={e => setMoncashRef(e.target.value)}
                            placeholder="MC-XXXXXXXX"
                            className="w-full bg-zinc-900 border border-zinc-800 focus:border-gold
                text-white text-sm px-4 py-2.5 outline-none transition-colors duration-200
                placeholder:text-zinc-700 font-mono"
                        />
                    </section>

                    {/* Status selector */}
                    <section>
                        <p className="text-[0.62rem] tracking-[0.3em] uppercase text-zinc-500 mb-3">
                            Update Status
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {(Object.keys(STATUS_CONFIG) as OrderStatus[]).map(s => {
                                const cfg = STATUS_CONFIG[s];
                                return (
                                    <button
                                        key={s}
                                        onClick={() => setNewStatus(s)}
                                        className={`text-left px-3 py-2.5 border text-[0.62rem]
                      tracking-wider uppercase transition-all duration-150 flex
                      items-center gap-2
                      ${newStatus === s
                                                ? 'border-gold bg-gold/8 text-gold'
                                                : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}
                                    >
                                        <span
                                            className="w-2 h-2 rounded-full shrink-0"
                                            style={{ background: cfg.color }}
                                        />
                                        {cfg.label}
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                </div>

                {/* Footer actions */}
                <div className="shrink-0 border-t border-zinc-800 p-4 space-y-3">
                    {/* WhatsApp */}
                    <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full bg-[#25D366]
              hover:bg-[#20BA5A] text-white font-bold text-[0.7rem] tracking-[0.2em]
              uppercase py-3 transition-colors duration-200"
                    >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.533 5.862L.057 23.428a.5.5 0 0 0 .608.61l5.7-1.461A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.653-.518-5.168-1.42l-.37-.22-3.383.867.895-3.296-.242-.384A9.951 9.951 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                        </svg>
                        WhatsApp Customer
                    </a>

                    <div className="flex gap-2">
                        <button
                            onClick={onClose}
                            className="flex-1 border border-zinc-700 text-zinc-400 text-[0.7rem]
                tracking-[0.2em] uppercase py-3 hover:border-zinc-500
                transition-colors duration-150"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving || (newStatus === order.status && moncashRef === (order.moncashRef ?? ''))}
                            className="flex-1 bg-gold hover:bg-yellow-400 disabled:opacity-40
                disabled:cursor-not-allowed text-black font-bold text-[0.7rem]
                tracking-[0.2em] uppercase py-3 transition-colors duration-200
                flex items-center justify-center gap-2"
                        >
                            {saving ? (
                                <svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24"
                                    fill="none" stroke="currentColor" strokeWidth="2.5">
                                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                </svg>
                            ) : saved ? (
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="2.5">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            ) : null}
                            {saved ? 'Saved!' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </>
    );
}

// ─── Info Row ──────────────────────────────────────────────────────────────────

function Row({
    label, value, copy = false, italic = false,
}: {
    label: string; value: string; copy?: boolean; italic?: boolean;
}) {
    const [copied, setCopied] = useState(false);
    const handleCopy = async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="flex items-start justify-between gap-4">
            <span className="text-[0.6rem] tracking-widest uppercase text-zinc-600 shrink-0 mt-0.5">
                {label}
            </span>
            <div className="flex items-center gap-1.5 min-w-0">
                <span className={`text-xs text-zinc-300 text-right break-all
          ${italic ? 'italic text-zinc-500' : ''}`}>
                    {value}
                </span>
                {copy && (
                    <button onClick={handleCopy}
                        className="text-zinc-600 hover:text-gold transition-colors duration-150 shrink-0">
                        {copied
                            ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                stroke="#4ade80" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                            : <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                        }
                    </button>
                )}
            </div>
        </div>
    );
}

// ─── Orders Page ───────────────────────────────────────────────────────────────

export default function AdminOrdersPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState<Order | null>(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>(
        (searchParams.get('status') as OrderStatus) ?? 'ALL'
    );
    const [sortKey, setSortKey] = useState<SortKey>('createdAt');
    const [sortDir, setSortDir] = useState<SortDir>('desc');
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;

    // Fetch orders
    useEffect(() => {
        const fetch_ = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page: String(page),
                    limit: String(PER_PAGE),
                    ...(statusFilter !== 'ALL' ? { status: statusFilter } : {}),
                    ...(search ? { search } : {}),
                });
                const res = await fetch(`/api/orders?${params}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.orders) setOrders(data.orders);
                }
            } catch {
                // keep mock data
            } finally {
                setLoading(false);
            }
        };
        fetch_();
    }, [page, statusFilter, search]);

    // Filter + sort (client-side on mock data)
    const displayed = useMemo(() => {
        let list = [...orders];

        if (statusFilter !== 'ALL')
            list = list.filter(o => o.status === statusFilter);

        if (search.trim())
            list = list.filter(o =>
                o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
                o.customerName.toLowerCase().includes(search.toLowerCase()) ||
                o.customerPhone.includes(search)
            );

        list.sort((a, b) => {
            let va: number | string = a[sortKey] as string;
            let vb: number | string = b[sortKey] as string;
            if (sortKey === 'total') { va = a.total; vb = b.total; }
            if (va < vb) return sortDir === 'asc' ? -1 : 1;
            if (va > vb) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });

        return list;
    }, [orders, statusFilter, search, sortKey, sortDir]);

    const paginated = displayed.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    const totalPages = Math.ceil(displayed.length / PER_PAGE);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDir('desc'); }
    };

    const handleStatusChange = (id: string, status: OrderStatus) => {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    };

    const SortIcon = ({ col }: { col: SortKey }) => (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke={sortKey === col ? '#C9A84C' : '#555'} strokeWidth="2.5">
            {sortDir === 'asc' || sortKey !== col
                ? <polyline points="18 15 12 9 6 15" />
                : <polyline points="6 9 12 15 18 9" />}
        </svg>
    );

    // Status counts for pill badges
    const counts = useMemo(() => {
        const c: Record<string, number> = { ALL: orders.length };
        orders.forEach(o => { c[o.status] = (c[o.status] ?? 0) + 1; });
        return c;
    }, [orders]);

    return (
        <div className="min-h-screen bg-[#0A0A0A] flex">
            <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <div className="flex-1 flex flex-col min-w-0 lg:ml-64">

                {/* Top bar */}
                <header className="h-14 bg-[#080808] border-b border-zinc-800/80
          flex items-center justify-between px-4 md:px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(o => !o)}
                            className="lg:hidden text-zinc-500 hover:text-white p-1">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5">
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <line x1="3" y1="12" x2="21" y2="12" />
                                <line x1="3" y1="18" x2="15" y2="18" />
                            </svg>
                        </button>
                        <h1 className="text-[0.7rem] tracking-[0.3em] uppercase text-zinc-400">
                            Orders Management
                        </h1>
                    </div>
                    <p className="text-[0.65rem] text-zinc-600 hidden sm:block">
                        {displayed.length} order{displayed.length !== 1 ? 's' : ''}
                    </p>
                </header>

                <main className="flex-1 p-4 md:p-6 space-y-5 overflow-y-auto">

                    {/* Search + filter toolbar */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Search */}
                        <div className="relative flex-1">
                            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600"
                                width="14" height="14" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input
                                type="search"
                                value={search}
                                onChange={e => { setSearch(e.target.value); setPage(1); }}
                                placeholder="Search by order #, name or phone..."
                                className="w-full bg-zinc-900 border border-zinc-800 focus:border-gold
                  text-white text-sm pl-10 pr-4 py-2.5 outline-none
                  transition-colors duration-200 placeholder:text-zinc-600"
                            />
                        </div>

                        {/* Export (placeholder) */}
                        <button className="border border-zinc-800 hover:border-zinc-600 text-zinc-500
              hover:text-white text-[0.7rem] tracking-[0.2em] uppercase px-4 py-2.5
              transition-colors duration-150 flex items-center gap-2 shrink-0">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            Export CSV
                        </button>
                    </div>

                    {/* Status filter pills */}
                    <div className="flex flex-wrap gap-2">
                        {(['ALL', ...Object.keys(STATUS_CONFIG)] as (OrderStatus | 'ALL')[]).map(s => {
                            const count = counts[s] ?? 0;
                            const cfg = s !== 'ALL' ? STATUS_CONFIG[s as OrderStatus] : null;
                            return (
                                <button
                                    key={s}
                                    onClick={() => { setStatusFilter(s); setPage(1); }}
                                    className={`flex items-center gap-1.5 text-[0.62rem] tracking-widest
                    uppercase px-3 py-1.5 border transition-colors duration-150
                    ${statusFilter === s
                                            ? 'border-gold text-gold bg-gold/8'
                                            : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}
                                >
                                    {cfg && (
                                        <span className="w-1.5 h-1.5 rounded-full"
                                            style={{ background: cfg.color }} />
                                    )}
                                    {s === 'ALL' ? 'All' : cfg!.label}
                                    {count > 0 && (
                                        <span className={`text-[0.55rem] px-1.5 py-0.5 rounded-sm
                      ${statusFilter === s ? 'bg-gold/20 text-gold' : 'bg-zinc-800 text-zinc-500'}`}>
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Table */}
                    <div className="bg-zinc-900 border border-zinc-800 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm min-w-[700px]">
                                <thead>
                                    <tr className="border-b border-zinc-800">
                                        {[
                                            { label: 'Order #', key: null },
                                            { label: 'Customer', key: 'customerName' as SortKey },
                                            { label: 'Amount', key: 'total' as SortKey },
                                            { label: 'Status', key: 'status' as SortKey },
                                            { label: 'Date', key: 'createdAt' as SortKey },
                                            { label: 'Actions', key: null },
                                        ].map(col => (
                                            <th key={col.label}
                                                className="text-left px-4 py-3 text-[0.6rem] tracking-[0.25em]
                          uppercase text-zinc-600 font-normal whitespace-nowrap"
                                            >
                                                {col.key ? (
                                                    <button
                                                        onClick={() => handleSort(col.key!)}
                                                        className="flex items-center gap-1.5 hover:text-zinc-300
                              transition-colors duration-150"
                                                    >
                                                        {col.label}
                                                        <SortIcon col={col.key!} />
                                                    </button>
                                                ) : col.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="py-20 text-center">
                                                <svg className="animate-spin text-gold mx-auto" width="22" height="22"
                                                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                                </svg>
                                            </td>
                                        </tr>
                                    ) : paginated.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-20 text-center text-zinc-600
                        text-xs tracking-widest uppercase">
                                                No orders found
                                            </td>
                                        </tr>
                                    ) : (
                                        <AnimatePresence>
                                            {paginated.map((order, i) => (
                                                <motion.tr
                                                    key={order.id}
                                                    initial={{ opacity: 0, y: 8 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.25, delay: i * 0.04 }}
                                                    className="border-b border-zinc-800/50 last:border-none
                            hover:bg-zinc-800/25 transition-colors duration-100 group"
                                                >
                                                    <td className="px-4 py-3.5">
                                                        <span className="font-mono text-xs text-gold">
                                                            {order.orderNumber}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <p className="text-xs text-white whitespace-nowrap">
                                                            {order.customerName}
                                                        </p>
                                                        <p className="text-[0.6rem] text-zinc-500 mt-0.5">
                                                            {order.customerPhone}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <p className="text-xs font-semibold text-gold">
                                                            ${order.total.toFixed(2)}
                                                        </p>
                                                        <p className="text-[0.58rem] text-zinc-600">
                                                            HTG {(order.total * HTG_RATE).toFixed(0)}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <StatusBadge status={order.status} />
                                                    </td>
                                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                                        <p className="text-xs text-zinc-400">
                                                            {new Date(order.createdAt).toLocaleDateString('fr-HT', {
                                                                day: '2-digit', month: 'short', year: '2-digit',
                                                            })}
                                                        </p>
                                                        <p className="text-[0.6rem] text-zinc-600">
                                                            {new Date(order.createdAt).toLocaleTimeString('fr-HT', {
                                                                hour: '2-digit', minute: '2-digit',
                                                            })}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => setSelected(order)}
                                                                className="text-[0.6rem] tracking-widest uppercase
                                  text-zinc-500 hover:text-gold border border-zinc-800
                                  hover:border-gold px-2.5 py-1.5
                                  transition-colors duration-150"
                                                            >
                                                                Manage
                                                            </button>
                                                            <a
                                                                href={`https://wa.me/${order.customerPhone.replace(/\D/g, '')}?text=${buildWhatsAppMsg(order)}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-zinc-600 hover:text-[#25D366]
                                  transition-colors duration-150"
                                                                title="WhatsApp"
                                                            >
                                                                <svg width="14" height="14" viewBox="0 0 24 24"
                                                                    fill="currentColor">
                                                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                                                                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.533 5.862L.057 23.428a.5.5 0 0 0 .608.61l5.7-1.461A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.653-.518-5.168-1.42l-.37-.22-3.383.867.895-3.296-.242-.384A9.951 9.951 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                                                                </svg>
                                                            </a>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </AnimatePresence>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-4 py-3
                border-t border-zinc-800">
                                <p className="text-[0.62rem] text-zinc-600">
                                    Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, displayed.length)} of {displayed.length}
                                </p>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="w-8 h-8 border border-zinc-800 text-zinc-500 hover:border-zinc-600
                      hover:text-white disabled:opacity-30 disabled:cursor-not-allowed
                      transition-colors duration-150 flex items-center justify-center"
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2">
                                            <polyline points="15 18 9 12 15 6" />
                                        </svg>
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                                        <button key={n} onClick={() => setPage(n)}
                                            className={`w-8 h-8 border text-[0.65rem] font-mono
                        transition-colors duration-150
                        ${n === page
                                                    ? 'border-gold text-gold bg-gold/10'
                                                    : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}>
                                            {n}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        className="w-8 h-8 border border-zinc-800 text-zinc-500 hover:border-zinc-600
                      hover:text-white disabled:opacity-30 disabled:cursor-not-allowed
                      transition-colors duration-150 flex items-center justify-center"
                                    >
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2">
                                            <polyline points="9 18 15 12 9 6" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Order drawer */}
            <AnimatePresence>
                {selected && (
                    <OrderDrawer
                        order={selected}
                        onClose={() => setSelected(null)}
                        onStatusChange={handleStatusChange}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}