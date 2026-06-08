'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useDropzone } from 'react-dropzone';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCartStore } from '@/hooks/useCart';

// ─── Types ─────────────────────────────────────────────────────────────────────

type Step = 0 | 1 | 2 | 3; // Info → Review → MonCash → Confirmed

interface ShippingForm {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    department: string;
    notes: string;
}

interface OrderResult {
    orderNumber: string;
    total: number;
    items: { name: string; qty: number; price: number }[];
    customer: ShippingForm;
}

// ─── Constants ──────────────────────────────────────────────────────────────────

const DEPARTMENTS = [
    'Ouest', 'Sud-Est', 'Nord', 'Nord-Est', 'Artibonite',
    'Centre', 'Sud', 'Grand\'Anse', 'Nord-Ouest', 'Nippes',
];
const HTG_RATE = Number(process.env.NEXT_PUBLIC_HTG_RATE ?? 130);
const MONCASH_NUMBER = process.env.NEXT_PUBLIC_MONCASH_NUMBER ?? '+509 3778-0000';
const WA_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '50937780000';
const FREE_SHIP_THRESHOLD = 150;
const SHIPPING_FEE = 15;

// ─── Helpers ───────────────────────────────────────────────────────────────────

function generateOrderNumber() {
    const ts = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `LUXE-${ts}-${rand}`;
}

function buildWhatsAppMsg(order: OrderResult) {
    const lines = order.items
        .map(i => `  • ${i.name} ×${i.qty} — $${(i.price * i.qty).toFixed(2)}`)
        .join('\n');
    return encodeURIComponent(
        `🛍️ *New Order — LUXE Fashion*\n\n` +
        `📦 Order: *${order.orderNumber}*\n` +
        `👤 Name: ${order.customer.firstName} ${order.customer.lastName}\n` +
        `📞 Phone: ${order.customer.phone}\n` +
        `📍 Address: ${order.customer.address}, ${order.customer.city}, ${order.customer.department}\n\n` +
        `🧾 *Items:*\n${lines}\n\n` +
        `💰 *Total: $${order.total.toFixed(2)}* (HTG ${(order.total * HTG_RATE).toFixed(0)})\n\n` +
        `✅ Payment proof uploaded. Please verify and confirm.`
    );
}

// ─── Step Indicator ────────────────────────────────────────────────────────────

const STEP_LABELS = ['Information', 'Review Order', 'Payment', 'Confirmed'];

