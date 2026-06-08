'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

interface Order {
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
    items: { name: string; qty: number; price: number }[];
    paymentProofUrl?: string;
}

interface Stats {
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    deliveredOrders: number;
    todayOrders: number;
    todayRevenue: number;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string }> = {
    PENDING_PAYMENT: { label: 'Pending Payment', color: '#888', bg: 'rgba(136,136,136,0.1)' },
    PAYMENT_SUBMITTED: { label: 'Payment Submitted', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' },
    PAID: { label: 'Paid', color: '#10B981', bg: 'rgba(16,185,129,0.1)' },
    PROCESSING: { label: 'Processing', color: '#3B82F6', bg: 'rgba(59,130,246,0.1)' },
    SHIPPED: { label: 'Shipped', color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)' },
    DELIVERED: { label: 'Delivered', color: '#22C55E', bg: 'rgba(34,197,94,0.1)' },
    CANCELLED: { label: 'Cancelled', color: '#EF4444', bg: 'rgba(239,68,68,0.1)' },
};

const NAV_LINKS = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: '◈' },
    { label: 'Orders', href: '/admin/orders', icon: '◉' },
    { label: 'Products', href: '/admin/products', icon: '◧' },
    { label: 'AI Models', href: '/admin/ai-models', icon: '◌' },
];

// ─── Mock Data (replace with real API calls) ───────────────────────────────────

const MOCK_STATS: Stats = {
    totalOrders: 128,
    totalRevenue: 24680,
    pendingOrders: 12,
    deliveredOrders: 89,
    todayOrders: 7,
    todayRevenue: 1340,
};

const MOCK_ORDERS: Order[] = [
    { id: '1', orderNumber: 'LUXE-ABC123', customerName: 'Marie-Claire Dupont', customerPhone: '+509 3456-7890', total: 189, status: 'PAYMENT_SUBMITTED', createdAt: '2025-06-08T10:30:00Z', items: [{ name: 'Midnight Silk Dress', qty: 1, price: 189 }], paymentProofUrl: '' },
    { id: '2', orderNumber: 'LUXE-DEF456', customerName: 'Jean-Pierre Laurent', customerPhone: '+509 3789-0123', total: 260, status: 'PAID', createdAt: '2025-06-08T09:15:00Z', items: [{ name: 'Classic Linen Blazer', qty: 1, price: 245 }, { name: 'Boys Sport Set', qty: 1, price: 15 }] },
    { id: '3', orderNumber: 'LUXE-GHI789', customerName: 'Sophia Marcelin', customerPhone: '+509 3234-5678', total: 89, status: 'PROCESSING', createdAt: '2025-06-07T18:45:00Z', items: [{ name: 'Teen Streetwear Set', qty: 1, price: 89 }] },
    { id: '4', orderNumber: 'LUXE-JKL012', customerName: 'David Exantus', customerPhone: '+509 3567-8901', total: 65, status: 'SHIPPED', createdAt: '2025-06-07T14:20:00Z', items: [{ name: 'Girls Floral Collection', qty: 1, price: 65 }] },
    { id: '5', orderNumber: 'LUXE-MNO345', customerName: 'Nathalie Pierre', customerPhone: '+509 3890-1234', total: 320, status: 'DELIVERED', createdAt: '2025-06-06T11:00:00Z', items: [{ name: 'Satin Evening Gown', qty: 1, price: 320 }] },
    { id: '6', orderNumber: 'LUXE-PQR678', customerName: 'Claudette Moreau', customerPhone: '+509 3123-4567', total: 220, status: 'PENDING_PAYMENT', createdAt: '2025-06-06T08:30:00Z', items: [{ name: 'Luxury Knit Sweater', qty: 1, price: 220 }] },
    { id: '7', orderNumber: 'LUXE-STU901', customerName: 'Robert Jean', customerPhone: '+509 3456-7890', total: 175, status: 'CANCELLED', createdAt: '2025-06-05T16:00:00Z', items: [{ name: 'Premium Denim Jacket', qty: 1, price: 175 }] },
];

// ─── Sidebar ───────────────────────────────────────────────────────────────────

