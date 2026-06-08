'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface FooterColumn {
    title: string;
    links: { label: string; href: string }[];
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const FOOTER_COLUMNS: FooterColumn[] = [
    {
        title: 'Shop',
        links: [
            { label: 'Women', href: '/shop/women' },
            { label: 'Men', href: '/shop/men' },
            { label: 'Teen Girls', href: '/shop/teen-girls' },
            { label: 'Teen Boys', href: '/shop/teen-boys' },
            { label: 'Girls', href: '/shop/girls' },
            { label: 'Boys', href: '/shop/boys' },
            { label: 'Sportswear', href: '/shop/sportswear' },
            { label: 'New Arrivals', href: '/shop/new-arrivals' },
        ],
    },
    {
        title: 'Help',
        links: [
            { label: 'Size Guide', href: '/size-guide' },
            { label: 'Shipping Info', href: '/shipping' },
            { label: 'Returns & Exchanges', href: '/returns' },
            { label: 'Track My Order', href: '/track-order' },
            { label: 'FAQ', href: '/faq' },
            { label: 'Contact Us', href: '/contact' },
        ],
    },
    {
        title: 'Company',
        links: [
            { label: 'About LUXE', href: '/about' },
            { label: 'Careers', href: '/careers' },
            { label: 'Press', href: '/press' },
            { label: 'Sustainability', href: '/sustainability' },
            { label: 'Privacy Policy', href: '/privacy' },
            { label: 'Terms of Use', href: '/terms' },
        ],
    },
];

const SOCIAL_LINKS = [
    {
        label: 'Instagram',
        href: 'https://instagram.com/luxefashionht',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
            </svg>
        ),
    },
    {
        label: 'Facebook',
        href: 'https://facebook.com/luxefashionht',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
        ),
    },
    {
        label: 'TikTok',
        href: 'https://tiktok.com/@luxefashionht',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5
          2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01
          a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34
          6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z"/>
            </svg>
        ),
    },
    {
        label: 'WhatsApp',
        href: `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`,
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15
          -.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475
          -.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52
          .149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207
          -.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372
          -.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2
          5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118
          .571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.533 5.862L.057 23.428
          a.5.5 0 0 0 .608.61l5.7-1.461A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12
          S18.627 0 12 0zm0 22c-1.885 0-3.653-.518-5.168-1.42l-.37-.22-3.383.867.895-3.296
          -.242-.384A9.951 9.951 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
            </svg>
        ),
    },
];

const PAYMENT_METHODS = ['MonCash', 'Cash on Delivery', 'Bank Transfer'];

// ─── Newsletter inline (mini version) ─────────────────────────────────────────

function FooterNewsletter() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.includes('@')) return;
        setStatus('loading');
        // Replace with real API call
        await new Promise(r => setTimeout(r, 800));
        setStatus('success');
        setEmail('');
        setTimeout(() => setStatus('idle'), 4000);
    };

    return (
        <div>
            <h3 className="text-[0.7rem] tracking-[0.35em] uppercase text-gold mb-3">
                Join the Club
            </h3>
            <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
                Early access, exclusive drops & member-only offers.
            </p>

            {status === 'success' ? (
                <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-green-400 tracking-widest uppercase"
                >
                    ✓ Welcome to LUXE Club!
                </motion.p>
            ) : (
                <form onSubmit={handleSubmit} className="flex">
                    <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                        className="flex-1 min-w-0 bg-zinc-900 border border-zinc-700 focus:border-gold
              text-white text-xs px-4 py-3 outline-none transition-colors duration-200
              placeholder:text-zinc-600"
                    />
                    <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="bg-gold hover:bg-yellow-400 disabled:opacity-60 text-black
              font-bold text-[0.65rem] tracking-[0.25em] uppercase px-4 py-3
              transition-colors duration-200 shrink-0"
                    >
                        {status === 'loading' ? '...' : 'Join'}
                    </button>
                </form>
            )}
        </div>
    );
}

// ─── Mobile accordion column ───────────────────────────────────────────────────

function FooterAccordion({ col }: { col: FooterColumn }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="border-b border-zinc-800 md:border-none">
            {/* Mobile toggle */}
            <button
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center justify-between py-4 md:hidden"
                aria-expanded={open}
            >
                <span className="text-[0.7rem] tracking-[0.35em] uppercase text-gold">
                    {col.title}
                </span>
                <motion.svg
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={{ duration: 0.22 }}
                    width="12" height="12" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2"
                >
                    <polyline points="6 9 12 15 18 9" />
                </motion.svg>
            </button>

            {/* Desktop title — always visible */}
            <h3 className="hidden md:block text-[0.7rem] tracking-[0.35em] uppercase text-gold mb-5">
                {col.title}
            </h3>

            {/* Links */}
            <AnimatedList open={open} links={col.links} />
        </div>
    );
}

