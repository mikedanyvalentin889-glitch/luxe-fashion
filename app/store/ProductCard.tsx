'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '@/hooks/useCart';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface Product {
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
    rating?: number;
    reviewCount?: number;
}

interface ProductCardProps {
    product: Product;
    /** 'portrait' = 3:4 (default), 'square' = 1:1 */
    ratio?: 'portrait' | 'square';
    /** Show rating stars below the name */
    showRating?: boolean;
    /** Callback fired after item is added to cart */
    onAdded?: (product: Product) => void;
}

// ─── Star Rating ───────────────────────────────────────────────────────────────

function Stars({ rating }: { rating: number }) {
    return (
        <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
                <svg
                    key={i}
                    width="10" height="10"
                    viewBox="0 0 24 24"
                    fill={i < Math.round(rating) ? '#C9A84C' : 'none'}
                    stroke={i < Math.round(rating) ? '#C9A84C' : '#444'}
                    strokeWidth="1.5"
                >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
            ))}
        </div>
    );
}

// ─── Wishlist Button ───────────────────────────────────────────────────────────

function WishlistBtn() {
    const [wished, setWished] = useState(false);

    return (
        <button
            onClick={e => { e.preventDefault(); setWished(w => !w); }}
            aria-label="Add to wishlist"
            className="w-9 h-9 bg-black/60 backdrop-blur-sm border border-zinc-700
        hover:border-gold flex items-center justify-center
        transition-colors duration-200 shrink-0"
        >
            <svg
                width="14" height="14" viewBox="0 0 24 24"
                fill={wished ? '#C9A84C' : 'none'}
                stroke={wished ? '#C9A84C' : 'currentColor'}
                strokeWidth="1.5"
                className="text-zinc-300"
            >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06
          a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23
          l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
        </button>
    );
}

// ─── Add to Cart Toast ─────────────────────────────────────────────────────────

function AddedToast({ show }: { show: boolean }) {
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.25 }}
                    className="absolute inset-x-0 bottom-0 bg-green-500/90 backdrop-blur-sm
            flex items-center justify-center gap-2 py-2.5 z-20"
                >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                        stroke="white" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span className="text-white text-[0.68rem] font-bold tracking-[0.2em] uppercase">
                        Added to Cart
                    </span>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

// ─── ProductCard ───────────────────────────────────────────────────────────────

