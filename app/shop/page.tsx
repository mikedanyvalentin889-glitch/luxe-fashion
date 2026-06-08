'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCartStore } from '@/hooks/useCart';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Product {
    id: string;
    name: string;
    slug: string;
    brand: string;
    price: number;
    compareAt: number | null;
    badge: 'New' | 'Sale' | 'Hot' | null;
    category: string;
    colors: string[];
    sizes: string[];
    image: string | null;
    bgColor: string;
    stock: number;
    rating: number;
    reviewCount: number;
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

interface FilterState {
    sizes: string[];
    colors: string[];
    minPrice: number;
    maxPrice: number;
    inStock: boolean;
    onSale: boolean;
}

// ─── Category Meta ─────────────────────────────────────────────────────────────

const CATEGORY_META: Record<string, {
    label: string;
    description: string;
    gradient: string;
    accent: string;
}> = {
    women: { label: 'Women', description: 'Elegant styles for the modern woman', gradient: 'from-[#2D0A3F] to-[#1A0525]', accent: '#C970A8' },
    men: { label: 'Men', description: 'Refined essentials for the discerning man', gradient: 'from-[#0A1A2E] to-[#050D18]', accent: '#4A9FCC' },
    'teen-girls': { label: 'Teen Girls', description: 'Bold & expressive — made for her', gradient: 'from-[#3A0A4A] to-[#1E0525]', accent: '#D966CC' },
    'teen-boys': { label: 'Teen Boys', description: 'Street-ready looks for the new generation', gradient: 'from-[#0A1A3A] to-[#050A1A]', accent: '#5580DD' },
    girls: { label: 'Girls', description: 'Playful and pretty — dressed to shine', gradient: 'from-[#3A0A2A] to-[#1E050F]', accent: '#E870A0' },
    boys: { label: 'Boys', description: 'Cool, comfy and built to last', gradient: 'from-[#0A1E0A] to-[#050F05]', accent: '#55AA55' },
    sportswear: { label: 'Sportswear', description: 'Performance meets luxury style', gradient: 'from-[#2A0A0A] to-[#150505]', accent: '#FF6B35' },
    'new-arrivals': { label: 'New Arrivals', description: 'Fresh off the rack — just landed', gradient: 'from-[#1A1500] to-[#0D0A00]', accent: '#C9A84C' },
};

// ─── Mock Products (replace with Prisma fetch) ────────────────────────────────

