'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CategoryGrid from '@/components/store/CategoryGrid';
import ProductCard from '@/components/store/ProductCard';
import ReviewsSection from '@/components/store/ReviewsSection';
import NewsletterSection from '@/components/store/NewsletterSection';
import MarqueeBar from '@/components/layout/MarqueeBar';

// Dynamically import the 3D hero to avoid SSR issues
const HeroScene = dynamic(() => import('@/components/3d/HeroScene'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-luxe-dark" />,
});

gsap.registerPlugin(ScrollTrigger);

// ─── Static data (replace with Prisma queries via server component or API) ───

const FEATURED_PRODUCTS = [
  {
    id: '1',
    name: 'Midnight Silk Dress',
    slug: 'midnight-silk-dress',
    brand: 'LUXE Women',
    price: 189,
    compareAt: null,
    badge: 'New' as const,
    category: 'Women',
    colors: ['#1A1A2E', '#C9A84C', '#8B3A2A'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: '/images/products/midnight-silk-dress.jpg',
    bgColor: '#0D0820',
  },
  {
    id: '2',
    name: 'Classic Linen Blazer',
    slug: 'classic-linen-blazer',
    brand: 'LUXE Men',
    price: 245,
    compareAt: 320,
    badge: 'Sale' as const,
    category: 'Men',
    colors: ['#2C2C2C', '#4A3A2A', '#1A2A3A'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    image: '/images/products/linen-blazer.jpg',
    bgColor: '#0A1A0A',
  },
  {
    id: '3',
    name: 'Teen Streetwear Set',
    slug: 'teen-streetwear-set',
    brand: 'LUXE Teens',
    price: 89,
    compareAt: null,
    badge: 'Hot' as const,
    category: 'Teen Boys',
    colors: ['#2A1A4A', '#FF6B35', '#1A1A1A'],
    sizes: ['XS', 'S', 'M', 'L'],
    image: '/images/products/teen-streetwear.jpg',
    bgColor: '#0A0A1A',
  },
  {
    id: '4',
    name: 'Girls Floral Collection',
    slug: 'girls-floral-collection',
    brand: 'LUXE Kids',
    price: 65,
    compareAt: 85,
    badge: 'Sale' as const,
    category: 'Girls',
    colors: ['#4A1A3A', '#C970A8', '#1A0A20'],
    sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'],
    image: '/images/products/girls-floral.jpg',
    bgColor: '#1A0A15',
  },
  {
    id: '5',
    name: 'Premium Denim Jacket',
    slug: 'premium-denim-jacket',
    brand: 'LUXE Men',
    price: 175,
    compareAt: null,
    badge: 'New' as const,
    category: 'Men',
    colors: ['#1A2A3A', '#3A5A7A', '#0A1015'],
    sizes: ['S', 'M', 'L', 'XL'],
    image: '/images/products/denim-jacket.jpg',
    bgColor: '#050A15',
  },
  {
    id: '6',
    name: 'Luxury Knit Sweater',
    slug: 'luxury-knit-sweater',
    brand: 'LUXE Women',
    price: 220,
    compareAt: 280,
    badge: 'Sale' as const,
    category: 'Women',
    colors: ['#3A1A1A', '#8B4A4A', '#F0E0D0'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: '/images/products/knit-sweater.jpg',
    bgColor: '#1A0A0A',
  },
  {
    id: '7',
    name: 'Boys Sport Collection',
    slug: 'boys-sport-collection',
    brand: 'LUXE Kids',
    price: 58,
    compareAt: null,
    badge: 'New' as const,
    category: 'Boys',
    colors: ['#1A3A1A', '#3A8A3A', '#FF6B35'],
    sizes: ['3-4Y', '5-6Y', '7-8Y', '9-10Y'],
    image: '/images/products/boys-sport.jpg',
    bgColor: '#0A150A',
  },
  {
    id: '8',
    name: 'Summer Linen Set',
    slug: 'summer-linen-set',
    brand: 'LUXE Women',
    price: 145,
    compareAt: null,
    badge: 'New' as const,
    category: 'Women',
    colors: ['#E8E0D0', '#C9A84C', '#8B6A2A'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    image: '/images/products/summer-linen.jpg',
    bgColor: '#1A1500',
  },
];

const BEST_SELLERS = FEATURED_PRODUCTS.slice(0, 4);

// ─── Hero Section ─────────────────────────────────────────────────────────────

function HeroSection() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const btnsRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });
      tl.from(tagRef.current, { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' })
        .from(titleRef.current?.children ?? [], {
          opacity: 0, y: 60, duration: 1, stagger: 0.15, ease: 'power3.out',
        }, '-=0.3')
        .from(subtitleRef.current, { opacity: 0, y: 20, duration: 0.7, ease: 'power3.out' }, '-=0.5')
        .from(btnsRef.current?.children ?? [], {
          opacity: 0, y: 20, duration: 0.6, stagger: 0.1, ease: 'power3.out',
        }, '-=0.4');
    });
    return () => ctx.revert();
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-luxe-dark">
      {/* 3D Background */}
      <HeroScene />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70 z-10" />

      {/* Content */}
      <div className="relative z-20 text-center px-4 max-w-4xl mx-auto">
        <p ref={tagRef} className="text-xs tracking-[0.4em] text-gold uppercase mb-4 opacity-0">
          New Collection 2025
        </p>

        <h1 ref={titleRef} className="text-[clamp(3rem,10vw,8rem)] font-light tracking-[0.1em] uppercase leading-none mb-6">
          <span className="block opacity-0">Fashion</span>
          <span className="block text-gold font-bold opacity-0">Redefined</span>
        </h1>

        <p ref={subtitleRef} className="text-[clamp(0.85rem,2vw,1rem)] text-zinc-400 tracking-[0.25em] uppercase mb-10 opacity-0">
          Luxury wear for the entire family
        </p>

        <div ref={btnsRef} className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/shop"
            className="bg-gold hover:bg-gold-light text-black font-bold text-xs tracking-[0.3em] uppercase
              px-10 py-4 transition-all duration-300 hover:-translate-y-1 opacity-0"
          >
            Explore Collection
          </Link>
          <Link
            href="/shop/new-arrivals"
            className="border border-white/30 hover:border-gold text-white hover:text-gold text-xs
              tracking-[0.3em] uppercase px-10 py-4 transition-all duration-300 hover:-translate-y-1 opacity-0"
          >
            New Arrivals
          </Link>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-bounce">
        <div className="w-px h-10 bg-gradient-to-b from-gold to-transparent" />
        <span className="text-[0.65rem] tracking-[0.3em] text-zinc-500 uppercase">Scroll</span>
      </div>
    </section>
  );
}

