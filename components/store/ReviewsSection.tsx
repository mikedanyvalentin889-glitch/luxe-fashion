'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ─── Types ─────────────────────────────────────────────────────────────────────

interface Review {
    id: string;
    name: string;
    location: string;
    avatar?: string;   // URL — falls back to initials
    initials: string;
    avatarBg: string;
    rating: number;   // 1-5
    text: string;
    product?: string;
    date: string;
    verified: boolean;
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const REVIEWS: Review[] = [
    {
        id: '1',
        name: 'Marie-Claire Dupont',
        location: 'Port-au-Prince',
        initials: 'MD',
        avatarBg: '#6B2A7A',
        rating: 5,
        text: 'La qualité est absolument incroyable. Ma fille a porté la collection florale à un anniversaire et tout le monde l\'a complimentée. Chaque détail est soigné — ça vaut vraiment chaque centime.',
        product: 'Girls Floral Collection',
        date: 'Mai 2025',
        verified: true,
    },
    {
        id: '2',
        name: 'Jean-Pierre Laurent',
        location: 'Pétion-Ville',
        initials: 'JL',
        avatarBg: '#1E4A6B',
        rating: 5,
        text: 'Livraison rapide et emballage premium. Le blazer en lin me va parfaitement et le tissu est exceptionnel. Le service client via WhatsApp est très réactif. C\'est devenu ma boutique préférée.',
        product: 'Classic Linen Blazer',
        date: 'Avril 2025',
        verified: true,
    },
    {
        id: '3',
        name: 'Sophia Marcelin',
        location: 'Cap-Haïtien',
        initials: 'SM',
        avatarBg: '#3A0A4A',
        rating: 5,
        text: 'Le paiement MonCash était très simple et les mises à jour via WhatsApp m\'ont tenu informée à chaque étape. Une expérience vraiment luxueuse du début à la fin.',
        product: 'Midnight Silk Dress',
        date: 'Juin 2025',
        verified: true,
    },
    {
        id: '4',
        name: 'David Exantus',
        location: 'Jacmel',
        initials: 'DE',
        avatarBg: '#2A5A2A',
        rating: 5,
        text: 'J\'ai commandé le set sportswear pour mon fils et il adore ! La coupe est moderne, les couleurs sont vives et le tissu respire bien. Je recommande fortement LUXE à toute ma famille.',
        product: 'Boys Sport Collection',
        date: 'Mai 2025',
        verified: true,
    },
    {
        id: '5',
        name: 'Nathalie Pierre',
        location: 'Delmas',
        initials: 'NP',
        avatarBg: '#6B2A1A',
        rating: 4,
        text: 'Très belle collection pour les ados. Mon fils porte le streetwear set tous les jours tellement il l\'aime. La qualité est au rendez-vous et le style est exactement ce qu\'il voulait.',
        product: 'Teen Streetwear Set',
        date: 'Juin 2025',
        verified: true,
    },
    {
        id: '6',
        name: 'Claudette Moreau',
        location: 'Gonaïves',
        initials: 'CM',
        avatarBg: '#4A3A00',
        rating: 5,
        text: 'Le pull en tricot de luxe est exactement comme sur les photos, encore plus beau en vrai. La laine est douce et chaude. J\'ai déjà recommandé LUXE à toutes mes amies.',
        product: 'Luxury Knit Sweater',
        date: 'Mars 2025',
        verified: true,
    },
];

// ─── Star Rating ───────────────────────────────────────────────────────────────

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
    return (
        <div className="flex items-center gap-0.5" aria-label={`${rating} étoiles sur 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
                <svg
                    key={i}
                    width={size} height={size}
                    viewBox="0 0 24 24"
                    fill={i < rating ? '#C9A84C' : 'none'}
                    stroke={i < rating ? '#C9A84C' : '#444'}
                    strokeWidth="1.5"
                >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
            ))}
        </div>
    );
}

// ─── Single Review Card ────────────────────────────────────────────────────────

function ReviewCard({ review, index }: { review: Review; index: number }) {
    return (
        <motion.article
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: index * 0.1, ease: [0.4, 0, 0.2, 1] }}
            className="bg-zinc-900 border border-zinc-800 hover:border-gold/30
        transition-colors duration-300 p-6 flex flex-col gap-4 h-full"
        >
            {/* Stars + verified */}
            <div className="flex items-center justify-between">
                <StarRating rating={review.rating} />
                {review.verified && (
                    <span className="text-[0.6rem] tracking-widest uppercase text-green-500 flex items-center gap-1">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2.5">
                            <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Verified
                    </span>
                )}
            </div>

            {/* Review text */}
            <blockquote className="text-sm text-zinc-400 leading-relaxed italic flex-1">
                "{review.text}"
            </blockquote>

            {/* Product tag */}
            {review.product && (
                <p className="text-[0.65rem] tracking-[0.2em] uppercase text-gold/70">
                    {review.product}
                </p>
            )}

            {/* Divider */}
            <div className="h-px bg-zinc-800" />

            {/* Reviewer info */}
            <div className="flex items-center gap-3">
                {review.avatar ? (
                    <img
                        src={review.avatar}
                        alt={review.name}
                        className="w-10 h-10 rounded-full object-cover border border-zinc-700"
                    />
                ) : (
                    <div
                        className="w-10 h-10 rounded-full flex items-center justify-center
              text-white text-sm font-bold shrink-0"
                        style={{ background: review.avatarBg }}
                        aria-hidden="true"
                    >
                        {review.initials}
                    </div>
                )}
                <div>
                    <p className="text-sm font-medium text-white leading-tight">{review.name}</p>
                    <p className="text-[0.72rem] text-zinc-500 mt-0.5">
                        {review.location} · {review.date}
                    </p>
                </div>
            </div>
        </motion.article>
    );
}

// ─── Stats Bar ─────────────────────────────────────────────────────────────────

function StatsBar() {
    const avg = (REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length).toFixed(1);

    const distribution = [5, 4, 3, 2, 1].map(star => ({
        star,
        count: REVIEWS.filter(r => r.rating === star).length,
        pct: Math.round((REVIEWS.filter(r => r.rating === star).length / REVIEWS.length) * 100),
    }));

    return (
        <div className="flex flex-col sm:flex-row items-center gap-8 mb-12
      bg-zinc-900 border border-zinc-800 p-6 md:p-8">

            {/* Average score */}
            <div className="text-center shrink-0">
                <p className="text-6xl font-light text-gold leading-none">{avg}</p>
                <StarRating rating={5} size={16} />
                <p className="text-xs text-zinc-500 mt-2 tracking-widest uppercase">
                    {REVIEWS.length} reviews
                </p>
            </div>

            <div className="w-px h-20 bg-zinc-800 hidden sm:block shrink-0" />

            {/* Distribution bars */}
            <div className="flex-1 w-full space-y-2">
                {distribution.map(d => (
                    <div key={d.star} className="flex items-center gap-3">
                        <span className="text-xs text-zinc-500 w-4 text-right shrink-0">{d.star}</span>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="#C9A84C" className="shrink-0">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <div className="flex-1 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-gold rounded-full"
                                initial={{ width: 0 }}
                                whileInView={{ width: `${d.pct}%` }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                            />
                        </div>
                        <span className="text-xs text-zinc-500 w-8 shrink-0">{d.pct}%</span>
                    </div>
                ))}
            </div>

            {/* CTA */}
            <div className="text-center shrink-0">
                <p className="text-xs text-zinc-500 tracking-widest uppercase mb-3">
                    Happy customer?
                </p>
                <button className="border border-gold/40 hover:border-gold text-gold
          text-[0.7rem] tracking-[0.2em] uppercase px-5 py-2.5
          transition-colors duration-200">
                    Write a Review
                </button>
            </div>
        </div>
    );
}

// ─── ReviewsSection ────────────────────────────────────────────────────────────

interface ReviewsSectionProps {
    reviews?: Review[];
    showStats?: boolean;
}

export default function ReviewsSection({
    reviews = REVIEWS,
    showStats = true,
}: ReviewsSectionProps) {
    const [visible, setVisible] = useState(3);
    const hasMore = visible < reviews.length;

    return (
        <div>
            {/* Rating summary */}
            {showStats && <StatsBar />}

            {/* Cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <AnimatePresence>
                    {reviews.slice(0, visible).map((r, i) => (
                        <ReviewCard key={r.id} review={r} index={i} />
                    ))}
                </AnimatePresence>
            </div>

            {/* Load more */}
            {hasMore && (
                <div className="text-center mt-10">
                    <button
                        onClick={() => setVisible(v => v + 3)}
                        className="border border-zinc-700 hover:border-gold text-zinc-400 hover:text-gold
              text-xs tracking-[0.25em] uppercase px-10 py-3.5
              transition-colors duration-200"
                    >
                        Load More Reviews
                    </button>
                </div>
            )}
        </div>
    );
}