const MOCK_PRODUCTS: Product[] = [
    { id: '1', name: 'Midnight Silk Dress', slug: 'midnight-silk-dress', brand: 'LUXE Women', price: 189, compareAt: null, badge: 'New', category: 'women', colors: ['#1A1A2E', '#C9A84C', '#8B3A2A'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#0D0820', stock: 12, rating: 4.9, reviewCount: 38 },
    { id: '2', name: 'Satin Evening Gown', slug: 'satin-evening-gown', brand: 'LUXE Women', price: 320, compareAt: 420, badge: 'Sale', category: 'women', colors: ['#2D0A3F', '#C970A8'], sizes: ['XS', 'S', 'M', 'L'], image: null, bgColor: '#1A0525', stock: 5, rating: 5.0, reviewCount: 12 },
    { id: '3', name: 'Linen Summer Set', slug: 'linen-summer-set', brand: 'LUXE Women', price: 145, compareAt: null, badge: 'New', category: 'women', colors: ['#E8E0D0', '#C9A84C'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#1A1500', stock: 20, rating: 4.7, reviewCount: 24 },
    { id: '4', name: 'Luxury Knit Sweater', slug: 'luxury-knit-sweater', brand: 'LUXE Women', price: 220, compareAt: 280, badge: 'Sale', category: 'women', colors: ['#3A1A1A', '#8B4A4A', '#F0E0D0'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#1A0A0A', stock: 8, rating: 4.8, reviewCount: 31 },
    { id: '5', name: 'Classic Linen Blazer', slug: 'classic-linen-blazer', brand: 'LUXE Men', price: 245, compareAt: 320, badge: 'Sale', category: 'men', colors: ['#2C2C2C', '#4A3A2A'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], image: null, bgColor: '#0A1A0A', stock: 15, rating: 4.9, reviewCount: 45 },
    { id: '6', name: 'Premium Denim Jacket', slug: 'premium-denim-jacket', brand: 'LUXE Men', price: 175, compareAt: null, badge: 'New', category: 'men', colors: ['#1A2A3A', '#3A5A7A'], sizes: ['S', 'M', 'L', 'XL'], image: null, bgColor: '#050A15', stock: 10, rating: 4.6, reviewCount: 18 },
    { id: '7', name: 'Merino Wool Coat', slug: 'merino-wool-coat', brand: 'LUXE Men', price: 380, compareAt: null, badge: 'New', category: 'men', colors: ['#2C2C2C', '#8B7A6A'], sizes: ['S', 'M', 'L', 'XL', 'XXL'], image: null, bgColor: '#111', stock: 6, rating: 5.0, reviewCount: 9 },
    { id: '8', name: 'Teen Streetwear Set', slug: 'teen-streetwear-set', brand: 'LUXE Teens', price: 89, compareAt: null, badge: 'Hot', category: 'teen-boys', colors: ['#2A1A4A', '#FF6B35', '#1A1A1A'], sizes: ['XS', 'S', 'M', 'L'], image: null, bgColor: '#0A0A1A', stock: 22, rating: 4.8, reviewCount: 56 },
    { id: '9', name: 'Hoodie Urban Edition', slug: 'hoodie-urban', brand: 'LUXE Teens', price: 75, compareAt: 95, badge: 'Sale', category: 'teen-boys', colors: ['#1A2A3A', '#FF6B35'], sizes: ['XS', 'S', 'M', 'L', 'XL'], image: null, bgColor: '#050A15', stock: 18, rating: 4.7, reviewCount: 34 },
    { id: '10', name: 'Girls Floral Collection', slug: 'girls-floral-collection', brand: 'LUXE Kids', price: 65, compareAt: 85, badge: 'Sale', category: 'girls', colors: ['#4A1A3A', '#C970A8'], sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'], image: null, bgColor: '#1A0A15', stock: 14, rating: 4.9, reviewCount: 27 },
    { id: '11', name: 'Boys Sport Collection', slug: 'boys-sport-collection', brand: 'LUXE Kids', price: 58, compareAt: null, badge: 'New', category: 'boys', colors: ['#1A3A1A', '#3A8A3A', '#FF6B35'], sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'], image: null, bgColor: '#0A150A', stock: 25, rating: 4.6, reviewCount: 19 },
    { id: '12', name: 'Sport Performance Set', slug: 'sport-performance-set', brand: 'LUXE Sport', price: 120, compareAt: null, badge: 'New', category: 'sportswear', colors: ['#1A1A1A', '#FF6B35', '#C9A84C'], sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], image: null, bgColor: '#0A0505', stock: 30, rating: 4.8, reviewCount: 42 },
];

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3-4Y', '5-6Y', '7-8Y', '9-10Y'];
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: 'featured', label: 'Featured' },
    { value: 'newest', label: 'Newest First' },
    { value: 'price-asc', label: 'Price: Low → High' },
    { value: 'price-desc', label: 'Price: High → Low' },
    { value: 'rating', label: 'Top Rated' },
];

// ─── Product Card (inline — full ProductCard.tsx used on other pages) ──────────

function ProductCard({ product }: { product: Product }) {
    const [hovered, setHovered] = useState(false);
    const [selectedColor, setSelectedColor] = useState(product.colors[0]);
    const { addItem } = useCartStore();
    const discount = product.compareAt
        ? Math.round((1 - product.price / product.compareAt) * 100)
        : null;

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            brand: product.brand,
            price: product.price,
            image: product.image,
            bgColor: product.bgColor,
            selectedColor,
            selectedSize: product.sizes[0],
            qty: 1,
        });
    };

    return (
        <Link href={`/product/${product.slug}`} className="block group focus:outline-none">
            <motion.article
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                onHoverStart={() => setHovered(true)}
                onHoverEnd={() => setHovered(false)}
            >
                {/* Image */}
                <div className="relative overflow-hidden aspect-[3/4]"
                    style={{ background: product.bgColor }}>
                    {product.image ? (
                        <Image src={product.image} alt={product.name} fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center opacity-20">
                            <svg viewBox="0 0 60 80" className="w-1/2 h-1/2" fill="white">
                                <path d="M30 8Q22 16 18 26L8 72H52L42 26Q38 16 30 8Z" opacity=".6" />
                                <circle cx="30" cy="5" r="5" opacity=".4" />
                            </svg>
                        </div>
                    )}

                    {/* Badge */}
                    {product.badge && (
                        <span className={`absolute top-3 left-3 text-[0.62rem] font-bold
              tracking-[0.2em] uppercase px-2.5 py-1 z-10
              ${product.badge === 'Sale' ? 'bg-red-500 text-white' :
                                product.badge === 'Hot' ? 'bg-orange-500 text-white' :
                                    'bg-zinc-900 text-white border border-zinc-700'}`}>
                            {product.badge === 'Sale' && discount ? `-${discount}%` : product.badge}
                        </span>
                    )}

                    {/* Out of stock overlay */}
                    {product.stock === 0 && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                            <span className="text-xs tracking-widest uppercase text-zinc-300 border
                border-zinc-500 px-3 py-1.5">Sold Out</span>
                        </div>
                    )}

                    {/* Hover actions */}
                    <AnimatePresence>
                        {hovered && product.stock > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                transition={{ duration: 0.22 }}
                                className="absolute bottom-0 left-0 right-0 p-3 flex gap-2
                  bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10"
                                onClick={e => e.preventDefault()}
                            >
                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 bg-gold hover:bg-yellow-400 text-black font-bold
                    text-[0.68rem] tracking-[0.2em] uppercase py-2.5
                    transition-colors duration-200"
                                >
                                    Add to Cart
                                </button>
                                <button
                                    aria-label="Add to wishlist"
                                    className="w-10 bg-zinc-900/80 border border-zinc-700 hover:border-gold
                    text-zinc-400 hover:text-gold flex items-center justify-center
                    transition-colors duration-200"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                        stroke="currentColor" strokeWidth="1.5">
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06
                      a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78
                      1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                                    </svg>
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Info */}
                <div className="pt-3 pb-1">
                    <p className="text-[0.65rem] tracking-[0.25em] uppercase text-gold/80 mb-0.5">
                        {product.brand}
                    </p>
                    <p className="text-sm text-white font-light leading-snug mb-1.5 group-hover:text-gold
            transition-colors duration-200 line-clamp-1">
                        {product.name}
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-1.5 mb-2">
                        <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <svg key={i} width="10" height="10" viewBox="0 0 24 24"
                                    fill={i < Math.round(product.rating) ? '#C9A84C' : 'none'}
                                    stroke={i < Math.round(product.rating) ? '#C9A84C' : '#444'}
                                    strokeWidth="1.5">
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02
                    12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                </svg>
                            ))}
                        </div>
                        <span className="text-[0.6rem] text-zinc-500">({product.reviewCount})</span>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-2">
                        <span className="text-base font-semibold text-gold">${product.price}</span>
                        {product.compareAt && (
                            <span className="text-xs text-zinc-500 line-through">${product.compareAt}</span>
                        )}
                    </div>

                    {/* Color dots */}
                    <div className="flex gap-1.5 mt-2" onClick={e => e.preventDefault()}>
                        {product.colors.map(c => (
                            <button
                                key={c}
                                onClick={() => setSelectedColor(c)}
                                aria-label={`Select color ${c}`}
                                className={`w-3.5 h-3.5 rounded-full border transition-all duration-150
                  ${selectedColor === c
                                        ? 'border-gold scale-125'
                                        : 'border-zinc-700 hover:border-zinc-500'}`}
                                style={{ background: c }}
                            />
                        ))}
                    </div>
                </div>
            </motion.article>
        </Link>
    );
}

