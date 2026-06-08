'use client';

import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface MarqueeBarProps {
    /** Text items to display. A separator (✦) is auto-inserted between each. */
    items?: string[];
    /** Background color — defaults to gold (#C9A84C) */
    bgColor?: string;
    /** Text color — defaults to black */
    textColor?: string;
    /** Animation speed in seconds for one full loop. Default: 22 */
    speed?: number;
    /** Pause animation on hover. Default: true */
    pauseOnHover?: boolean;
}

// ─── Default items ─────────────────────────────────────────────────────────────

const DEFAULT_ITEMS = [
    'New Arrivals',
    'Free Shipping Over $150',
    'Luxury Fashion',
    'Summer Collection 2025',
    'MonCash Accepted',
    'WhatsApp Orders',
    'Kids • Teens • Men • Women',
    'Premium Quality',
];

// ─── Separator ─────────────────────────────────────────────────────────────────

function Separator() {
    return (
        <span
            aria-hidden="true"
            className="mx-6 opacity-50 text-xs"
            style={{ userSelect: 'none' }}
        >
            ✦
        </span>
    );
}

// ─── Single strip (duplicated for seamless loop) ───────────────────────────────

function Strip({ items, textColor }: { items: string[]; textColor: string }) {
    return (
        <span className="flex items-center shrink-0" aria-hidden="true" style={{ color: textColor }}>
            {items.map((item, i) => (
                <span key={i} className="flex items-center">
                    <span
                        className="text-[0.72rem] font-bold tracking-[0.3em] uppercase whitespace-nowrap"
                        style={{ userSelect: 'none' }}
                    >
                        {item}
                    </span>
                    <Separator />
                </span>
            ))}
        </span>
    );
}

// ─── MarqueeBar ────────────────────────────────────────────────────────────────

export default function MarqueeBar({
    items = DEFAULT_ITEMS,
    bgColor = '#C9A84C',
    textColor = '#0A0A0A',
    speed = 22,
    pauseOnHover = true,
}: MarqueeBarProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const tweenRef = useRef<gsap.core.Tween | null>(null);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        // GSAP infinite horizontal scroll
        // We render the strip twice; tween moves by exactly 50% (one copy width)
        tweenRef.current = gsap.to(track, {
            x: '-50%',
            duration: speed,
            ease: 'none',
            repeat: -1,
        });

        return () => { tweenRef.current?.kill(); };
    }, [speed]);

    const pause = () => tweenRef.current?.pause();
    const resume = () => tweenRef.current?.resume();

    return (
        <div
            role="marquee"
            aria-label="Promotional announcements"
            className="overflow-hidden py-2.5 select-none"
            style={{ background: bgColor }}
            onMouseEnter={pauseOnHover ? pause : undefined}
            onMouseLeave={pauseOnHover ? resume : undefined}
            onFocus={pauseOnHover ? pause : undefined}
            onBlur={pauseOnHover ? resume : undefined}
        >
            {/* Screenreader-only static text */}
            <span className="sr-only">
                {items.join(' — ')}
            </span>

            {/* Animated track — two copies for seamless loop */}
            <div
                ref={trackRef}
                className="flex will-change-transform"
                style={{ width: 'max-content' }}
            >
                <Strip items={items} textColor={textColor} />
                <Strip items={items} textColor={textColor} />
            </div>
        </div>
    );
}