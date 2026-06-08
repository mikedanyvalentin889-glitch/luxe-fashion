'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useCartStore } from '@/hooks/useCart';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface CartSidebarProps {
    open: boolean;
    onClose: () => void;
}

// ─── Empty State ───────────────────────────────────────────────────────────────

function EmptyCart({ onClose }: { onClose: () => void }) {
    return (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
            {/* Bag icon */}
            <div className="w-20 h-20 border border-zinc-800 flex items-center justify-center mb-6">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                    stroke="#444" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
            </div>
            <p className="text-sm tracking-[0.2em] uppercase text-white mb-2">
                Your cart is empty
            </p>
            <p className="text-xs text-zinc-500 mb-8 leading-relaxed max-w-[200px]">
                Discover our luxury collections and add your favourites.
            </p>
            <button
                onClick={onClose}
                className="bg-gold hover:bg-yellow-400 text-black font-bold text-[0.72rem]
          tracking-[0.3em] uppercase px-8 py-3.5 transition-colors duration-200"
            >
                Shop Now
            </button>
        </div>
    );
}

// ─── Quantity Control ──────────────────────────────────────────────────────────

function QtyControl({
    qty,
    onInc,
    onDec,
}: {
    qty: number;
    onInc: () => void;
    onDec: () => void;
}) {
    return (
        <div className="flex items-center border border-zinc-800 w-fit">
            <button
                onClick={onDec}
                aria-label="Decrease quantity"
                className="w-7 h-7 flex items-center justify-center text-zinc-400
          hover:text-white hover:bg-zinc-800 transition-colors duration-150 text-base"
            >
                −
            </button>
            <span className="w-8 text-center text-sm text-white select-none">{qty}</span>
            <button
                onClick={onInc}
                aria-label="Increase quantity"
                className="w-7 h-7 flex items-center justify-center text-zinc-400
          hover:text-white hover:bg-zinc-800 transition-colors duration-150 text-base"
            >
                +
            </button>
        </div>
    );
}

// ─── Cart Item Row ─────────────────────────────────────────────────────────────