function Sidebar({
    open,
    onClose,
    onLogout,
}: {
    open: boolean;
    onClose: () => void;
    onLogout: () => void;
}) {
    return (
        <>
            {/* Mobile backdrop */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[40] bg-black/70 lg:hidden"
                        onClick={onClose}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar panel */}
            <motion.aside
                initial={false}
                animate={{ x: open ? 0 : '-100%' }}
                transition={{ type: 'tween', duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="fixed top-0 left-0 bottom-0 z-[50] w-64 bg-[#080808]
          border-r border-zinc-800/80 flex flex-col lg:translate-x-0
          lg:static lg:z-auto"
            >
                {/* Logo */}
                <div className="px-6 py-6 border-b border-zinc-800/60">
                    <Link href="/" className="flex items-center gap-3">
                        <span className="text-xl font-bold tracking-[0.4em] text-gold uppercase">
                            LUXE
                        </span>
                        <span className="text-[0.6rem] tracking-[0.25em] text-zinc-600
              uppercase border border-zinc-800 px-1.5 py-0.5">
                            Admin
                        </span>
                    </Link>
                </div>

                {/* Nav links */}
                <nav className="flex-1 px-3 py-5 space-y-1">
                    {NAV_LINKS.map(link => (
                        <Link
                            key={link.href}
                            href={link.href}
                            onClick={onClose}
                            className={`flex items-center gap-3 px-3 py-2.5 text-sm
                tracking-[0.15em] uppercase transition-colors duration-150
                ${link.href === '/admin/dashboard'
                                    ? 'text-gold bg-gold/8 border-l-2 border-gold'
                                    : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
                                }`}
                        >
                            <span className="text-base leading-none">{link.icon}</span>
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Bottom — user info + logout */}
                <div className="px-4 py-5 border-t border-zinc-800/60 space-y-3">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/30
              flex items-center justify-center text-gold text-xs font-bold">
                            A
                        </div>
                        <div>
                            <p className="text-xs text-white font-medium">Admin</p>
                            <p className="text-[0.62rem] text-zinc-500 truncate max-w-[130px]">
                                admin@luxefashion.ht
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-zinc-500
              hover:text-red-400 text-[0.7rem] tracking-[0.2em] uppercase
              transition-colors duration-150"
                    >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="1.5">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <polyline points="16 17 21 12 16 7" />
                            <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        Logout
                    </button>
                </div>
            </motion.aside>
        </>
    );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({
    label,
    value,
    sub,
    icon,
    accent = '#C9A84C',
    index = 0,
}: {
    label: string;
    value: string | number;
    sub?: string;
    icon: string;
    accent?: string;
    index?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ref.current) return;
        gsap.from(ref.current, {
            opacity: 0, y: 30, duration: 0.5,
            delay: index * 0.08, ease: 'power3.out',
        });
    }, [index]);

    return (
        <div
            ref={ref}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700
        transition-colors duration-200 p-5"
        >
            <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{icon}</span>
                <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: accent, boxShadow: `0 0 6px ${accent}` }}
                />
            </div>
            <p className="text-2xl font-bold text-white mb-0.5">{value}</p>
            <p className="text-[0.68rem] tracking-[0.2em] uppercase text-zinc-500">
                {label}
            </p>
            {sub && (
                <p className="text-[0.65rem] text-zinc-600 mt-1">{sub}</p>
            )}
        </div>
    );
}

// ─── Status Badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: OrderStatus }) {
    const cfg = STATUS_CONFIG[status];
    return (
        <span
            className="text-[0.6rem] font-bold tracking-[0.15em] uppercase
        px-2 py-1 rounded-sm whitespace-nowrap"
            style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}22` }}
        >
            {cfg.label}
        </span>
    );
}

// ─── Order Detail Modal ────────────────────────────────────────────────────────

function OrderModal({
    order,
    onClose,
    onStatusChange,
}: {
    order: Order;
    onClose: () => void;
    onStatusChange: (id: string, status: OrderStatus) => void;
}) {
    const [newStatus, setNewStatus] = useState<OrderStatus>(order.status);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await fetch(`/api/orders/${order.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            onStatusChange(order.id, newStatus);
            onClose();
        } catch {
            // handle error
        } finally {
            setSaving(false);
        }
    };

    const htg = (order.total * 130).toFixed(0);

    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 flex items-center
        justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="bg-[#0D0D0D] border border-zinc-800 w-full max-w-lg
          max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-zinc-800">
                    <div>
                        <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500">Order</p>
                        <p className="text-gold font-mono font-bold text-sm mt-0.5">
                            {order.orderNumber}
                        </p>
                    </div>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white
            transition-colors duration-150">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="1.5">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <div className="p-5 space-y-5">
                    {/* Customer info */}
                    <div>
                        <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500 mb-2">
                            Customer
                        </p>
                        <p className="text-sm text-white">{order.customerName}</p>
                        <p className="text-xs text-zinc-400">{order.customerPhone}</p>
                        <p className="text-[0.65rem] text-zinc-600 mt-1">
                            {new Date(order.createdAt).toLocaleString('fr-HT', {
                                dateStyle: 'medium', timeStyle: 'short',
                            })}
                        </p>
                    </div>

                    {/* Items */}
                    <div>
                        <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500 mb-2">
                            Items
                        </p>
                        <div className="space-y-2">
                            {order.items.map((item, i) => (
                                <div key={i} className="flex justify-between text-sm
                  border-b border-zinc-800/50 pb-2 last:border-none">
                                    <span className="text-zinc-300">{item.name} ×{item.qty}</span>
                                    <span className="text-gold">${(item.price * item.qty).toFixed(2)}</span>
                                </div>
                            ))}
                            <div className="flex justify-between pt-1">
                                <span className="text-xs text-zinc-500 uppercase tracking-widest">Total</span>
                                <div className="text-right">
                                    <p className="text-gold font-bold">${order.total.toFixed(2)}</p>
                                    <p className="text-[0.62rem] text-zinc-600">HTG {htg}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment proof */}
                    {order.paymentProofUrl && (
                        <div>
                            <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500 mb-2">
                                Payment Proof
                            </p>
                            <a href={order.paymentProofUrl} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={order.paymentProofUrl}
                                    alt="Payment proof"
                                    className="max-h-40 border border-zinc-700 hover:border-gold
                    transition-colors duration-200 object-contain"
                                />
                            </a>
                        </div>
                    )}

                    {/* Status update */}
                    <div>
                        <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500 mb-2">
                            Update Status
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {(Object.keys(STATUS_CONFIG) as OrderStatus[]).map(s => (
                                <button
                                    key={s}
                                    onClick={() => setNewStatus(s)}
                                    className={`text-left px-3 py-2.5 border text-[0.65rem]
                    tracking-wider uppercase transition-all duration-150
                    ${newStatus === s
                                            ? 'border-gold bg-gold/10 text-gold'
                                            : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'
                                        }`}
                                >
                                    {STATUS_CONFIG[s].label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex gap-3 p-5 border-t border-zinc-800">
                    <button onClick={onClose}
                        className="flex-1 border border-zinc-700 text-zinc-400 text-[0.7rem]
              tracking-[0.2em] uppercase py-3 hover:border-zinc-500
              transition-colors duration-150">
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving || newStatus === order.status}
                        className="flex-1 bg-gold hover:bg-yellow-400 disabled:opacity-40
              disabled:cursor-not-allowed text-black font-bold text-[0.7rem]
              tracking-[0.2em] uppercase py-3 transition-colors duration-150
              flex items-center justify-center gap-2"
                    >
                        {saving ? (
                            <svg className="animate-spin" width="13" height="13" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                        ) : null}
                        Save Status
                    </button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ─── Orders Table ──────────────────────────────────────────────────────────────

function OrdersTable({
    orders,
    onSelect,
}: {
    orders: Order[];
    onSelect: (o: Order) => void;
}) {
    return (
        <div className="bg-zinc-900 border border-zinc-800 overflow-hidden">
            <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="text-[0.7rem] tracking-[0.3em] uppercase text-zinc-300">
                    Recent Orders
                </h3>
                <Link href="/admin/orders"
                    className="text-[0.65rem] tracking-widest uppercase text-gold/70
            hover:text-gold transition-colors duration-200">
                    View All →
                </Link>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-zinc-800/80">
                            {['Order #', 'Customer', 'Amount', 'Status', 'Date', 'Action'].map(h => (
                                <th key={h}
                                    className="text-left px-4 py-3 text-[0.62rem] tracking-[0.25em]
                    uppercase text-zinc-600 font-normal whitespace-nowrap">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order, i) => (
                            <motion.tr
                                key={order.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3, delay: i * 0.05 }}
                                className="border-b border-zinc-800/40 last:border-none
                  hover:bg-zinc-800/30 transition-colors duration-150"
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
                                    <p className="text-[0.62rem] text-zinc-500">{order.customerPhone}</p>
                                </td>
                                <td className="px-4 py-3.5">
                                    <p className="text-xs text-gold font-semibold">
                                        ${order.total.toFixed(2)}
                                    </p>
                                    <p className="text-[0.6rem] text-zinc-600">
                                        HTG {(order.total * 130).toFixed(0)}
                                    </p>
                                </td>
                                <td className="px-4 py-3.5">
                                    <StatusBadge status={order.status} />
                                </td>
                                <td className="px-4 py-3.5 whitespace-nowrap">
                                    <span className="text-xs text-zinc-500">
                                        {new Date(order.createdAt).toLocaleDateString('fr-HT', {
                                            day: '2-digit', month: 'short',
                                        })}
                                    </span>
                                </td>
                                <td className="px-4 py-3.5">
                                    <button
                                        onClick={() => onSelect(order)}
                                        className="text-[0.62rem] tracking-widest uppercase text-zinc-500
                      hover:text-gold border border-zinc-800 hover:border-gold
                      px-2.5 py-1.5 transition-colors duration-150"
                                    >
                                        Manage
                                    </button>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

// ─── Revenue Chart (simple bar chart) ─────────────────────────────────────────

function RevenueChart() {
    const data = [
        { day: 'Mon', value: 1200 },
        { day: 'Tue', value: 2100 },
        { day: 'Wed', value: 800 },
        { day: 'Thu', value: 1800 },
        { day: 'Fri', value: 2800 },
        { day: 'Sat', value: 3200 },
        { day: 'Sun', value: 1340 },
    ];
    const max = Math.max(...data.map(d => d.value));

    return (
        <div className="bg-zinc-900 border border-zinc-800 p-5">
            <p className="text-[0.7rem] tracking-[0.3em] uppercase text-zinc-400 mb-5">
                Weekly Revenue
            </p>
            <div className="flex items-end justify-between gap-2 h-28">
                {data.map((d, i) => (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5">
                        <motion.div
                            className="w-full bg-gold/80 hover:bg-gold transition-colors
                duration-200 cursor-default rounded-sm min-h-[4px]"
                            style={{ height: `${(d.value / max) * 100}%` }}
                            initial={{ scaleY: 0, originY: 1 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.5, delay: i * 0.06, ease: 'easeOut' }}
                            title={`$${d.value}`}
                        />
                        <span className="text-[0.58rem] text-zinc-600 uppercase tracking-wider">
                            {d.day}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Top bar ───────────────────────────────────────────────────────────────────

function TopBar({ onMenuToggle }: { onMenuToggle: () => void }) {
    return (
        <header className="h-14 bg-[#080808] border-b border-zinc-800/80
      flex items-center justify-between px-4 md:px-6 shrink-0">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuToggle}
                    className="lg:hidden text-zinc-500 hover:text-white
            transition-colors duration-150 p-1"
                    aria-label="Toggle menu"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="1.5">
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <line x1="3" y1="12" x2="21" y2="12" />
                        <line x1="3" y1="18" x2="15" y2="18" />
                    </svg>
                </button>
                <h1 className="text-[0.7rem] tracking-[0.3em] uppercase text-zinc-400">
                    Dashboard
                </h1>
            </div>

            <div className="flex items-center gap-3">
                {/* Notification dot */}
                <button className="relative p-1.5 text-zinc-500 hover:text-white
          transition-colors duration-150">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="1.5">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-gold
            rounded-full border border-[#080808]" />
                </button>

                <Link href="/" target="_blank"
                    className="text-[0.62rem] tracking-widest uppercase text-zinc-600
            hover:text-gold transition-colors duration-150 border border-zinc-800
            hover:border-zinc-600 px-2.5 py-1.5 hidden sm:block">
                    View Store ↗
                </Link>
            </div>
        </header>
    );
}

// ─── Dashboard Page ────────────────────────────────────────────────────────────

export default function AdminDashboard() {
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
    const [stats, setStats] = useState<Stats>(MOCK_STATS);
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState<Order | null>(null);
    const [filterStatus, setFilterStatus] = useState<OrderStatus | 'ALL'>('ALL');

    // Fetch real data on mount
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await fetch('/api/orders?limit=10');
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
        fetchData();
    }, []);

    const handleLogout = async () => {
        await fetch('/api/admin/auth/logout', { method: 'POST' });
        router.push('/admin/login');
    };

    const handleStatusChange = (id: string, status: OrderStatus) => {
        setOrders(prev =>
            prev.map(o => o.id === id ? { ...o, status } : o)
        );
    };

    const filteredOrders = filterStatus === 'ALL'
        ? orders
        : orders.filter(o => o.status === filterStatus);

    const pendingPayment = orders.filter(o => o.status === 'PAYMENT_SUBMITTED').length;

    return (
        <div className="min-h-screen bg-[#0A0A0A] flex">

            {/* Sidebar */}
            <Sidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                onLogout={handleLogout}
            />

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0 lg:ml-64">

                {/* Top bar */}
                <TopBar onMenuToggle={() => setSidebarOpen(o => !o)} />

                {/* Content */}
                <main className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">

                    {/* Alert — pending payments */}
                    <AnimatePresence>
                        {pendingPayment > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center justify-between bg-yellow-500/10
                  border border-yellow-500/30 px-4 py-3"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span className="text-yellow-400 text-base">⚠️</span>
                                    <p className="text-xs text-yellow-300">
                                        <strong>{pendingPayment}</strong> order{pendingPayment > 1 ? 's' : ''} pending
                                        payment verification
                                    </p>
                                </div>
                                <Link href="/admin/orders?status=PAYMENT_SUBMITTED"
                                    className="text-[0.65rem] tracking-widest uppercase text-yellow-400
                    hover:text-yellow-300 transition-colors duration-150 underline underline-offset-2">
                                    Review
                                </Link>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Stats grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        <StatCard index={0} icon="📦" label="Total Orders"
                            value={stats.totalOrders} />
                        <StatCard index={1} icon="💰" label="Total Revenue"
                            value={`$${stats.totalRevenue.toLocaleString()}`}
                            accent="#22C55E" />
                        <StatCard index={2} icon="⏳" label="Pending"
                            value={stats.pendingOrders}
                            accent="#F59E0B" />
                        <StatCard index={3} icon="✅" label="Delivered"
                            value={stats.deliveredOrders}
                            accent="#22C55E" />
                        <StatCard index={4} icon="📅" label="Today Orders"
                            value={stats.todayOrders}
                            sub={`$${stats.todayRevenue} revenue`} />
                        <StatCard index={5} icon="📈" label="Today Revenue"
                            value={`$${stats.todayRevenue}`}
                            accent="#C9A84C" />
                    </div>

                    {/* Chart + quick actions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-2">
                            <RevenueChart />
                        </div>
                        <div className="space-y-3">
                            <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500">
                                Quick Actions
                            </p>
                            {[
                                { label: 'Add New Product', href: '/admin/products/new', icon: '+' },
                                { label: 'Manage Orders', href: '/admin/orders', icon: '◉' },
                                { label: 'AI Model Gen.', href: '/admin/ai-models', icon: '◌' },
                                { label: 'View Store', href: '/', icon: '↗' },
                            ].map(a => (
                                <Link key={a.label} href={a.href}
                                    className="flex items-center gap-3 bg-zinc-900 border border-zinc-800
                    hover:border-zinc-600 px-4 py-3 transition-colors duration-150 group">
                                    <span className="text-gold text-sm group-hover:scale-110
                    transition-transform duration-150">{a.icon}</span>
                                    <span className="text-xs text-zinc-400 group-hover:text-white
                    tracking-wide transition-colors duration-150">{a.label}</span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Status filter pills */}
                    <div className="flex flex-wrap gap-2">
                        {(['ALL', ...Object.keys(STATUS_CONFIG)] as (OrderStatus | 'ALL')[]).map(s => (
                            <button
                                key={s}
                                onClick={() => setFilterStatus(s)}
                                className={`text-[0.62rem] tracking-widest uppercase px-3 py-1.5
                  border transition-colors duration-150
                  ${filterStatus === s
                                        ? 'border-gold text-gold bg-gold/10'
                                        : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'
                                    }`}
                            >
                                {s === 'ALL' ? 'All Orders' : STATUS_CONFIG[s as OrderStatus].label}
                            </button>
                        ))}
                    </div>

                    {/* Orders table */}
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <svg className="animate-spin text-gold" width="24" height="24"
                                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                        </div>
                    ) : (
                        <OrdersTable orders={filteredOrders} onSelect={setSelected} />
                    )}
                </main>
            </div>

            {/* Order detail modal */}
            <AnimatePresence>
                {selected && (
                    <OrderModal
                        order={selected}
                        onClose={() => setSelected(null)}
                        onStatusChange={handleStatusChange}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}