function AnimatedList({
    open,
    links,
}: {
    open: boolean;
    links: { label: string; href: string }[];
}) {
    return (
        <>
            {/* Mobile: collapsible */}
            <motion.ul
                initial={false}
                animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden md:hidden"
            >
                {links.map(l => (
                    <li key={l.label} className="mb-3 last:mb-4">
                        <Link
                            href={l.href}
                            className="text-xs text-zinc-500 hover:text-gold transition-colors duration-200"
                        >
                            {l.label}
                        </Link>
                    </li>
                ))}
            </motion.ul>

            {/* Desktop: always visible */}
            <ul className="hidden md:block space-y-3">
                {links.map(l => (
                    <li key={l.label}>
                        <Link
                            href={l.href}
                            className="text-xs text-zinc-500 hover:text-gold transition-colors duration-200"
                        >
                            {l.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}

// ─── Main Footer ───────────────────────────────────────────────────────────────

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="bg-[#050505] border-t border-zinc-800/60">

            {/* Top strip — contact bar */}
            <div className="border-b border-zinc-800/60 py-4 px-4">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center
          justify-between gap-3 text-[0.7rem] tracking-widest uppercase">
                    <div className="flex items-center gap-2 text-zinc-500">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="1.5">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                        </svg>
                        Port-au-Prince, Haïti
                    </div>
                    <div className="flex items-center gap-6 text-zinc-500">
                        <a
                            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
                            target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 hover:text-[#25D366] transition-colors duration-200"
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.533 5.862L.057 23.428a.5.5 0 0 0 .608.61l5.7-1.461A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.653-.518-5.168-1.42l-.37-.22-3.383.867.895-3.296-.242-.384A9.951 9.951 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                            </svg>
                            WhatsApp Orders
                        </a>
                        <span className="text-gold">MonCash Accepted</span>
                    </div>
                </div>
            </div>

            {/* Main grid */}
            <div className="max-w-7xl mx-auto px-4 py-14">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">

                    {/* Brand column */}
                    <div className="lg:col-span-2">
                        <Link
                            href="/"
                            className="inline-block text-2xl font-bold tracking-[0.45em] text-gold
                uppercase mb-5 hover:opacity-80 transition-opacity duration-200"
                        >
                            LUXE
                        </Link>
                        <p className="text-xs text-zinc-500 leading-relaxed mb-6 max-w-xs">
                            Premium fashion for children, teenagers, men and women.
                            Crafted with passion, delivered with care — straight from
                            Port-au-Prince to your door.
                        </p>

                        {/* Social icons */}
                        <div className="flex items-center gap-3 mb-8">
                            {SOCIAL_LINKS.map(s => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={s.label}
                                    className="w-9 h-9 border border-zinc-800 flex items-center justify-center
                    text-zinc-500 hover:text-gold hover:border-gold
                    transition-colors duration-200"
                                >
                                    {s.icon}
                                </a>
                            ))}
                        </div>

                        {/* Newsletter */}
                        <FooterNewsletter />
                    </div>

                    {/* Nav columns */}
                    {FOOTER_COLUMNS.map(col => (
                        <div key={col.title}>
                            <FooterAccordion col={col} />
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-zinc-800/60 px-4 py-5">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center
          justify-between gap-4">

                    <p className="text-[0.7rem] text-zinc-600 tracking-widest">
                        © {year} LUXE Fashion. All rights reserved.
                    </p>

                    {/* Payment badges */}
                    <div className="flex items-center gap-3">
                        <span className="text-[0.65rem] text-zinc-600 uppercase tracking-widest mr-1">
                            We accept:
                        </span>
                        {PAYMENT_METHODS.map(m => (
                            <span
                                key={m}
                                className="px-2 py-1 border border-zinc-800 text-[0.6rem] text-zinc-500
                  tracking-wider uppercase"
                            >
                                {m}
                            </span>
                        ))}
                    </div>

                    <div className="flex items-center gap-4 text-[0.65rem] text-zinc-600 tracking-widest">
                        <Link href="/privacy" className="hover:text-gold transition-colors duration-200">Privacy</Link>
                        <Link href="/terms" className="hover:text-gold transition-colors duration-200">Terms</Link>
                        <Link href="/admin/login" className="hover:text-gold transition-colors duration-200">Admin</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}