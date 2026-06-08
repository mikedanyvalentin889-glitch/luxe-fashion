'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useCartStore } from '@/hooks/useCart';

// ─── Types ────────────────────────────────────────────────────────────────────

interface NavCategory {
    label: string;
    href: string;
    subcategories?: { label: string; href: string }[];
}

// ─── Navigation Data ──────────────────────────────────────────────────────────

const NAV_LINKS: NavCategory[] = [
    {
        label: 'Collections',
        href: '/shop',
        subcategories: [
            { label: 'New Arrivals', href: '/shop/new-arrivals' },
            { label: 'Best Sellers', href: '/shop/best-sellers' },
            { label: 'Sale', href: '/shop/sale' },
        ],
    },
    {
        label: 'Women',
        href: '/shop/women',
        subcategories: [
            { label: 'Dresses', href: '/shop/women/dresses' },
            { label: 'Tops', href: '/shop/women/tops' },
            { label: 'Pants', href: '/shop/women/pants' },
            { label: 'Outerwear', href: '/shop/women/outerwear' },
            { label: 'Accessories', href: '/shop/women/accessories' },
        ],
    },
    {
        label: 'Men',
        href: '/shop/men',
        subcategories: [
            { label: 'Shirts', href: '/shop/men/shirts' },
            { label: 'Blazers', href: '/shop/men/blazers' },
            { label: 'Pants', href: '/shop/men/pants' },
            { label: 'Outerwear', href: '/shop/men/outerwear' },
            { label: 'Accessories', href: '/shop/men/accessories' },
        ],
    },
    {
        label: 'Teens',
        href: '/shop/teens',
        subcategories: [
            { label: 'Teen Girls', href: '/shop/teen-girls' },
            { label: 'Teen Boys', href: '/shop/teen-boys' },
            { label: 'Sportswear', href: '/shop/sportswear' },
        ],
    },
    {
        label: 'Kids',
        href: '/shop/kids',
        subcategories: [
            { label: 'Girls', href: '/shop/girls' },
            { label: 'Boys', href: '/shop/boys' },
            { label: 'Sets', href: '/shop/kids/sets' },
        ],
    },
    { label: 'Sportswear', href: '/shop/sportswear' },
];

// ─── Cart Icon ─────────────────────────────────────────────────────────────────

function CartButton({ onOpen }: { onOpen: () => void }) {
    const count = useCartStore(s => s.totalItems());
    const badgeRef = useRef<HTMLSpanElement>(null);
    const prevCount = useRef(count);

    useEffect(() => {
        if (count !== prevCount.current && badgeRef.current) {
            gsap.fromTo(
                badgeRef.current,
                { scale: 1.6 },
                { scale: 1, duration: 0.4, ease: 'back.out(2)' }
            );
        }
        prevCount.current = count;
    }, [count]);

    return (
        <button
            onClick={onOpen}
            aria-label={`Cart — ${count} items`}
            className="relative p-2 text-zinc-300 hover:text-gold transition-colors duration-200"
        >
            {/* Cart SVG */}
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>

            {count > 0 && (
                <span
                    ref={badgeRef}
                    className="absolute -top-1 -right-1 bg-gold text-black text-[10px] font-bold
            w-[18px] h-[18px] rounded-full flex items-center justify-center leading-none"
                >
                    {count > 99 ? '99+' : count}
                </span>
            )}
        </button>
    );
}

// ─── Search Overlay ───────────────────────────────────────────────────────────

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open) setTimeout(() => inputRef.current?.focus(), 200);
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
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-start justify-center pt-32 px-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ y: -30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        onClick={e => e.stopPropagation()}
                        className="w-full max-w-2xl"
                    >
                        <p className="text-[0.65rem] tracking-[0.4em] text-gold uppercase mb-4 text-center">
                            Search LUXE
                        </p>
                        <div className="flex border-b border-zinc-600 focus-within:border-gold transition-colors duration-300">
                            <input
                                ref={inputRef}
                                type="search"
                                placeholder="Search products, categories..."
                                className="flex-1 bg-transparent text-white text-2xl font-light tracking-wide
                  py-4 outline-none placeholder:text-zinc-600"
                            />
                            <button
                                onClick={onClose}
                                className="text-zinc-500 hover:text-gold transition-colors px-4 text-sm
                  tracking-widest uppercase"
                            >
                                Close
                            </button>
                        </div>
                        <div className="mt-6 flex flex-wrap gap-2">
                            {['Dresses', 'Blazers', 'Kids', 'Sale', 'Sportswear', 'New Arrivals'].map(tag => (
                                <Link
                                    key={tag}
                                    href={`/shop?q=${tag.toLowerCase()}`}
                                    onClick={onClose}
                                    className="px-4 py-1.5 border border-zinc-700 hover:border-gold text-zinc-400
                    hover:text-gold text-xs tracking-widest uppercase transition-colors duration-200"
                                >
                                    {tag}
                                </Link>
                            ))}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