function StepBar({ current }: { current: Step }) {
    return (
        <div className="flex items-center justify-center gap-0 mb-10">
            {STEP_LABELS.map((label, i) => (
                <div key={label} className="flex items-center">
                    {/* Circle */}
                    <div className="flex flex-col items-center">
                        <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center
              text-[0.65rem] font-bold transition-all duration-400
              ${i < current
                                ? 'bg-gold border-gold text-black'
                                : i === current
                                    ? 'border-gold text-gold bg-gold/10'
                                    : 'border-zinc-700 text-zinc-600'}`}>
                            {i < current ? (
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="3">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            ) : i + 1}
                        </div>
                        <span className={`hidden sm:block text-[0.58rem] tracking-wider uppercase mt-1
              ${i === current ? 'text-gold' : 'text-zinc-600'}`}>
                            {label}
                        </span>
                    </div>
                    {/* Connector */}
                    {i < STEP_LABELS.length - 1 && (
                        <div className={`h-px w-12 sm:w-20 mx-1 transition-colors duration-500
              ${i < current ? 'bg-gold' : 'bg-zinc-800'}`} />
                    )}
                </div>
            ))}
        </div>
    );
}

// ─── Order Summary Sidebar ─────────────────────────────────────────────────────

function OrderSummary({
    items,
    subtotal,
    shipping,
    total,
    compact = false,
}: {
    items: ReturnType<typeof useCartStore>['items'];
    subtotal: number;
    shipping: number;
    total: number;
    compact?: boolean;
}) {
    const [open, setOpen] = useState(!compact);

    return (
        <div className="bg-zinc-900 border border-zinc-800">
            {/* Toggle on mobile */}
            {compact && (
                <button
                    onClick={() => setOpen(o => !o)}
                    className="w-full flex items-center justify-between p-4 md:hidden"
                >
                    <span className="text-[0.7rem] tracking-[0.3em] uppercase text-zinc-300">
                        Order Summary
                    </span>
                    <div className="flex items-center gap-3">
                        <span className="text-gold font-semibold">${total.toFixed(2)}</span>
                        <motion.svg animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}
                            width="12" height="12" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2">
                            <polyline points="6 9 12 15 18 9" />
                        </motion.svg>
                    </div>
                </button>
            )}

            <AnimatePresence initial={false}>
                {(open || !compact) && (
                    <motion.div
                        initial={compact ? { height: 0 } : false}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className={`p-4 md:p-5 ${compact ? '' : ''}`}>
                            {!compact && (
                                <h3 className="text-[0.7rem] tracking-[0.3em] uppercase text-zinc-400 mb-4">
                                    Order Summary
                                </h3>
                            )}

                            {/* Items */}
                            <div className="space-y-3 mb-4">
                                {items.map(item => (
                                    <div key={item.id} className="flex gap-3">
                                        <div className="relative w-14 h-18 shrink-0 overflow-hidden"
                                            style={{ background: item.bgColor ?? '#1A1A1A', aspectRatio: '3/4' }}>
                                            {item.image && (
                                                <Image src={item.image} alt={item.name} fill
                                                    className="object-cover" sizes="56px" />
                                            )}
                                            <span className="absolute -top-1 -right-1 bg-gold text-black text-[0.58rem]
                        font-bold w-4 h-4 rounded-full flex items-center justify-center">
                                                {item.qty}
                                            </span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-white leading-snug line-clamp-2">{item.name}</p>
                                            <p className="text-[0.65rem] text-zinc-500 mt-0.5">
                                                {item.selectedSize && `Size ${item.selectedSize}`}
                                                {item.selectedSize && item.selectedColor ? ' · ' : ''}
                                                {item.selectedColor && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <span className="w-2.5 h-2.5 rounded-full inline-block border border-zinc-700"
                                                            style={{ background: item.selectedColor }} />
                                                    </span>
                                                )}
                                            </p>
                                            <p className="text-xs text-gold mt-1">
                                                ${(item.price * item.qty).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="h-px bg-zinc-800 mb-4" />

                            {/* Totals */}
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between text-zinc-400">
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-zinc-400">
                                    <span>Shipping</span>
                                    <span className={shipping === 0 ? 'text-green-400' : ''}>
                                        {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                                    </span>
                                </div>
                            </div>

                            <div className="h-px bg-zinc-800 my-4" />

                            <div className="flex justify-between items-baseline">
                                <span className="text-[0.7rem] tracking-[0.2em] uppercase text-zinc-300">Total</span>
                                <div className="text-right">
                                    <p className="text-xl font-semibold text-gold">${total.toFixed(2)}</p>
                                    <p className="text-[0.65rem] text-zinc-500">
                                        ≈ HTG {(total * HTG_RATE).toFixed(0)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── Step 0 — Shipping Information ─────────────────────────────────────────────

function ShippingStep({
    form,
    onChange,
    onNext,
}: {
    form: ShippingForm;
    onChange: (f: Partial<ShippingForm>) => void;
    onNext: () => void;
}) {
    const [errors, setErrors] = useState<Partial<ShippingForm>>({});

    const validate = () => {
        const e: Partial<ShippingForm> = {};
        if (!form.firstName.trim()) e.firstName = 'Required';
        if (!form.lastName.trim()) e.lastName = 'Required';
        if (!form.phone.trim()) e.phone = 'Required';
        if (!form.address.trim()) e.address = 'Required';
        if (!form.city.trim()) e.city = 'Required';
        if (!form.department) e.department = 'Required';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleNext = () => { if (validate()) onNext(); };

    const Field = ({
        label, id, field, type = 'text', placeholder, half = false,
    }: {
        label: string; id: string; field: keyof ShippingForm;
        type?: string; placeholder?: string; half?: boolean;
    }) => (
        <div className={half ? '' : 'col-span-2'}>
            <label htmlFor={id}
                className="block text-[0.68rem] tracking-[0.2em] uppercase text-zinc-400 mb-1.5">
                {label}
            </label>
            <input
                id={id} type={type}
                value={form[field]}
                onChange={e => { onChange({ [field]: e.target.value }); setErrors(ev => ({ ...ev, [field]: '' })); }}
                placeholder={placeholder}
                className={`w-full bg-zinc-900 border text-white text-sm px-4 py-3 outline-none
          transition-colors duration-200 placeholder:text-zinc-600
          ${errors[field] ? 'border-red-500' : 'border-zinc-800 focus:border-gold'}`}
            />
            {errors[field] && (
                <p className="text-[0.65rem] text-red-400 mt-1">{errors[field]}</p>
            )}
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
        >
            <h2 className="text-sm tracking-[0.35em] uppercase text-white mb-6 font-light">
                Shipping Information
            </h2>

            <div className="grid grid-cols-2 gap-4">
                <Field label="First Name *" id="fname" field="firstName" placeholder="Marie" half />
                <Field label="Last Name *" id="lname" field="lastName" placeholder="Joseph" half />
                <Field label="Phone Number *" id="phone" field="phone" type="tel"
                    placeholder="+509 3XXX XXXX" />
                <Field label="Email Address" id="email" field="email" type="email"
                    placeholder="marie@email.com" />
                <Field label="Delivery Address *" id="address" field="address"
                    placeholder="Rue Capois #12, Bel Air..." />

                <div className="col-span-1">
                    <label htmlFor="city"
                        className="block text-[0.68rem] tracking-[0.2em] uppercase text-zinc-400 mb-1.5">
                        City *
                    </label>
                    <input id="city" type="text" value={form.city}
                        onChange={e => { onChange({ city: e.target.value }); setErrors(ev => ({ ...ev, city: '' })); }}
                        placeholder="Port-au-Prince"
                        className={`w-full bg-zinc-900 border text-white text-sm px-4 py-3 outline-none
              transition-colors duration-200 placeholder:text-zinc-600
              ${errors.city ? 'border-red-500' : 'border-zinc-800 focus:border-gold'}`}
                    />
                    {errors.city && <p className="text-[0.65rem] text-red-400 mt-1">{errors.city}</p>}
                </div>

                <div className="col-span-1">
                    <label htmlFor="dept"
                        className="block text-[0.68rem] tracking-[0.2em] uppercase text-zinc-400 mb-1.5">
                        Department *
                    </label>
                    <select id="dept" value={form.department}
                        onChange={e => { onChange({ department: e.target.value }); setErrors(ev => ({ ...ev, department: '' })); }}
                        className={`w-full bg-zinc-900 border text-white text-sm px-4 py-3 outline-none
              transition-colors duration-200 cursor-pointer
              ${errors.department ? 'border-red-500' : 'border-zinc-800 focus:border-gold'}`}
                    >
                        <option value="">Select department</option>
                        {DEPARTMENTS.map(d => (
                            <option key={d} value={d} className="bg-zinc-900">{d}</option>
                        ))}
                    </select>
                    {errors.department && <p className="text-[0.65rem] text-red-400 mt-1">{errors.department}</p>}
                </div>

                <div className="col-span-2">
                    <label htmlFor="notes"
                        className="block text-[0.68rem] tracking-[0.2em] uppercase text-zinc-400 mb-1.5">
                        Order Notes (optional)
                    </label>
                    <textarea id="notes" rows={2} value={form.notes}
                        onChange={e => onChange({ notes: e.target.value })}
                        placeholder="Delivery instructions, landmark, etc."
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-gold text-white
              text-sm px-4 py-3 outline-none transition-colors duration-200
              placeholder:text-zinc-600 resize-none"
                    />
                </div>
            </div>

            <button
                onClick={handleNext}
                className="mt-6 w-full bg-gold hover:bg-yellow-400 text-black font-bold
          text-[0.78rem] tracking-[0.3em] uppercase py-4 transition-colors duration-200"
            >
                Continue to Review →
            </button>
        </motion.div>
    );
}

// ─── Step 1 — Review Order ─────────────────────────────────────────────────────

function ReviewStep({
    form, items, subtotal, shipping, total, onBack, onNext,
}: {
    form: ShippingForm;
    items: ReturnType<typeof useCartStore>['items'];
    subtotal: number; shipping: number; total: number;
    onBack: () => void; onNext: () => void;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
        >
            <h2 className="text-sm tracking-[0.35em] uppercase text-white font-light">
                Review Your Order
            </h2>

            {/* Shipping summary */}
            <div className="bg-zinc-900 border border-zinc-800 p-5">
                <div className="flex items-center justify-between mb-3">
                    <p className="text-[0.68rem] tracking-[0.25em] uppercase text-zinc-400">
                        Delivering to
                    </p>
                    <button onClick={onBack}
                        className="text-[0.65rem] tracking-widest uppercase text-gold/70
              hover:text-gold transition-colors duration-200 underline underline-offset-2">
                        Edit
                    </button>
                </div>
                <p className="text-sm text-white">
                    {form.firstName} {form.lastName}
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                    {form.address}, {form.city}, {form.department}
                </p>
                <p className="text-xs text-zinc-400">{form.phone}</p>
                {form.notes && (
                    <p className="text-xs text-zinc-500 mt-2 italic">Note: {form.notes}</p>
                )}
            </div>

            {/* Items */}
            <div className="space-y-3">
                <p className="text-[0.68rem] tracking-[0.25em] uppercase text-zinc-400">
                    Items ({items.reduce((s, i) => s + i.qty, 0)})
                </p>
                {items.map(item => (
                    <div key={item.id} className="flex justify-between items-center py-2
            border-b border-zinc-800/60 last:border-none text-sm">
                        <div className="flex items-center gap-2">
                            <span className="text-zinc-300 line-clamp-1 max-w-[200px]">{item.name}</span>
                            {item.selectedSize && (
                                <span className="text-[0.6rem] border border-zinc-700 px-1.5 py-0.5
                  text-zinc-500 uppercase tracking-wider">{item.selectedSize}</span>
                            )}
                            <span className="text-zinc-600 text-xs">×{item.qty}</span>
                        </div>
                        <span className="text-gold shrink-0">${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                ))}
            </div>

            {/* Totals */}
            <div className="bg-zinc-900 border border-zinc-800 p-5 space-y-2">
                <div className="flex justify-between text-sm text-zinc-400">
                    <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-zinc-400">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-green-400' : ''}>
                        {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                    </span>
                </div>
                <div className="h-px bg-zinc-800 my-2" />
                <div className="flex justify-between items-baseline">
                    <span className="text-[0.7rem] tracking-[0.2em] uppercase text-zinc-300">Total</span>
                    <div className="text-right">
                        <p className="text-2xl font-semibold text-gold">${total.toFixed(2)}</p>
                        <p className="text-[0.65rem] text-zinc-500">
                            ≈ HTG {(total * HTG_RATE).toFixed(0)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex gap-3">
                <button onClick={onBack}
                    className="flex-1 border border-zinc-700 hover:border-zinc-500 text-zinc-400
            text-[0.72rem] tracking-[0.2em] uppercase py-3.5 transition-colors duration-200">
                    ← Back
                </button>
                <button onClick={onNext}
                    className="flex-1 bg-gold hover:bg-yellow-400 text-black font-bold
            text-[0.72rem] tracking-[0.3em] uppercase py-3.5 transition-colors duration-200">
                    Pay with MonCash →
                </button>
            </div>
        </motion.div>
    );
}

// ─── Step 2 — MonCash Payment ──────────────────────────────────────────────────

function MonCashStep({
    total,
    onBack,
    onConfirm,
}: {
    total: number;
    onBack: () => void;
    onConfirm: (proofFile: File) => void;
}) {
    const [proofFile, setProofFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [copied, setCopied] = useState(false);
    const htgAmount = (total * HTG_RATE).toFixed(0);

    const onDrop = useCallback((files: File[]) => {
        const f = files[0];
        if (!f) return;
        setProofFile(f);
        setPreview(URL.createObjectURL(f));
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop, accept: { 'image/*': [] }, maxFiles: 1,
    });

    const copyNumber = async () => {
        await navigator.clipboard.writeText(MONCASH_NUMBER);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleConfirm = async () => {
        if (!proofFile) return;
        setSubmitting(true);
        await new Promise(r => setTimeout(r, 1200)); // simulate upload
        onConfirm(proofFile);
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="space-y-5"
        >
            <h2 className="text-sm tracking-[0.35em] uppercase text-white font-light">
                Pay with MonCash
            </h2>

            {/* MonCash box */}
            <div className="border border-gold/30 bg-zinc-900 p-6 text-center">
                <p className="text-2xl font-black text-orange-400 tracking-widest mb-1">
                    MonCash
                </p>
                <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500 mb-3">
                    Step 1 — Send money to this number
                </p>

                {/* Number */}
                <div className="flex items-center justify-center gap-3 mb-5">
                    <p className="text-2xl md:text-3xl font-bold text-gold tracking-widest">
                        {MONCASH_NUMBER}
                    </p>
                    <button onClick={copyNumber} aria-label="Copy number"
                        className="text-zinc-500 hover:text-gold transition-colors duration-200">
                        {copied ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                stroke="#4ade80" strokeWidth="2.5">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* Amount */}
                <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500 mb-1">
                    Step 2 — Send exactly this amount
                </p>
                <div className="bg-zinc-800/60 border border-gold/20 py-4 px-6 inline-block mb-4">
                    <p className="text-4xl md:text-5xl font-black text-white">
                        HTG {htgAmount}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">≈ ${total.toFixed(2)} USD</p>
                </div>

                {/* Steps */}
                <ol className="text-left text-xs text-zinc-400 space-y-1.5 max-w-xs mx-auto leading-relaxed">
                    {[
                        'Open your MonCash app',
                        'Tap "Transfer" → "Send Money"',
                        'Enter the number above',
                        'Enter the EXACT amount shown',
                        'Complete the transaction',
                        'Screenshot the confirmation screen',
                    ].map((step, i) => (
                        <li key={i} className="flex items-start gap-2">
                            <span className="text-gold font-bold shrink-0">{i + 1}.</span>
                            {step}
                        </li>
                    ))}
                </ol>
            </div>

            {/* Upload */}
            <div>
                <p className="text-[0.68rem] tracking-[0.25em] uppercase text-zinc-400 mb-3">
                    Step 3 — Upload your payment screenshot
                </p>

                <div {...getRootProps()}
                    className={`border-2 border-dashed p-8 text-center cursor-pointer
            transition-all duration-200 rounded-sm
            ${isDragActive
                            ? 'border-gold bg-gold/5'
                            : proofFile
                                ? 'border-green-500/50 bg-green-500/5'
                                : 'border-zinc-700 hover:border-zinc-500'}`}
                >
                    <input {...getInputProps()} />
                    {preview ? (
                        <div>
                            <img src={preview} alt="Payment proof"
                                className="max-h-44 mx-auto rounded border border-zinc-700 mb-3 object-contain" />
                            <p className="text-xs text-green-400 flex items-center justify-center gap-1.5">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="2.5">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                {proofFile?.name} — Ready to submit
                            </p>
                            <button
                                onClick={e => { e.stopPropagation(); setProofFile(null); setPreview(null); }}
                                className="text-[0.65rem] text-zinc-500 hover:text-red-400 mt-2
                  transition-colors duration-200 underline underline-offset-2"
                            >
                                Remove & re-upload
                            </button>
                        </div>
                    ) : (
                        <div>
                            <div className="text-4xl mb-3">📸</div>
                            <p className="text-sm text-zinc-300 mb-1">
                                {isDragActive ? 'Drop your screenshot here' : 'Upload payment screenshot'}
                            </p>
                            <p className="text-xs text-zinc-600">
                                Drag & drop or click to browse — JPG, PNG accepted
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
                <button onClick={onBack} disabled={submitting}
                    className="flex-1 border border-zinc-700 hover:border-zinc-500 text-zinc-400
            text-[0.72rem] tracking-[0.2em] uppercase py-3.5 transition-colors duration-200
            disabled:opacity-40">
                    ← Back
                </button>
                <button
                    onClick={handleConfirm}
                    disabled={!proofFile || submitting}
                    className="flex-2 bg-gold hover:bg-yellow-400 disabled:opacity-40
            disabled:cursor-not-allowed text-black font-bold text-[0.72rem]
            tracking-[0.2em] uppercase py-3.5 px-6 transition-colors duration-200
            flex items-center justify-center gap-2 flex-1"
                >
                    {submitting ? (
                        <>
                            <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                            Confirming...
                        </>
                    ) : 'I Have Paid →'}
                </button>
            </div>
        </motion.div>
    );
}

// ─── Step 3 — Order Confirmed ──────────────────────────────────────────────────

function ConfirmedStep({ order }: { order: OrderResult }) {
    const confettiRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!confettiRef.current) return;
        gsap.from(confettiRef.current, {
            scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(2)',
        });
        gsap.from(confettiRef.current.querySelectorAll('.confirm-anim'), {
            opacity: 0, y: 20, stagger: 0.1, duration: 0.5, delay: 0.4, ease: 'power3.out',
        });
    }, []);

    const waMsg = buildWhatsAppMsg(order);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
        >
            <div ref={confettiRef}>
                {/* Success icon */}
                <div className="w-20 h-20 rounded-full border-2 border-green-500 bg-green-500/10
          flex items-center justify-center mx-auto mb-5">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                        stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </div>

                <h2 className="confirm-anim text-xl tracking-[0.2em] uppercase text-white
          font-light mb-1 opacity-0">
                    Order Placed!
                </h2>
                <p className="confirm-anim text-xs text-zinc-500 tracking-widest uppercase mb-4 opacity-0">
                    Pending payment verification
                </p>

                {/* Order number */}
                <div className="confirm-anim bg-zinc-900 border border-zinc-800 py-4 px-6
          inline-block mb-6 opacity-0">
                    <p className="text-[0.65rem] tracking-[0.3em] uppercase text-zinc-500 mb-1">
                        Your Order Number
                    </p>
                    <p className="text-2xl font-bold text-gold tracking-widest font-mono">
                        {order.orderNumber}
                    </p>
                </div>

                <p className="confirm-anim text-sm text-zinc-400 max-w-sm mx-auto leading-relaxed mb-8 opacity-0">
                    Your order has been received and your payment proof is under review.
                    Please send your WhatsApp message to complete the process and receive
                    delivery updates.
                </p>

                {/* WhatsApp CTA */}
                <div className="confirm-anim opacity-0">
                    <a
                        href={`https://wa.me/${WA_NUMBER}?text=${waMsg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 bg-[#25D366] hover:bg-[#20BA5A]
              text-white font-bold text-sm tracking-[0.2em] uppercase px-8 py-4
              transition-colors duration-200"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.533 5.862L.057 23.428a.5.5 0 0 0 .608.61l5.7-1.461A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.653-.518-5.168-1.42l-.37-.22-3.383.867.895-3.296-.242-.384A9.951 9.951 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                        </svg>
                        Send WhatsApp Message
                    </a>
                    <p className="text-[0.65rem] text-zinc-600 mt-3 tracking-wide">
                        This will open WhatsApp with your order details pre-filled
                    </p>
                </div>

                {/* Continue shopping */}
                <div className="confirm-anim mt-6 opacity-0">
                    <Link href="/shop"
                        className="text-xs text-zinc-500 hover:text-gold tracking-widest uppercase
              underline underline-offset-4 transition-colors duration-200">
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </motion.div>
    );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function CheckoutPage() {
    const router = useRouter();
    const { items, clearCart } = useCartStore();
    const [step, setStep] = useState<Step>(0);
    const [order, setOrder] = useState<OrderResult | null>(null);

    const [form, setForm] = useState<ShippingForm>({
        firstName: '', lastName: '', phone: '', email: '',
        address: '', city: '', department: '', notes: '',
    });

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = subtotal >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;

    // Redirect if cart is empty and not on confirmation step
    useEffect(() => {
        if (items.length === 0 && step !== 3) router.push('/shop');
    }, [items, step, router]);

    const handlePaymentConfirmed = async (proofFile: File) => {
        const orderNumber = generateOrderNumber();

        // In production: POST to /api/orders with form data + proofFile (as FormData)
        // const formData = new FormData();
        // formData.append('proof', proofFile);
        // formData.append('data', JSON.stringify({ ...form, items, total, orderNumber }));
        // await fetch('/api/orders', { method: 'POST', body: formData });

        const result: OrderResult = {
            orderNumber,
            total,
            items: items.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
            customer: form,
        };

        setOrder(result);
        setStep(3);
        clearCart();
    };

    if (items.length === 0 && step !== 3) return null;

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#0A0A0A] pt-[60px]">
                <div className="max-w-5xl mx-auto px-4 md:px-6 py-10">

                    {/* Header */}
                    <div className="text-center mb-8">
                        <Link href="/"
                            className="text-xl font-bold tracking-[0.45em] text-gold uppercase
                hover:opacity-80 transition-opacity duration-200">
                            LUXE
                        </Link>
                        {step < 3 && (
                            <p className="text-[0.65rem] tracking-[0.3em] text-zinc-600 uppercase mt-1">
                                Secure Checkout
                            </p>
                        )}
                    </div>

                    {/* Step bar */}
                    <StepBar current={step} />

                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">

                        {/* ── Left: Step content ── */}
                        <div className="bg-zinc-950 border border-zinc-800/60 p-6 md:p-8">
                            <AnimatePresence mode="wait">
                                {step === 0 && (
                                    <ShippingStep
                                        key="step0"
                                        form={form}
                                        onChange={f => setForm(prev => ({ ...prev, ...f }))}
                                        onNext={() => setStep(1)}
                                    />
                                )}
                                {step === 1 && (
                                    <ReviewStep
                                        key="step1"
                                        form={form}
                                        items={items}
                                        subtotal={subtotal}
                                        shipping={shipping}
                                        total={total}
                                        onBack={() => setStep(0)}
                                        onNext={() => setStep(2)}
                                    />
                                )}
                                {step === 2 && (
                                    <MonCashStep
                                        key="step2"
                                        total={total}
                                        onBack={() => setStep(1)}
                                        onConfirm={handlePaymentConfirmed}
                                    />
                                )}
                                {step === 3 && order && (
                                    <ConfirmedStep key="step3" order={order} />
                                )}
                            </AnimatePresence>
                        </div>

                        {/* ── Right: Order summary ── */}
                        {step < 3 && (
                            <div className="lg:sticky lg:top-20">
                                <OrderSummary
                                    items={items}
                                    subtotal={subtotal}
                                    shipping={shipping}
                                    total={total}
                                    compact
                                />
                                {/* Security note */}
                                <div className="mt-4 flex items-center justify-center gap-2
                  text-[0.65rem] text-zinc-600 tracking-wider uppercase">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="1.5">
                                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                    </svg>
                                    Secure & encrypted checkout
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Back to shop link */}
                    {step < 3 && (
                        <div className="text-center mt-8">
                            <Link href="/shop"
                                className="text-xs text-zinc-600 hover:text-gold tracking-widest
                  uppercase underline underline-offset-4 transition-colors duration-200">
                                ← Return to Shop
                            </Link>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
}