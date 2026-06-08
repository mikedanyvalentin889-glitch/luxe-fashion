'use client';

import { useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Category {
    label: string;
    slug: string;
    count: number;
    gradient: [string, string, string]; // [from, via, to]
    accent: string;
    /** Optional: path to a real image. Falls back to gradient + SVG icon. */
    image?: string;
    icon: React.ReactNode;
    /** Layout size in the grid: 'lg' spans 2 cols on md+ */
    size?: 'sm' | 'lg';
}

// ─── SVG Icons ─────────────────────────────────────────────────────────────────

const Icons = {
    dress: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <path d="M30 8 Q22 16 18 26 L8 72 H52 L42 26 Q38 16 30 8Z"
                fill="currentColor" opacity=".55" />
            <circle cx="30" cy="5" r="5" fill="currentColor" opacity=".4" />
            <path d="M18 26 Q30 32 42 26" stroke="currentColor" strokeWidth="1"
                opacity=".3" fill="none" />
        </svg>
    ),
    blazer: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <path d="M30 8 L48 22 L45 72 H15 L12 22Z" fill="currentColor" opacity=".5" />
            <path d="M30 8 L24 20 L30 28 L36 20Z" fill="currentColor" opacity=".35" />
            <path d="M12 22 L4 18 L6 52 L12 48Z" fill="currentColor" opacity=".45" />
            <path d="M48 22 L56 18 L54 52 L48 48Z" fill="currentColor" opacity=".45" />
            <circle cx="30" cy="4" r="5" fill="currentColor" opacity=".4" />
        </svg>
    ),
    hoodie: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <path d="M30 10 Q18 14 14 24 L10 72 H50 L46 24 Q42 14 30 10Z"
                fill="currentColor" opacity=".5" />
            <path d="M14 24 L4 20 L5 54 L14 48Z" fill="currentColor" opacity=".45" />
            <path d="M46 24 L56 20 L55 54 L46 48Z" fill="currentColor" opacity=".45" />
            <path d="M22 10 Q30 16 38 10 Q34 4 30 4 Q26 4 22 10Z"
                fill="currentColor" opacity=".35" />
            <circle cx="30" cy="3" r="3" fill="currentColor" opacity=".35" />
        </svg>
    ),
    tshirt: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <path d="M30 10 L48 18 L42 30 L46 72 H14 L18 30 L12 18Z"
                fill="currentColor" opacity=".5" />
            <circle cx="30" cy="6" r="5" fill="currentColor" opacity=".4" />
        </svg>
    ),
    floral: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <path d="M30 10 Q22 18 20 30 L16 72 H44 L40 30 Q38 18 30 10Z"
                fill="currentColor" opacity=".55" />
            <circle cx="24" cy="42" r="4" fill="currentColor" opacity=".35" />
            <circle cx="36" cy="52" r="3" fill="currentColor" opacity=".35" />
            <circle cx="28" cy="58" r="3.5" fill="currentColor" opacity=".35" />
            <circle cx="30" cy="6" r="5" fill="currentColor" opacity=".4" />
        </svg>
    ),
    sport: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <rect x="16" y="8" width="28" height="30" rx="6" fill="currentColor" opacity=".5" />
            <rect x="12" y="44" width="14" height="30" rx="4" fill="currentColor" opacity=".45" />
            <rect x="34" y="44" width="14" height="30" rx="4" fill="currentColor" opacity=".45" />
            <circle cx="30" cy="4" r="5" fill="currentColor" opacity=".4" />
        </svg>
    ),
    star: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <path d="M30 6 L36 22 H54 L40 32 L46 50 L30 40 L14 50 L20 32 L6 22 H24Z"
                fill="currentColor" opacity=".5" />
            <rect x="20" y="54" width="20" height="18" rx="3" fill="currentColor" opacity=".4" />
        </svg>
    ),
    lightning: (
        <svg viewBox="0 0 60 80" fill="none" className="w-full h-full">
            <path d="M36 4 L14 42 H28 L24 76 L46 34 H32Z"
                fill="currentColor" opacity=".55" />
        </svg>
    ),
};

// ─── Categories Data ───────────────────────────────────────────────────────────