// ─── Mobile Menu ──────────────────────────────────────────────────────────────

function MobileMenu({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const [expanded, setExpanded] = useState<string | null>(null);

    // Lock body scroll
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [open]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[150] bg-black/60"
                        onClick={onClose}
                    />

                    {/* Drawer */}
                    <motion.nav
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'tween', duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                        className="fixed top-0 left-0 bottom-0 z-[160] w-[min(340px,85vw)]
              bg-[#0D0D0D] border-r border-zinc-800 flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-800">
                            <Link
                                href="/"
                                onClick={onClose}
                                className="text-xl font-bold tracking-[0.4em] text-gold uppercase"
                            >
                                LUXE
                            </Link>
                            <button
                                onClick={onClose}
                                aria-label="Close menu"
                                className="text-zinc-400 hover:text-white transition-colors"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="1.5">
                                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>

                        {/* Links */}
                        <div className="flex-1 overflow-y-auto py-4">
                            {NAV_LINKS.map(link => (
                                <div key={link.label}>
                                    <div className="flex items-center justify-between px-6">
                                        <Link
                                            href={link.href}
                                            onClick={onClose}
                                            className="py-4 text-sm tracking-[0.2em] uppercase text-zinc-200
                        hover:text-gold transition-colors duration-200 flex-1"
                                        >
                                            {link.label}
                                        </Link>
                                        {link.subcategories && (
                                            <button
                                                onClick={() => setExpanded(expanded === link.label ? null : link.label)}
                                                aria-label="Toggle submenu"
                                                className="text-zinc-500 hover:text-gold transition-colors p-2"
                                            >
                                                <motion.svg
                                                    animate={{ rotate: expanded === link.label ? 180 : 0 }}
                                                    transition={{ duration: 0.25 }}
                                                    width="14" height="14" viewBox="0 0 24 24" fill="none"
                                                    stroke="currentColor" strokeWidth="2"
                                                >
                                                    <polyline points="6 9 12 15 18 9" />
                                                </motion.svg>
                                            </button>
                                        )}
                                    </div>

                                    {/* Subcategories */}
                                    <AnimatePresence>
                                        {link.subcategories && expanded === link.label && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="overflow-hidden bg-zinc-900/50"
                                            >
                                                {link.subcategories.map(sub => (
                                                    <Link
                                                        key={sub.label}
                                                        href={sub.href}
                                                        onClick={onClose}
                                                        className="block px-10 py-3 text-xs tracking-[0.2em] uppercase
                              text-zinc-400 hover:text-gold transition-colors duration-200
                              border-l border-gold/20 ml-6"
                                                    >
                                                        {sub.label}
                                                    </Link>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="h-px bg-zinc-800/50 mx-6" />
                                </div>
                            ))}
                        </div>

                        {/* Footer links */}
                        <div className="px-6 py-5 border-t border-zinc-800 space-y-3">
                            <Link
                                href="/admin/login"
                                onClick={onClose}
                                className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase
                  text-zinc-500 hover:text-gold transition-colors"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="1.5">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                                Admin Panel
                            </Link>
                            <a
                                href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase
                  text-zinc-500 hover:text-[#25D366] transition-colors"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.533 5.862L.057 23.428a.5.5 0 0 0 .608.61l5.7-1.461A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.653-.518-5.168-1.42l-.37-.22-3.383.867.895-3.296-.242-.384A9.951 9.951 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                                </svg>
                                WhatsApp Us
                            </a>
                        </div>
                    </motion.nav>
                </>
            )}
        </AnimatePresence>
    );
}

// ─── Mega Dropdown ────────────────────────────────────────────────────────────

function MegaDropdown({
    link,
    visible,
}: {
    link: NavCategory;
    visible: boolean;
}) {
    if (!link.subcategories) return null;

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-0
            bg-[#0D0D0D] border border-zinc-800 min-w-[200px] py-2 shadow-2xl z-50"
                >
                    {link.subcategories.map(sub => (
                        <Link
                            key={sub.label}
                            href={sub.href}
                            className="block px-6 py-3 text-[0.75rem] tracking-[0.2em] uppercase
                text-zinc-400 hover:text-gold hover:bg-zinc-900/50
                transition-colors duration-150 whitespace-nowrap"
                        >
                            {sub.label}
                        </Link>
                    ))}
                </motion.div>
            )}
        </AnimatePresence>
    );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [cartOpen, setCartOpen] = useState(false);
    const pathname = usePathname();
    const navRef = useRef<HTMLElement>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Scroll detection
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileOpen(false);
        setSearchOpen(false);
    }, [pathname]);

    // Keyboard shortcut: Cmd/Ctrl + K → search
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setSearchOpen(true);
            }
        };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, []);

    const handleMouseEnter = (label: string) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setActiveDropdown(label);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => setActiveDropdown(null), 150);
    };

    // Dynamic nav background
    const isTransparent = !scrolled && pathname === '/';

    return (
        <>
            <header
                ref={navRef}
                className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500
          ${isTransparent
                        ? 'bg-transparent border-b border-transparent'
                        : 'bg-[rgba(10,10,10,0.95)] backdrop-blur-md border-b border-zinc-800/60'
                    }`}
            >
                <div className="max-w-7xl mx-auto px-4 md:px-6 h-[60px] flex items-center justify-between gap-4">

                    {/* Left — Logo */}
                    <Link
                        href="/"
                        className="text-xl font-bold tracking-[0.45em] text-gold uppercase
              hover:opacity-80 transition-opacity duration-200 shrink-0"
                    >
                        LUXE
                    </Link>

                    {/* Center — Desktop Nav */}
                    <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
                        {NAV_LINKS.map(link => (
                            <div
                                key={link.label}
                                className="relative"
                                onMouseEnter={() => handleMouseEnter(link.label)}
                                onMouseLeave={handleMouseLeave}
                            >
                                <Link
                                    href={link.href}
                                    className={`flex items-center gap-1 px-3 py-2 text-[0.72rem] tracking-[0.18em]
                    uppercase transition-colors duration-200
                    ${pathname.startsWith(link.href) && link.href !== '/'
                                            ? 'text-gold'
                                            : 'text-zinc-400 hover:text-white'
                                        }`}
                                >
                                    {link.label}
                                    {link.subcategories && (
                                        <motion.svg
                                            animate={{ rotate: activeDropdown === link.label ? 180 : 0 }}
                                            transition={{ duration: 0.2 }}
                                            width="10" height="10" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2"
                                        >
                                            <polyline points="6 9 12 15 18 9" />
                                        </motion.svg>
                                    )}
                                </Link>
                                <MegaDropdown
                                    link={link}
                                    visible={activeDropdown === link.label}
                                />
                            </div>
                        ))}
                    </nav>

                    {/* Right — Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                        {/* Search */}
                        <button
                            onClick={() => setSearchOpen(true)}
                            aria-label="Search"
                            className="p-2 text-zinc-400 hover:text-gold transition-colors duration-200 hidden sm:flex"
                        >
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </button>

                        {/* Wishlist */}
                        <button
                            aria-label="Wishlist"
                            className="p-2 text-zinc-400 hover:text-gold transition-colors duration-200 hidden sm:flex"
                        >
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                        </button>

                        {/* Cart */}
                        <CartButton onOpen={() => setCartOpen(true)} />

                        {/* Hamburger — mobile only */}
                        <button
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open menu"
                            className="lg:hidden p-2 text-zinc-400 hover:text-white transition-colors duration-200 ml-1"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <line x1="3" y1="12" x2="21" y2="12" />
                                <line x1="3" y1="18" x2="15" y2="18" />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* Search overlay */}
            <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

            {/* Mobile drawer */}
            <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />

            {/* Cart sidebar — import CartSidebar and pass open state */}
            {/* <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} /> */}
        </>
    );
}