// ─── Filter Panel ──────────────────────────────────────────────────────────────

function FilterPanel({
    filters,
    onChange,
    onReset,
    maxPrice,
}: {
    filters: FilterState;
    onChange: (f: Partial<FilterState>) => void;
    onReset: () => void;
    maxPrice: number;
}) {
    const toggleSize = (s: string) =>
        onChange({
            sizes: filters.sizes.includes(s)
                ? filters.sizes.filter(x => x !== s)
                : [...filters.sizes, s]
        });

    return (
        <aside className="space-y-6">

            {/* Active filters count */}
            <div className="flex items-center justify-between">
                <h3 className="text-[0.7rem] tracking-[0.3em] uppercase text-white">Filters</h3>
                <button
                    onClick={onReset}
                    className="text-[0.65rem] tracking-widest uppercase text-zinc-500
            hover:text-gold transition-colors duration-200"
                >
                    Reset
                </button>
            </div>

            {/* Price */}
            <div>
                <p className="text-[0.68rem] tracking-[0.2em] uppercase text-zinc-400 mb-3">
                    Price
                </p>
                <div className="space-y-2">
                    <input
                        type="range"
                        min={0}
                        max={maxPrice}
                        value={filters.maxPrice}
                        onChange={e => onChange({ maxPrice: Number(e.target.value) })}
                        className="w-full accent-gold"
                    />
                    <div className="flex justify-between text-xs text-zinc-500">
                        <span>$0</span>
                        <span className="text-gold font-semibold">${filters.maxPrice}</span>
                        <span>${maxPrice}</span>
                    </div>
                </div>
            </div>

            <div className="h-px bg-zinc-800" />

            {/* Sizes */}
            <div>
                <p className="text-[0.68rem] tracking-[0.2em] uppercase text-zinc-400 mb-3">
                    Size
                </p>
                <div className="flex flex-wrap gap-1.5">
                    {ALL_SIZES.map(s => (
                        <button
                            key={s}
                            onClick={() => toggleSize(s)}
                            className={`px-2.5 py-1 text-[0.65rem] tracking-wider uppercase border
                transition-colors duration-150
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
                    { key: 'inStock', label: 'In Stock Only' },
                    { key: 'onSale', label: 'On Sale' },
                ].map(opt => (
                    <label key={opt.key}
                        className="flex items-center gap-3 cursor-pointer group">
                        <div
                            onClick={() => onChange({ [opt.key]: !filters[opt.key as keyof FilterState] })}
                            className={`w-9 h-5 rounded-full transition-colors duration-200 relative shrink-0
                ${filters[opt.key as keyof FilterState] ? 'bg-gold' : 'bg-zinc-800'}`}
                        >
                            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white
                transition-transform duration-200 shadow
                ${filters[opt.key as keyof FilterState] ? 'translate-x-4' : 'translate-x-0.5'}`}
                            />
                        </div>
                        <span className="text-xs text-zinc-400 group-hover:text-white
              transition-colors duration-200 tracking-wide">
                            {opt.label}
                        </span>
                    </label>
                ))}
            </div>
        </aside>
    );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function CategoryPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const slug = (params.category as string) ?? 'women';
    const meta = CATEGORY_META[slug] ?? CATEGORY_META['women'];

    const [sort, setSort] = useState<SortKey>('featured');
    const [filterOpen, setFilterOpen] = useState(false);
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [filters, setFilters] = useState<FilterState>({
        sizes: [], colors: [], minPrice: 0, maxPrice: 500,
        inStock: false, onSale: false,
    });

    const headerRef = useRef<HTMLDivElement>(null);

    // Animate header on mount
    useEffect(() => {
        if (!headerRef.current) return;
        gsap.from(headerRef.current.children, {
            opacity: 0, y: 30, stagger: 0.1, duration: 0.7, ease: 'power3.out',
        });
    }, [slug]);

    // Filter & sort products
    const products = useMemo(() => {
        let list = MOCK_PRODUCTS.filter(p =>
            slug === 'new-arrivals' ? p.badge === 'New' : p.category === slug
        );

        if (filters.inStock) list = list.filter(p => p.stock > 0);
        if (filters.onSale) list = list.filter(p => p.badge === 'Sale');
        if (filters.sizes.length) list = list.filter(p => filters.sizes.some(s => p.sizes.includes(s)));
        list = list.filter(p => p.price <= filters.maxPrice);

        switch (sort) {
            case 'price-asc': return [...list].sort((a, b) => a.price - b.price);
            case 'price-desc': return [...list].sort((a, b) => b.price - a.price);
            case 'newest': return [...list].filter(p => p.badge === 'New').concat(list.filter(p => p.badge !== 'New'));
            case 'rating': return [...list].sort((a, b) => b.rating - a.rating);
            default: return list;
        }
    }, [slug, filters, sort]);

    const maxPrice = Math.max(...MOCK_PRODUCTS.map(p => p.price));
    const activeFilters = filters.sizes.length + (filters.inStock ? 1 : 0) + (filters.onSale ? 1 : 0);

    const resetFilters = () => setFilters({
        sizes: [], colors: [], minPrice: 0, maxPrice: 500, inStock: false, onSale: false,
    });

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#0A0A0A] pt-[60px]">

                {/* ── Category Hero Banner ── */}
                <div className={`relative h-48 md:h-64 bg-gradient-to-br ${meta.gradient}
          overflow-hidden`}>
                    <div className="absolute inset-0 opacity-[0.04]"
                        style={{ backgroundImage: 'repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 0,transparent 60px),repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 0,transparent 60px)' }}
                    />
                    <div
                        className="absolute inset-0 opacity-10"
                        style={{ background: `radial-gradient(ellipse at 70% 50%, ${meta.accent}, transparent 65%)` }}
                    />
                    <div ref={headerRef}
                        className="relative z-10 h-full flex flex-col justify-center px-6 md:px-12 max-w-7xl mx-auto">

                        {/* Breadcrumb */}
                        <nav aria-label="Breadcrumb" className="flex items-center gap-2 mb-3 opacity-0">
                            <Link href="/" className="text-[0.65rem] tracking-widest uppercase text-zinc-500
                hover:text-gold transition-colors duration-200">Home</Link>
                            <span className="text-zinc-700 text-xs">/</span>
                            <Link href="/shop" className="text-[0.65rem] tracking-widest uppercase text-zinc-500
                hover:text-gold transition-colors duration-200">Shop</Link>
                            <span className="text-zinc-700 text-xs">/</span>
                            <span className="text-[0.65rem] tracking-widest uppercase text-gold">{meta.label}</span>
                        </nav>

                        <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-light tracking-[0.15em]
              uppercase text-white opacity-0">
                            {meta.label}
                        </h1>
                        <p className="text-sm text-zinc-400 mt-1 opacity-0">{meta.description}</p>
                    </div>
                </div>

                {/* ── Toolbar ── */}
                <div className="sticky top-[60px] z-30 bg-[#0A0A0A]/95 backdrop-blur-sm
          border-b border-zinc-800/60 px-4 md:px-6">
                    <div className="max-w-7xl mx-auto h-12 flex items-center justify-between gap-4">

                        {/* Left — filter toggle + count */}
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setFilterOpen(o => !o)}
                                className={`flex items-center gap-2 text-[0.7rem] tracking-[0.2em] uppercase
                  transition-colors duration-200
                  ${filterOpen ? 'text-gold' : 'text-zinc-400 hover:text-white'}`}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                    stroke="currentColor" strokeWidth="1.5">
                                    <line x1="4" y1="6" x2="20" y2="6" />
                                    <line x1="8" y1="12" x2="20" y2="12" />
                                    <line x1="12" y1="18" x2="20" y2="18" />
                                </svg>
                                Filters
                                {activeFilters > 0 && (
                                    <span className="bg-gold text-black text-[0.6rem] font-bold
                    w-4 h-4 rounded-full flex items-center justify-center">
                                        {activeFilters}
                                    </span>
                                )}
                            </button>

                            <span className="text-zinc-600 text-xs hidden sm:block">
                                {products.length} results
                            </span>
                        </div>

                        {/* Right — sort + view toggle */}
                        <div className="flex items-center gap-3">
                            <select
                                value={sort}
                                onChange={e => setSort(e.target.value as SortKey)}
                                className="bg-transparent border border-zinc-800 text-zinc-400 text-[0.7rem]
                  tracking-wider uppercase py-1.5 px-3 outline-none focus:border-gold
                  transition-colors duration-200 cursor-pointer"
                            >
                                {SORT_OPTIONS.map(o => (
                                    <option key={o.value} value={o.value}
                                        className="bg-zinc-900">{o.label}</option>
                                ))}
                            </select>

                            {/* Grid / List toggle */}
                            <div className="hidden sm:flex border border-zinc-800">
                                {(['grid', 'list'] as const).map(v => (
                                    <button
                                        key={v}
                                        onClick={() => setView(v)}
                                        aria-label={`${v} view`}
                                        className={`p-2 transition-colors duration-150
                      ${view === v ? 'bg-zinc-800 text-gold' : 'text-zinc-600 hover:text-zinc-400'}`}
                                    >
                                        {v === 'grid' ? (
                                            <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
                                                <rect x="0" y="0" width="6" height="6" /><rect x="10" y="0" width="6" height="6" />
                                                <rect x="0" y="10" width="6" height="6" /><rect x="10" y="10" width="6" height="6" />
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

                {/* ── Main Content ── */}
                <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
                    <div className="flex gap-8">

                        {/* Filter sidebar — desktop */}
                        <AnimatePresence>
                            {filterOpen && (
                                <motion.div
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 220, opacity: 1 }}
                                    exit={{ width: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                                    className="hidden md:block shrink-0 overflow-hidden"
                                >
                                    <FilterPanel
                                        filters={filters}
                                        onChange={f => setFilters(prev => ({ ...prev, ...f }))}
                                        onReset={resetFilters}
                                        maxPrice={maxPrice}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Products */}
                        <div className="flex-1 min-w-0">
                            {products.length === 0 ? (
                                <div className="text-center py-24">
                                    <p className="text-zinc-500 text-sm tracking-widest uppercase mb-4">
                                        No products found
                                    </p>
                                    <button
                                        onClick={resetFilters}
                                        className="text-gold text-xs tracking-widest uppercase underline
                      underline-offset-4 hover:no-underline transition-all duration-200"
                                    >
                                        Clear Filters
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
                                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                                transition={{ type: 'tween', duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
                                className="fixed bottom-0 left-0 right-0 z-[160] bg-[#0D0D0D]
                  border-t border-zinc-800 p-6 max-h-[80vh] overflow-y-auto md:hidden"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-sm tracking-[0.3em] uppercase">Filters</h3>
                                    <button onClick={() => setFilterOpen(false)}
                                        className="text-zinc-400 hover:text-white">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="1.5">
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>
                                <FilterPanel
                                    filters={filters}
                                    onChange={f => setFilters(prev => ({ ...prev, ...f }))}
                                    onReset={resetFilters}
                                    maxPrice={maxPrice}
                                />
                                <button
                                    onClick={() => setFilterOpen(false)}
                                    className="w-full mt-6 bg-gold text-black font-bold text-[0.75rem]
                    tracking-[0.3em] uppercase py-3.5 transition-colors duration-200
                    hover:bg-yellow-400"
                                >
                                    Show {products.length} Results
                                </button>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

            </main>

            <Footer />
        </>
    );
}