const CATEGORIES: Category[] = [
    {
        label: 'Women',
        slug: 'women',
        count: 142,
        gradient: ['#2D0A3F', '#6B2A7A', '#1A0525'],
        accent: '#C970A8',
        icon: Icons.dress,
        size: 'lg',
    },
    {
        label: 'Men',
        slug: 'men',
        count: 98,
        gradient: ['#0A1A2E', '#1E4A6B', '#050D18'],
        accent: '#4A9FCC',
        icon: Icons.blazer,
        size: 'lg',
    },
    {
        label: 'Teen Girls',
        slug: 'teen-girls',
        count: 76,
        gradient: ['#3A0A4A', '#8B3A9B', '#1E0525'],
        accent: '#D966CC',
        icon: Icons.hoodie,
    },
    {
        label: 'Teen Boys',
        slug: 'teen-boys',
        count: 64,
        gradient: ['#0A1A3A', '#2A4A8A', '#050A1A'],
        accent: '#5580DD',
        icon: Icons.tshirt,
    },
    {
        label: 'Girls',
        slug: 'girls',
        count: 88,
        gradient: ['#3A0A2A', '#8B3A6A', '#1E050F'],
        accent: '#E870A0',
        icon: Icons.floral,
    },
    {
        label: 'Boys',
        slug: 'boys',
        count: 72,
        gradient: ['#0A1E0A', '#2A5A2A', '#050F05'],
        accent: '#55AA55',
        icon: Icons.tshirt,
    },
    {
        label: 'Sportswear',
        slug: 'sportswear',
        count: 56,
        gradient: ['#2A0A0A', '#6B2A1A', '#150505'],
        accent: '#FF6B35',
        icon: Icons.sport,
    },
    {
        label: 'New Arrivals',
        slug: 'new-arrivals',
        count: 34,
        gradient: ['#1A1500', '#4A3A00', '#0D0A00'],
        accent: '#C9A84C',
        icon: Icons.star,
    },
];

// ─── Single Category Card ──────────────────────────────────────────────────────

interface CardProps {
    category: Category;
    index: number;
}

function CategoryCard({ category, index }: CardProps) {
    const { label, slug, count, gradient, accent, icon, image } = category;

    return (
        <Link href={`/shop/${slug}`} className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold">
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: index * 0.07, ease: [0.4, 0, 0.2, 1] }}
                className="relative overflow-hidden cursor-pointer group h-full min-h-[260px]"
            >
                {/* Background — real image or gradient */}
                {image ? (
                    <img
                        src={image}
                        alt={label}
                        className="absolute inset-0 w-full h-full object-cover
              transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                ) : (
                    <div
                        className="absolute inset-0 transition-transform duration-700 ease-out
              group-hover:scale-110"
                        style={{
                            background: `linear-gradient(135deg, ${gradient[0]}, ${gradient[1]}, ${gradient[2]})`,
                        }}
                    />
                )}

                {/* Noise texture overlay */}
                <div
                    className="absolute inset-0 opacity-[0.03] pointer-events-none"
                    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }}
                />

                {/* Gradient overlay — always on */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Hover glow */}
                <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-20
            transition-opacity duration-500 pointer-events-none"
                    style={{ background: `radial-gradient(circle at 50% 80%, ${accent}, transparent 70%)` }}
                />

                {/* SVG icon — centered, colored with accent */}
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%]
            w-20 h-24 opacity-30 group-hover:opacity-50 transition-opacity duration-500
            pointer-events-none"
                    style={{ color: accent }}
                >
                    {icon}
                </div>

                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-end p-5 z-10">
                    {/* Count badge */}
                    <span
                        className="self-start text-[0.6rem] tracking-[0.25em] uppercase font-bold
              px-2.5 py-1 mb-3 rounded-sm opacity-0 group-hover:opacity-100
              transition-all duration-300 translate-y-2 group-hover:translate-y-0"
                        style={{ background: `${accent}22`, color: accent, border: `1px solid ${accent}44` }}
                    >
                        {count} items
                    </span>

                    <div className="flex items-end justify-between">
                        <div>
                            <h3 className="text-white text-[clamp(1rem,2.5vw,1.3rem)] font-light
                tracking-[0.15em] uppercase leading-tight">
                                {label}
                            </h3>
                            <div
                                className="mt-1.5 h-px w-0 group-hover:w-10 transition-all duration-500"
                                style={{ background: accent }}
                            />
                        </div>

                        {/* Arrow */}
                        <div
                            className="w-9 h-9 border flex items-center justify-center
                opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0
                transition-all duration-300"
                            style={{ borderColor: `${accent}66`, color: accent }}
                            aria-hidden="true"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="2">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </div>
                    </div>
                </div>
            </motion.div>
        </Link>
    );
}

// ─── CategoryGrid ──────────────────────────────────────────────────────────────

interface CategoryGridProps {
    /** Override default categories (e.g. fetched from DB) */
    categories?: Category[];
}

export default function CategoryGrid({ categories = CATEGORIES }: CategoryGridProps) {
    const gridRef = useRef<HTMLDivElement>(null);

    // GSAP stagger fallback (for browsers without IntersectionObserver)
    useEffect(() => {
        if (!gridRef.current) return;
        const cards = gridRef.current.querySelectorAll('.cat-card');
        gsap.from(cards, {
            opacity: 0,
            y: 50,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: gridRef.current,
                start: 'top 80%',
                once: true,
            },
        });
    }, []);

    return (
        <div
            ref={gridRef}
            className="
        grid gap-px bg-zinc-900
        grid-cols-2
        sm:grid-cols-2
        md:grid-cols-4
        lg:grid-cols-4
      "
        >
            {categories.map((cat, i) => (
                <div
                    key={cat.slug}
                    className={`cat-card ${
                        // Women & Men span 2 cols on md+, making them larger feature cards
                        cat.size === 'lg'
                            ? 'md:col-span-2 md:row-span-2'
                            : ''
                        }`}
                >
                    <CategoryCard category={cat} index={i} />
                </div>
            ))}
        </div>
    );
}