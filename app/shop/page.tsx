'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard, { type Product } from '@/components/store/ProductCard';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────────

type SortKey = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'rating';
type ViewMode = 'grid' | 'list';

interface FilterState {
    categories: string[];
    sizes: string[];
    minPrice: number;
    maxPrice: number;
    inStock: boolean;
    onSale: boolean;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const CATEGORIES = [
    { slug: 'women', label: 'Women' },
    { slug: 'men', label: 'Men' },
    { slug: 'teen-girls', label: 'Teen Girls' },
    { slug: 'teen-boys', label: 'Teen Boys' },
    { slug: 'girls', label: 'Girls' },
    { slug: 'boys', label: 'Boys' },
    { slug: 'sportswear', label: 'Sportswear' },
    { slug: 'new-arrivals', label: 'New Arrivals' },
];

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3-4Y', '5-6Y', '7-8Y', '9-10Y'];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: 'featured', label: 'Featured' },
    { value: 'newest', label: 'Newest First' },
    { value: 'price-asc', label: 'Price: Low → High' },
    { value: 'price-desc', label: 'Price: High → Low' },
    { value: 'rating', label: 'Top Rated' },
];

const MAX_PRICE = 500;

// ─── Mock products (replace with Prisma fetch) ────────────────────────────────

const ALL_PRODUCTS: Product[] = [
    { id: '1', name: 'Midnight Silk Dress', slug: 'midnight-silk-dress', brand: 'LUXE Women', price: 189, compareAt: 260, badge: 'Sale', category: 'women', colors: ['#1A1A2E', '#C9A84C', '#8B3A2A'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#0D0820', rating: 4.9, reviewCount: 38 },
    { id: '2', name: 'Satin Evening Gown', slug: 'satin-evening-gown', brand: 'LUXE Women', price: 320, compareAt: 420, badge: 'Sale', category: 'women', colors: ['#2D0A3F', '#C970A8'], sizes: ['XS', 'S', 'M', 'L'], image: null, bgColor: '#1A0525', rating: 5.0, reviewCount: 12 },
    { id: '3', name: 'Linen Summer Set', slug: 'linen-summer-set', brand: 'LUXE Women', price: 145, compareAt: null, badge: 'New', category: 'women', colors: ['#E8E0D0', '#C9A84C'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#1A1500', rating: 4.7, reviewCount: 24 },
    { id: '4', name: 'Luxury Knit Sweater', slug: 'luxury-knit-sweater', brand: 'LUXE Women', price: 220, compareAt: 280, badge: 'Sale', category: 'women', colors: ['#3A1A1A', '#8B4A4A', '#F0E0D0'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#1A0A0A', rating: 4.8, reviewCount: 31 },
    { id: '5', name: 'Classic Linen Blazer', slug: 'classic-linen-blazer', brand: 'LUXE Men', price: 245, compareAt: 320, badge: 'Sale', category: 'men', colors: ['#2C2C2C', '#4A3A2A'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], image: null, bgColor: '#0A1A0A', rating: 4.9, reviewCount: 45 },
    { id: '6', name: 'Premium Denim Jacket', slug: 'premium-denim-jacket', brand: 'LUXE Men', price: 175, compareAt: null, badge: 'New', category: 'men', colors: ['#1A2A3A', '#3A5A7A'], sizes: ['S', 'M', 'L', 'XL'], image: null, bgColor: '#050A15', rating: 4.6, reviewCount: 18 },
    { id: '7', name: 'Merino Wool Coat', slug: 'merino-wool-coat', brand: 'LUXE Men', price: 380, compareAt: null, badge: 'New', category: 'men', colors: ['#2C2C2C', '#8B7A6A'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], image: null, bgColor: '#111111', rating: 5.0, reviewCount: 9 },
    { id: '8', name: 'Slim Chino Pants', slug: 'slim-chino-pants', brand: 'LUXE Men', price: 95, compareAt: 120, badge: 'Sale', category: 'men', colors: ['#3A2A1A', '#1A2A1A'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], image: null, bgColor: '#0A0805', rating: 4.5, reviewCount: 22 },
    { id: '9', name: 'Teen Streetwear Set', slug: 'teen-streetwear-set', brand: 'LUXE Teens', price: 89, compareAt: null, badge: 'Hot', category: 'teen-boys', colors: ['#2A1A4A', '#FF6B35', '#1A1A1A'], sizes: ['XS', 'S', 'M', 'L'], image: null, bgColor: '#0A0A1A', rating: 4.8, reviewCount: 56 },
    { id: '10', name: 'Hoodie Urban Edition', slug: 'hoodie-urban', brand: 'LUXE Teens', price: 75, compareAt: 95, badge: 'Sale', category: 'teen-boys', colors: ['#1A2A3A', '#FF6B35'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#050A15', rating: 4.7, reviewCount: 34 },
    { id: '11', name: 'Teen Girl Floral Dress', slug: 'teen-girl-floral-dress', brand: 'LUXE Teens', price: 85, compareAt: null, badge: 'New', category: 'teen-girls', colors: ['#4A1A3A', '#C970A8', '#E8E0D0'], sizes: ['XS', 'S', 'M', 'L'], image: null, bgColor: '#1A0820', rating: 4.9, reviewCount: 28 },
    { id: '12', name: 'Girls Floral Collection', slug: 'girls-floral-collection', brand: 'LUXE Kids', price: 65, compareAt: 85, badge: 'Sale', category: 'girls', colors: ['#4A1A3A', '#C970A8'], sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'], image: null, bgColor: '#1A0A15', rating: 4.9, reviewCount: 27 },
    { id: '13', name: 'Boys Sport Collection', slug: 'boys-sport-collection', brand: 'LUXE Kids', price: 58, compareAt: null, badge: 'New', category: 'boys', colors: ['#1A3A1A', '#3A8A3A', '#FF6B35'], sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'], image: null, bgColor: '#0A150A', rating: 4.6, reviewCount: 19 },
    { id: '14', name: 'Girls Party Dress', slug: 'girls-party-dress', brand: 'LUXE Kids', price: 72, compareAt: 90, badge: 'Sale', category: 'girls', colors: ['#6B1A4A', '#FF70A8'], sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'], image: null, bgColor: '#1A0510', rating: 4.8, reviewCount: 15 },
    { id: '15', name: 'Sport Performance Set', slug: 'sport-performance-set', brand: 'LUXE Sport', price: 120, compareAt: null, badge: 'New', category: 'sportswear', colors: ['#1A1A1A', '#FF6B35', '#C9A84C'], sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], image: null, bgColor: '#0A0505', rating: 4.8, reviewCount: 42 },
    { id: '16', name: 'Running Jacket Pro', slug: 'running-jacket-pro', brand: 'LUXE Sport', price: 145, compareAt: 180, badge: 'Sale', category: 'sportswear', colors: ['#1A1A1A', '#3A8A3A'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#050A05', rating: 4.7, reviewCount: 31 },
];

// ─── Default filter state ──────────────────────────────────────────────────────

const DEFAULT_FILTERS: FilterState = {
    categories: [],
    sizes: [],
    minPrice: 0,
    maxPrice: MAX_PRICE,
    inStock: false,
    onSale: false,
};

// ─── Filter Panel ──────────────────────────────────────────────────────────────

function FilterPanel({
    filters,
    onChange,
    onReset,
    productCount,
}: {
    filters: FilterState;
    onChange: (f: Partial<FilterState>) => void;
    onReset: () => void;
    productCount: number;
}) {
    const toggle = <T,>(arr: T[], val: T): T[] =>
        arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val];

    return (
        <aside className="space-y-7">

            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-[0.7rem] tracking-[0.3em] uppercase text-white font-light">
                    Filters
                </h3>
                <button
                    onClick={onReset}
                    className="text-[0.62rem] tracking-widest uppercase text-zinc-600
            hover:text-gold transition-colors duration-200"
                >
                    Reset All
                </button>
            </div>

            {/* Category */}
            <div>
                <p className="text-[0.65rem] tracking-[0.25em] uppercase text-zinc-500 mb-3">
                    Category
                </p>
                <div className="space-y-1.5">
                    {CATEGORIES.map(cat => (
                        <label key={cat.slug}
                            className="flex items-center gap-2.5 cursor-pointer group">
                            <div
                                onClick={() => onChange({ categories: toggle(filters.categories, cat.slug) })}
                                className={`w-4 h-4 border flex items-center justify-center
                  transition-colors duration-150 shrink-0
                  ${filters.categories.includes(cat.slug)
                                        ? 'border-gold bg-gold'
                                        : 'border-zinc-700 group-hover:border-zinc-500'}`}
                            >
                                {filters.categories.includes(cat.slug) && (
                                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none"
                                        stroke="black" strokeWidth="3">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                )}
                            </div>
                            <span className="text-xs text-zinc-400 group-hover:text-white
                transition-colors duration-150">
                                {cat.label}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="h-px bg-zinc-800" />

            {/* Price Range */}
            <div>
                <div className="flex items-center justify-between mb-3">
                    <p className="text-[0.65rem] tracking-[0.25em] uppercase text-zinc-500">
                        Price Range
                    </p>
                    <span className="text-[0.65rem] text-gold">
                        $0 — ${filters.maxPrice}
                    </span>
                </div>
                <input
                    type="range"
                    min={0}
                    max={MAX_PRICE}
                    step={10}
                    value={filters.maxPrice}
                    onChange={e => onChange({ maxPrice: Number(e.target.value) })}
                    className="w-full accent-gold"
                />
                <div className="flex justify-between text-[0.6rem] text-zinc-600 mt-1">
                    <span>$0</span>
                    <span>${MAX_PRICE}+</span>
                </div>
            </div>

            <div className="h-px bg-zinc-800" />

            {/* Sizes */}
            <div>
                <p className="text-[0.65rem] tracking-[0.25em] uppercase text-zinc-500 mb-3">
                    Size
                </p>
                <div className="flex flex-wrap gap-1.5">
                    {ALL_SIZES.map(s => (
                        <button
                            key={s}
                            onClick={() => onChange({ sizes: toggle(filters.sizes, s) })}
                            className={`px-2.5 py-1 text-[0.6rem] tracking-wider uppercase
                border transition-colors duration-150
                ${filters.sizes.includes(s)
                                    ? 'border-gold text-gold bg-gold/10'
                                    : 'border-zinc-800 text-zinc-500 hover:border-zinc-600'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <div className="h-px bg-zinc-800" />

            {/* Toggles */}
            <div className="space-y-3">
                {[
                    { key: 'inStock' as const, label: 'In Stock Only' },
                    { key: 'onSale' as const, label: 'On Sale' },
                ].map(opt => (
                    <label key={opt.key}
                        className="flex items-center gap-3 cursor-pointer group">
                        <button
                            onClick={() => onChange({ [opt.key]: !filters[opt.key] })}
                            className={`w-9 h-5 rounded-full transition-colors duration-200
                relative shrink-0
                ${filters[opt.key] ? 'bg-gold' : 'bg-zinc-800'}`}
                        >
                            <span
                                className={`absolute top-0.5 w-4 h-4 rounded-full bg-white
                  shadow transition-transform duration-200
                  ${filters[opt.key] ? 'translate-x-4' : 'translate-x-0.5'}`}
                            />
                        </button>
                        <span className="text-xs text-zinc-400 group-hover:text-white
              transition-colors duration-150">
                            {opt.label}
                        </span>
                    </label>
                ))}
            </div>

            {/* Apply btn — mobile */}
            <button className="w-full bg-gold hover:bg-yellow-400 text-black font-bold
        text-[0.72rem] tracking-[0.3em] uppercase py-3.5 transition-colors duration-200">
                Show {productCount} Results
            </button>
        </aside>
    );
}

// ─── Shop Page ─────────────────────────────────────────────────────────────────

export default function ShopPage() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
    const [sort, setSort] = useState<SortKey>('featured');
    const [view, setView] = useState<ViewMode>('grid');
    const [filterOpen, setFilterOpen] = useState(false);
    const [searchQ, setSearchQ] = useState(searchParams.get('q') ?? '');

    const headerRef = useRef<HTMLDivElement>(null);

    // Animate header on mount
    useEffect(() => {
        if (!headerRef.current) return;
        gsap.from(headerRef.current.children, {
            opacity: 0, y: 30, stagger: 0.1, duration: 0.7, ease: 'power3.out',
        });
    }, []);

    // Sync URL search param
    useEffect(() => {
        const q = searchParams.get('q');
        if (q) setSearchQ(q);
        const sale = searchParams.get('sale');
        if (sale === 'true') setFilters(f => ({ ...f, onSale: true }));
    }, [searchParams]);

    // Filter + sort
    const products = useMemo(() => {
        let list = [...ALL_PRODUCTS];

        // Search
        if (searchQ.trim()) {
            const q = searchQ.toLowerCase();
            list = list.filter(p =>
                p.name.toLowerCase().includes(q) ||
                p.brand.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q)
            );
        }

        // Category
        if (filters.categories.length > 0)
            list = list.filter(p => filters.categories.includes(p.category));

        // Price
        list = list.filter(p => p.price <= filters.maxPrice);

        // Sizes
        if (filters.sizes.length > 0)
            list = list.filter(p => filters.sizes.some(s => p.sizes.includes(s)));

        // In stock (mock: all in stock)
        // if (filters.inStock) list = list.filter(p => p.stock > 0);

        // On sale
        if (filters.onSale) list = list.filter(p => p.badge === 'Sale');

        // Sort
        switch (sort) {
            case 'price-asc': return [...list].sort((a, b) => a.price - b.price);
            case 'price-desc': return [...list].sort((a, b) => b.price - a.price);
            case 'newest': return [...list].filter(p => p.badge === 'New').concat(list.filter(p => p.badge !== 'New'));
            case 'rating': return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
            default: return list;
        }
    }, [filters, sort, searchQ]);

    const activeFilterCount =
        filters.categories.length +
        filters.sizes.length +
        (filters.onSale ? 1 : 0) +
        (filters.inStock ? 1 : 0) +
        (filters.maxPrice < MAX_PRICE ? 1 : 0);

    const resetFilters = () => setFilters(DEFAULT_FILTERS);

    const updateFilters = (f: Partial<FilterState>) =>
        setFilters(prev => ({ ...prev, ...f }));

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#0A0A0A] pt-[60px]">

                {/* ── Hero Banner ── */}
                <div className="relative py-14 md:py-20 px-4 bg-gradient-to-br
          from-[#0A0A0A] via-[#0D0820] to-[#0A0A0A] overflow-hidden">

                    {/* Grid lines */}
                    <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
                        style={{ backgroundImage: 'repeating-linear-gradient(0deg,#C9A84C 0,#C9A84C 1px,transparent 0,transparent 60px),repeating-linear-gradient(90deg,#C9A84C 0,#C9A84C 1px,transparent 0,transparent 60px)' }}
                    />

                    <div ref={headerRef} className="max-w-7xl mx-auto relative z-10">
                        {/* Breadcrumb */}
                        <nav className="flex items-center gap-2 text-[0.62rem] tracking-widest
              uppercase mb-5 opacity-0">
                            <Link href="/" className="text-zinc-600 hover:text-gold
                transition-colors duration-200">Home</Link>
                            <span className="text-zinc-700">/</span>
                            <span className="text-gold">Shop</span>
                        </nav>

                        <h1 className="text-[clamp(2.5rem,6vw,5rem)] font-light tracking-[0.12em]
              uppercase text-white leading-none mb-3 opacity-0">
                            All Collections
                        </h1>
                        <p className="text-zinc-500 text-sm tracking-wide opacity-0">
                            {ALL_PRODUCTS.length} premium pieces for the entire family
                        </p>

                        {/* Search bar */}
                        <div className="relative max-w-md mt-6 opacity-0">
                            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
                                width="15" height="15" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="1.5">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input
                                type="search"
                                value={searchQ}
                                onChange={e => setSearchQ(e.target.value)}
                                placeholder="Search products..."
                                className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-gold
                  text-white text-sm pl-11 pr-4 py-3 outline-none
                  transition-colors duration-200 placeholder:text-zinc-600 backdrop-blur-sm"
                            />
                            {searchQ && (
                                <button
                                    onClick={() => setSearchQ('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2
                    text-zinc-600 hover:text-gold transition-colors duration-150"
                                >
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="2">
                                        <line x1="18" y1="6" x2="6" y2="18" />
                                        <line x1="6" y1="6" x2="18" y2="18" />
                                    </svg>
                                </button>
                            )}
                        </div>

                        {/* Category quick links */}
                        <div className="flex flex-wrap gap-2 mt-5 opacity-0">
                            {CATEGORIES.map(cat => (
                                <Link
                                    key={cat.slug}
                                    href={`/shop/${cat.slug}`}
                                    className="text-[0.62rem] tracking-[0.2em] uppercase px-3 py-1.5
                    border border-zinc-800 text-zinc-500 hover:border-gold
                    hover:text-gold transition-colors duration-150"
                                >
                                    {cat.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Toolbar ── */}
                <div className="sticky top-[60px] z-30 bg-[#0A0A0A]/95
          backdrop-blur-sm border-b border-zinc-800/60">
                    <div className="max-w-7xl mx-auto px-4 md:px-6 h-12
            flex items-center justify-between gap-4">

                        {/* Left */}
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setFilterOpen(o => !o)}
                                className={`flex items-center gap-2 text-[0.68rem] tracking-[0.2em]
                  uppercase transition-colors duration-150
                  ${filterOpen ? 'text-gold' : 'text-zinc-400 hover:text-white'}`}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="1.5">
                                    <line x1="4" y1="6" x2="20" y2="6" />
                                    <line x1="8" y1="12" x2="20" y2="12" />
                                    <line x1="12" y1="18" x2="20" y2="18" />
                                </svg>
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="bg-gold text-black text-[0.58rem] font-bold
                    w-4 h-4 rounded-full flex items-center justify-center">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>

                            <span className="text-zinc-600 text-xs hidden sm:block">
                                {products.length} result{products.length !== 1 ? 's' : ''}
                            </span>
                        </div>

                        {/* Right */}
                        <div className="flex items-center gap-3">
                            <select
                                value={sort}
                                onChange={e => setSort(e.target.value as SortKey)}
                                className="bg-transparent border border-zinc-800 text-zinc-400
                  text-[0.68rem] tracking-wider uppercase py-1.5 px-3 outline-none
                  focus:border-gold transition-colors duration-150 cursor-pointer"
                            >
                                {SORT_OPTIONS.map(o => (
                                    <option key={o.value} value={o.value} className="bg-zinc-900">
                                        {o.label}
                                    </option>
                                ))}
                            </select>

                            {/* View toggle */}
                            <div className="hidden sm:flex border border-zinc-800">
                                {(['grid', 'list'] as const).map(v => (
                                    <button
                                        key={v}
                                        onClick={() => setView(v)}
                                        aria-label={`${v} view`}
                                        className={`p-2 transition-colors duration-150
                      ${view === v
                                                ? 'bg-zinc-800 text-gold'
                                                : 'text-zinc-600 hover:text-zinc-300'}`}
                                    >
                                        {v === 'grid' ? (
                                            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                                                <rect x="0" y="0" width="6" height="6" />
                                                <rect x="10" y="0" width="6" height="6" />
                                                <rect x="0" y="10" width="6" height="6" />
                                                <rect x="10" y="10" width="6" height="6" />
                                            </svg>
                                        ) : (
                                            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                                                <rect x="0" y="0" width="16" height="4" />
                                                <rect x="0" y="6" width="16" height="4" />
                                                <rect x="0" y="12" width="16" height="4" />
                                            </svg>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Main Layout ── */}
                <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
                    <div className="flex gap-8">

                        {/* Filter sidebar — desktop */}
                        <AnimatePresence>
                            {filterOpen && (
                                <motion.div
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 240, opacity: 1 }}
                                    exit={{ width: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    className="hidden md:block shrink-0 overflow-hidden"
                                >
                                    <FilterPanel
                                        filters={filters}
                                        onChange={updateFilters}
                                        onReset={resetFilters}
                                        productCount={products.length}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Products */}
                        <div className="flex-1 min-w-0">

                            {/* Active filter tags */}
                            {activeFilterCount > 0 && (
                                <div className="flex flex-wrap gap-2 mb-5">
                                    {filters.categories.map(c => (
                                        <span key={c} className="flex items-center gap-1.5 text-[0.62rem]
                      tracking-widest uppercase border border-gold/40 text-gold px-2.5 py-1">
                                            {CATEGORIES.find(x => x.slug === c)?.label}
                                            <button
                                                onClick={() => updateFilters({ categories: filters.categories.filter(x => x !== c) })}
                                                className="hover:text-red-400 transition-colors duration-150">✕</button>
                                        </span>
                                    ))}
                                    {filters.onSale && (
                                        <span className="flex items-center gap-1.5 text-[0.62rem]
                      tracking-widest uppercase border border-gold/40 text-gold px-2.5 py-1">
                                            On Sale
                                            <button onClick={() => updateFilters({ onSale: false })}
                                                className="hover:text-red-400 transition-colors duration-150">✕</button>
                                        </span>
                                    )}
                                    {filters.maxPrice < MAX_PRICE && (
                                        <span className="flex items-center gap-1.5 text-[0.62rem]
                      tracking-widest uppercase border border-gold/40 text-gold px-2.5 py-1">
                                            Under ${filters.maxPrice}
                                            <button onClick={() => updateFilters({ maxPrice: MAX_PRICE })}
                                                className="hover:text-red-400 transition-colors duration-150">✕</button>
                                        </span>
                                    )}
                                    <button
                                        onClick={resetFilters}
                                        className="text-[0.6rem] tracking-widest uppercase text-zinc-600
                      hover:text-gold transition-colors duration-150 underline underline-offset-2">
                                        Clear all
                                    </button>
                                </div>
                            )}

                            {/* No results */}
                            {products.length === 0 ? (
                                <div className="text-center py-28">
                                    <p className="text-4xl mb-4">🔍</p>
                                    <p className="text-zinc-500 text-sm tracking-widest uppercase mb-2">
                                        No products found
                                    </p>
                                    <p className="text-zinc-600 text-xs mb-6">
                                        Try adjusting your filters or search term
                                    </p>
                                    <button
                                        onClick={() => { resetFilters(); setSearchQ(''); }}
                                        className="text-gold text-xs tracking-widest uppercase underline
                      underline-offset-4 hover:no-underline transition-all duration-200"
                                    >
                                        Clear all filters
                                    </button>
                                </div>
                            ) : (
                                <div className={
                                    view === 'grid'
                                        ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5'
                                        : 'flex flex-col gap-4'
                                }>
                                    {products.map(p => (
                                        <ProductCard key={p.id} product={p} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Mobile Filter Sheet ── */}
                <AnimatePresence>
                    {filterOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="fixed inset-0 z-[150] bg-black/70 md:hidden"
                                onClick={() => setFilterOpen(false)}
                            />
                            <motion.div
                                initial={{ y: '100%' }}
                                animate={{ y: 0 }}
                                exit={{ y: '100%' }}
                                transition={{ type: 'tween', duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
                                className="fixed bottom-0 left-0 right-0 z-[160] bg-[#0D0D0D]
                  border-t border-zinc-800 p-6 max-h-[85vh] overflow-y-auto md:hidden"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-sm tracking-[0.3em] uppercase font-light">Filters</h3>
                                    <button onClick={() => setFilterOpen(false)}
                                        className="text-zinc-500 hover:text-white transition-colors duration-150">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="1.5">
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                                <FilterPanel
                                    filters={filters}
                                    onChange={updateFilters}
                                    onReset={resetFilters}
                                    productCount={products.length}
                                />
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

            </main>

            <Footer />
        </>
    );
}