export default function ProductCard({
    product,
    ratio = 'portrait',
    showRating = true,
    onAdded,
}: ProductCardProps) {
    const [hovered, setHovered] = useState(false);
    const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? '#C9A84C');
    const [justAdded, setJustAdded] = useState(false);
    const { addItem } = useCartStore();

    const discount = product.compareAt
        ? Math.round((1 - product.price / product.compareAt) * 100)
        : null;

    const aspectClass = ratio === 'square' ? 'aspect-square' : 'aspect-[3/4]';

    // ── Handlers ────────────────────────────────────────────────────────────────

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            brand: product.brand,
            price: product.price,
            image: product.image,
            bgColor: product.bgColor,
            selectedColor,
            selectedSize: product.sizes[0] ?? 'M',
            qty: 1,
        });

        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1800);
        onAdded?.(product);
    };

    const handleColorSelect = (e: React.MouseEvent, color: string) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedColor(color);
    };

    // ── Badge ────────────────────────────────────────────────────────────────────

    const badgeContent =
        product.badge === 'Sale' && discount ? `-${discount}%` : product.badge;

    const badgeClass =
        product.badge === 'Sale'
            ? 'bg-red-500 text-white'
            : product.badge === 'Hot'
                ? 'bg-orange-500 text-white'
                : 'bg-zinc-900/90 text-white border border-zinc-700';

    // ── Render ───────────────────────────────────────────────────────────────────

    return (
        <Link
            href={`/product/${product.slug}`}
            className="block group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            aria-label={product.name}
        >
            <motion.article
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                onHoverStart={() => setHovered(true)}
                onHoverEnd={() => setHovered(false)}
            >
                {/* ── Image wrapper ── */}
                <div
                    className={`relative overflow-hidden ${aspectClass}`}
                    style={{ background: product.bgColor }}
                >
                    {/* Product image */}
                    {product.image ? (
                        <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw"
                            className="object-cover transition-transform duration-700
                ease-out group-hover:scale-105"
                        />
                    ) : (
                        /* Placeholder SVG silhouette */
                        <div className="absolute inset-0 flex items-center justify-center">
                            <svg
                                viewBox="0 0 60 80"
                                className="w-2/5 h-2/5 opacity-[0.18]"
                                fill="white"
                            >
                                <path d="M30 8Q22 16 18 26L8 72H52L42 26Q38 16 30 8Z" opacity=".7" />
                                <circle cx="30" cy="5" r="5" opacity=".5" />
                                <path d="M18 26Q30 32 42 26" stroke="white" strokeWidth="1"
                                    opacity=".3" fill="none" />
                            </svg>
                        </div>
                    )}

                    {/* Badge */}
                    {product.badge && (
                        <span
                            className={`absolute top-2.5 left-2.5 z-10 text-[0.6rem] font-bold
                tracking-[0.2em] uppercase px-2 py-0.5 ${badgeClass}`}
                        >
                            {badgeContent}
                        </span>
                    )}

                    {/* Wishlist — top right, always visible on mobile, hover on desktop */}
                    <div
                        className="absolute top-2.5 right-2.5 z-10
              opacity-100 sm:opacity-0 sm:group-hover:opacity-100
              transition-opacity duration-200"
                    >
                        <WishlistBtn />
                    </div>

                    {/* Quick-add overlay — appears on hover */}
                    <AnimatePresence>
                        {hovered && (
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 8 }}
                                transition={{ duration: 0.22 }}
                                className="absolute bottom-0 left-0 right-0 z-10
                  bg-gradient-to-t from-black/90 via-black/50 to-transparent
                  pt-8 pb-3 px-3 flex gap-2"
                                onClick={e => e.preventDefault()}
                            >
                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 bg-gold hover:bg-yellow-400 text-black font-bold
                    text-[0.66rem] tracking-[0.22em] uppercase py-2.5
                    transition-colors duration-150"
                                >
                                    Add to Cart
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* "Added" confirmation flash */}
                    <AddedToast show={justAdded} />
                </div>

                {/* ── Product Info ── */}
                <div className="pt-3 pb-1 px-0.5">

                    {/* Brand */}
                    <p className="text-[0.62rem] tracking-[0.28em] uppercase text-gold/80 mb-0.5">
                        {product.brand}
                    </p>

                    {/* Name */}
                    <p className="text-sm text-white font-light leading-snug
            group-hover:text-gold transition-colors duration-200 line-clamp-1">
                        {product.name}
                    </p>

                    {/* Stars */}
                    {showRating && product.rating != null && (
                        <div className="flex items-center gap-1.5 mt-1">
                            <Stars rating={product.rating} />
                            {product.reviewCount != null && (
                                <span className="text-[0.58rem] text-zinc-600">
                                    ({product.reviewCount})
                                </span>
                            )}
                        </div>
                    )}

                    {/* Price row */}
                    <div className="flex items-baseline gap-2 mt-1.5">
                        <span className="text-base font-semibold text-gold">
                            ${product.price}
                        </span>
                        {product.compareAt && (
                            <span className="text-xs text-zinc-500 line-through">
                                ${product.compareAt}
                            </span>
                        )}
                    </div>

                    {/* Color swatches */}
                    {product.colors.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                            {product.colors.map(color => (
                                <button
                                    key={color}
                                    onClick={e => handleColorSelect(e, color)}
                                    aria-label={`Select color ${color}`}
                                    title={color}
                                    className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150
                    ${selectedColor === color
                                            ? 'border-gold scale-125'
                                            : 'border-zinc-700 hover:border-zinc-400 hover:scale-110'
                                        }`}
                                    style={{ background: color }}
                                />
                            ))}
                        </div>
                    )}

                    {/* Size pills — show on hover (desktop) / always (mobile) */}
                    <AnimatePresence>
                        {(hovered || true) && product.sizes.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: hovered ? 1 : 0, height: hovered ? 'auto' : 0 }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {product.sizes.slice(0, 5).map(s => (
                                        <span
                                            key={s}
                                            className="text-[0.55rem] tracking-wider uppercase px-1.5 py-0.5
                        border border-zinc-800 text-zinc-600"
                                        >
                                            {s}
                                        </span>
                                    ))}
                                    {product.sizes.length > 5 && (
                                        <span className="text-[0.55rem] text-zinc-600 self-center">
                                            +{product.sizes.length - 5}
                                        </span>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.article>
        </Link>
    );
}