function CartItemRow({ item }: { item: ReturnType<typeof useCartStore>['items'][number] }) {
    const { updateQty, removeItem } = useCartStore();
    const rowRef = useRef<HTMLDivElement>(null);

    const handleRemove = () => {
        if (!rowRef.current) { removeItem(item.id); return; }
        gsap.to(rowRef.current, {
            opacity: 0, x: 40, height: 0, marginBottom: 0,
            duration: 0.35, ease: 'power2.in',
            onComplete: () => removeItem(item.id),
        });
    };

    return (
        <motion.div
            ref={rowRef}
            layout
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex gap-3 py-4 border-b border-zinc-800/70 last:border-none"
        >
            {/* Product image */}
            <Link
                href={`/product/${item.slug}`}
                className="relative w-[72px] h-[90px] shrink-0 overflow-hidden bg-zinc-900 block"
            >
                {item.image ? (
                    <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover hover:scale-105 transition-transform duration-500"
                        sizes="72px"
                    />
                ) : (
                    <div
                        className="w-full h-full"
                        style={{ background: item.bgColor ?? '#1A1A1A' }}
                    />
                )}
            </Link>

            {/* Info */}
            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div>
                    {/* Name + remove */}
                    <div className="flex items-start justify-between gap-2">
                        <Link
                            href={`/product/${item.slug}`}
                            className="text-sm text-white hover:text-gold transition-colors duration-200
                leading-snug line-clamp-2 font-light"
                        >
                            {item.name}
                        </Link>
                        <button
                            onClick={handleRemove}
                            aria-label={`Remove ${item.name}`}
                            className="text-zinc-600 hover:text-red-400 transition-colors duration-200
                shrink-0 mt-0.5"
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>

                    {/* Meta — size / color */}
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {item.selectedSize && (
                            <span className="text-[0.65rem] tracking-widest uppercase text-zinc-500 border
                border-zinc-800 px-1.5 py-0.5">
                                {item.selectedSize}
                            </span>
                        )}
                        {item.selectedColor && (
                            <span
                                className="w-3.5 h-3.5 rounded-full border border-zinc-700 inline-block"
                                style={{ background: item.selectedColor }}
                                title={item.selectedColor}
                            />
                        )}
                    </div>
                </div>

                {/* Qty + price row */}
                <div className="flex items-center justify-between mt-2">
                    <QtyControl
                        qty={item.qty}
                        onInc={() => updateQty(item.id, item.qty + 1)}
                        onDec={() => updateQty(item.id, Math.max(1, item.qty - 1))}
                    />
                    <div className="text-right">
                        <p className="text-sm font-semibold text-gold">
                            ${(item.price * item.qty).toFixed(2)}
                        </p>
                        {item.qty > 1 && (
                            <p className="text-[0.65rem] text-zinc-600">
                                ${item.price.toFixed(2)} each
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// ─── Order Summary ─────────────────────────────────────────────────────────────

function OrderSummary({ onClose }: { onClose: () => void }) {
    const { items, totalPrice, clearCart } = useCartStore();
    const subtotal = totalPrice();
    const shipping = subtotal >= 150 ? 0 : 15;
    const total = subtotal + shipping;
    const htgTotal = (total * Number(process.env.NEXT_PUBLIC_HTG_RATE ?? 130)).toFixed(0);

    return (
        <div className="border-t border-zinc-800 px-5 pt-4 pb-6 space-y-4 bg-zinc-950">

            {/* Line items */}
            <div className="space-y-2 text-sm">
                <div className="flex justify-between text-zinc-400">
                    <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                    <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-green-400' : ''}>
                        {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                    </span>
                </div>
                {shipping > 0 && (
                    <p className="text-[0.68rem] text-zinc-600">
                        Free shipping on orders over $150
                    </p>
                )}
            </div>

            {/* Total */}
            <div className="flex justify-between items-baseline border-t border-zinc-800 pt-3">
                <span className="text-xs tracking-[0.25em] uppercase text-zinc-400">Total</span>
                <div className="text-right">
                    <p className="text-xl font-semibold text-gold">${total.toFixed(2)}</p>
                    <p className="text-[0.68rem] text-zinc-500">≈ HTG {htgTotal}</p>
                </div>
            </div>

            {/* Checkout CTA */}
            <Link
                href="/checkout"
                onClick={onClose}
                className="block w-full bg-gold hover:bg-yellow-400 text-black font-bold
          text-[0.78rem] tracking-[0.3em] uppercase py-4 text-center
          transition-colors duration-200"
            >
                Checkout
            </Link>

            {/* Secondary actions */}
            <div className="flex gap-3">
                <button
                    onClick={onClose}
                    className="flex-1 border border-zinc-700 hover:border-gold text-zinc-400
            hover:text-gold text-[0.7rem] tracking-[0.2em] uppercase py-3
            transition-colors duration-200"
                >
                    Continue Shopping
                </button>
                <button
                    onClick={clearCart}
                    className="border border-zinc-800 hover:border-red-500/50 text-zinc-600
            hover:text-red-400 text-[0.7rem] tracking-[0.2em] uppercase px-4 py-3
            transition-colors duration-200"
                    aria-label="Clear cart"
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="1.5">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6M14 11v6" />
                        <path d="M9 6V4h6v2" />
                    </svg>
                </button>
            </div>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-5 pt-1">
                {[
                    { icon: '🔒', label: 'Secure Checkout' },
                    { icon: '💳', label: 'MonCash' },
                    { icon: '💬', label: 'WhatsApp Support' },
                ].map(b => (
                    <div key={b.label} className="flex flex-col items-center gap-1">
                        <span className="text-base">{b.icon}</span>
                        <span className="text-[0.58rem] text-zinc-600 tracking-wider uppercase">
                            {b.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── CartSidebar ───────────────────────────────────────────────────────────────

export default function CartSidebar({ open, onClose }: CartSidebarProps) {
    const { items } = useCartStore();
    const sidebarRef = useRef<HTMLDivElement>(null);

    // Lock body scroll when open
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    // Close on Escape
    useEffect(() => {
        const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        key="backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm"
                        onClick={onClose}
                        aria-hidden="true"
                    />

                    {/* Drawer */}
                    <motion.aside
                        key="drawer"
                        ref={sidebarRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Shopping cart"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'tween', duration: 0.38, ease: [0.4, 0, 0.2, 1] }}
                        className="fixed top-0 right-0 bottom-0 z-[210]
              w-full sm:w-[420px] bg-[#0D0D0D]
              border-l border-zinc-800/80 flex flex-col shadow-2xl"
                    >
                        {/* ── Header ── */}
                        <div className="flex items-center justify-between px-5 py-4
              border-b border-zinc-800/80 shrink-0">
                            <div className="flex items-center gap-3">
                                <h2 className="text-sm tracking-[0.3em] uppercase font-light text-white">
                                    Your Cart
                                </h2>
                                {items.length > 0 && (
                                    <span className="bg-gold text-black text-[0.65rem] font-bold
                    w-5 h-5 rounded-full flex items-center justify-center leading-none">
                                        {items.reduce((s, i) => s + i.qty, 0)}
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={onClose}
                                aria-label="Close cart"
                                className="text-zinc-500 hover:text-white transition-colors duration-200 p-1"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="1.5">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>

                        {/* ── Free shipping progress ── */}
                        {items.length > 0 && (() => {
                            const sub = useCartStore.getState().totalPrice();
                            const remain = Math.max(0, 150 - sub);
                            const pct = Math.min(100, (sub / 150) * 100);
                            return (
                                <div className="px-5 py-3 bg-zinc-900/60 border-b border-zinc-800/60 shrink-0">
                                    {remain > 0 ? (
                                        <p className="text-[0.68rem] text-zinc-400 mb-1.5">
                                            Spend{' '}
                                            <span className="text-gold font-semibold">${remain.toFixed(2)}</span>
                                            {' '}more for free shipping
                                        </p>
                                    ) : (
                                        <p className="text-[0.68rem] text-green-400 mb-1.5">
                                            🎉 You have free shipping!
                                        </p>
                                    )}
                                    <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gold rounded-full"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${pct}%` }}
                                            transition={{ duration: 0.5, ease: 'easeOut' }}
                                        />
                                    </div>
                                </div>
                            );
                        })()}

                        {/* ── Items list ── */}
                        <div className="flex-1 overflow-y-auto px-5 py-2
              scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-800">
                            {items.length === 0 ? (
                                <EmptyCart onClose={onClose} />
                            ) : (
                                <AnimatePresence>
                                    {items.map(item => (
                                        <CartItemRow key={item.id} item={item} />
                                    ))}
                                </AnimatePresence>
                            )}
                        </div>

                        {/* ── Footer / Summary ── */}
                        {items.length > 0 && <OrderSummary onClose={onClose} />}
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}