// ─── Promotional Banner ────────────────────────────────────────────────────────

function PromoBanner() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    gsap.from(ref.current.querySelectorAll('.promo-anim'), {
      opacity: 0, y: 40, duration: 0.8, stagger: 0.15, ease: 'power3.out',
      scrollTrigger: { trigger: ref.current, start: 'top 80%' },
    });
  }, []);

  return (
    <section
      ref={ref}
      className="relative py-24 px-4 bg-luxe-dark3 text-center overflow-hidden"
    >
      {/* Decorative lines */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg,#C9A84C 0,#C9A84C 1px,transparent 0,transparent 60px),repeating-linear-gradient(90deg,#C9A84C 0,#C9A84C 1px,transparent 0,transparent 60px)' }}
      />

      <div className="relative z-10 max-w-2xl mx-auto">
        <p className="promo-anim text-[0.7rem] tracking-[0.5em] text-gold uppercase mb-3">
          Limited Time Offer
        </p>
        <h2 className="promo-anim text-[clamp(2rem,6vw,4.5rem)] font-light tracking-[0.1em] uppercase mb-2">
          Summer Sale
        </h2>
        <p className="promo-anim text-[clamp(3.5rem,10vw,7rem)] font-black text-gold leading-none">
          40% OFF
        </p>
        <p className="promo-anim text-sm text-zinc-400 mt-3 mb-8">
          On selected collections — ends July 31, 2025
        </p>
        <Link
          href="/shop?sale=true"
          className="promo-anim inline-block bg-gold hover:bg-gold-light text-black font-bold
            text-xs tracking-[0.3em] uppercase px-10 py-4 transition-all duration-300 hover:-translate-y-1"
        >
          Shop the Sale
        </Link>
      </div>
    </section>
  );
}

// ─── Section Header ────────────────────────────────────────────────────────────

function SectionHeader({ tag, title }: { tag: string; title: string }) {
  return (
    <div className="text-center mb-12">
      <span className="block text-[0.7rem] tracking-[0.4em] text-gold uppercase mb-2">{tag}</span>
      <h2 className="text-[clamp(1.5rem,4vw,2.5rem)] font-light tracking-[0.15em] uppercase">{title}</h2>
    </div>
  );
}

// ─── Products Section ─────────────────────────────────────────────────────────

function ProductsSection({
  tag, title, products,
}: {
  tag: string; title: string; products: typeof FEATURED_PRODUCTS;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    gsap.from(ref.current.querySelectorAll('.product-reveal'), {
      opacity: 0, y: 50, duration: 0.7, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: ref.current, start: 'top 75%' },
    });
  }, []);

  return (
    <section ref={ref} className="py-20 px-4 bg-luxe-dark">
      <div className="max-w-7xl mx-auto">
        <SectionHeader tag={tag} title={title} />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map(product => (
            <div key={product.id} className="product-reveal">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
        <div className="text-center mt-12">
          <Link
            href="/shop"
            className="inline-block border border-white/20 hover:border-gold text-white hover:text-gold
              text-xs tracking-[0.3em] uppercase px-10 py-4 transition-all duration-300"
          >
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── Two-Column Banner ─────────────────────────────────────────────────────────

function SplitBanner() {
  const banners = [
    {
      label: 'Kids & Teens',
      title: 'Bold. Playful. Bright.',
      sub: 'New drops for boys & girls',
      href: '/shop/kids',
      bg: 'linear-gradient(135deg, #1A0A2E, #4A2A6A)',
      cta: 'Shop Kids',
    },
    {
      label: 'Men & Women',
      title: 'Effortless Luxury',
      sub: 'Summer 2025 collection',
      href: '/shop/adults',
      bg: 'linear-gradient(135deg, #0A1A0A, #1A3A1A)',
      cta: 'Shop Adults',
    },
  ];

  return (
    <section className="grid md:grid-cols-2 gap-px bg-zinc-900">
      {banners.map(b => (
        <motion.div
          key={b.label}
          whileHover={{ scale: 1.01 }}
          transition={{ duration: 0.4 }}
          className="relative overflow-hidden"
          style={{ background: b.bg, minHeight: 320 }}
        >
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: 'radial-gradient(circle at 30% 70%, #C9A84C 0%, transparent 60%)' }}
          />
          <div className="relative z-10 p-12 flex flex-col justify-end h-full min-h-[320px]">
            <p className="text-[0.65rem] tracking-[0.4em] text-gold uppercase mb-2">{b.label}</p>
            <h3 className="text-[clamp(1.5rem,4vw,2.5rem)] font-light tracking-[0.08em] uppercase mb-2">
              {b.title}
            </h3>
            <p className="text-sm text-zinc-400 mb-6">{b.sub}</p>
            <Link
              href={b.href}
              className="self-start bg-gold hover:bg-gold-light text-black font-bold
                text-xs tracking-[0.3em] uppercase px-8 py-3 transition-all duration-300"
            >
              {b.cta}
            </Link>
          </div>
        </motion.div>
      ))}
    </section>
  );
}

// ─── Page Component ────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        {/* 1. Hero */}
        <HeroSection />

        {/* 2. Marquee ticker */}
        <MarqueeBar
          items={[
            'New Arrivals', 'Free Shipping Over $150', 'Luxury Fashion',
            'Summer Collection 2025', 'MonCash Accepted', 'WhatsApp Orders',
          ]}
        />

        {/* 3. Shop by category */}
        <section className="py-20 px-4 bg-luxe-dark2">
          <div className="max-w-7xl mx-auto">
            <SectionHeader tag="Shop by Category" title="Find Your Style" />
            <CategoryGrid />
          </div>
        </section>

        {/* 4. New arrivals */}
        <ProductsSection
          tag="Curated Selection"
          title="New Arrivals"
          products={FEATURED_PRODUCTS}
        />

        {/* 5. Split promo banners */}
        <SplitBanner />

        {/* 6. Best sellers */}
        <ProductsSection
          tag="Most Loved"
          title="Best Sellers"
          products={BEST_SELLERS}
        />

        {/* 7. Summer sale banner */}
        <PromoBanner />

        {/* 8. Customer reviews */}
        <section className="py-20 px-4 bg-luxe-dark2">
          <div className="max-w-5xl mx-auto">
            <SectionHeader tag="Customer Love" title="What They Say" />
            <ReviewsSection />
          </div>
        </section>

        {/* 9. Newsletter */}
        <section className="py-20 px-4 bg-luxe-dark">
          <div className="max-w-xl mx-auto">
            <SectionHeader tag="Stay Updated" title="Join the Club" />
            <NewsletterSection />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}