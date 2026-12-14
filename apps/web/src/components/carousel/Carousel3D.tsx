import { motion, useMotionValue, useTransform } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Carousel3DProps<T> {
  items: T[];
  getKey: (item: T) => string;
  /** `active` is true for the card in the center. */
  renderItem: (item: T, active: boolean) => ReactNode;
  cardWidth?: number;
  height?: number;
  /** Gap between card centers, in px. */
  spacing?: number;
  autoPlayMs?: number;
  label: string;
}

/**
 * Cover-flow carousel: the active card sits in front, neighbours tilt back in 3D.
 * Swipe/drag, arrow keys, the arrow buttons, dots or clicking a side card all navigate.
 */
export function Carousel3D<T>({
  items,
  getKey,
  renderItem,
  cardWidth = 320,
  height = 420,
  spacing = 230,
  autoPlayMs = 5000,
  label,
}: Carousel3DProps<T>) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  const go = useCallback((delta: number) => setIndex((i) => (((i + delta) % n) + n) % n), [n]);

  // Keep the index valid if items are added/removed.
  useEffect(() => {
    if (index >= n && n > 0) setIndex(0);
  }, [n, index]);

  // Autoplay progress, 0 → 1. Pausing freezes it where it is (like a video
  // scrubber) and resuming continues from that point instead of restarting.
  const progress = useMotionValue(0);
  const barWidth = useTransform(progress, (p) => `${p * 100}%`);

  // Any slide change, manual or automatic, starts the timer over.
  useEffect(() => {
    progress.set(0);
  }, [index, progress]);

  useEffect(() => {
    if (paused || n < 2 || !autoPlayMs) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const next = progress.get() + (now - last) / autoPlayMs;
      last = now;
      if (next >= 1) {
        progress.set(0);
        go(1);
      } else {
        progress.set(next);
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [paused, n, autoPlayMs, go, progress]);

  if (n === 0) return null;

  /** Shortest signed distance from the active index, so the carousel loops. */
  const offsetOf = (i: number) => {
    let d = i - index;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      className="relative select-none outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/40 rounded-2xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
    >
      <motion.div
        className="relative mx-auto w-full overflow-hidden"
        style={{ height, perspective: 1400, touchAction: 'pan-y' }}
        onPanEnd={(_, info) => {
          if (info.offset.x < -50 || info.velocity.x < -400) go(1);
          else if (info.offset.x > 50 || info.velocity.x > 400) go(-1);
        }}
      >
        {items.map((item, i) => {
          const d = offsetOf(i);
          const abs = Math.abs(d);
          const visible = abs <= 2;
          return (
            <motion.div
              key={getKey(item)}
              className="absolute top-1/2 left-1/2"
              style={{ width: cardWidth, marginLeft: -cardWidth / 2, transformStyle: 'preserve-3d', zIndex: 10 - abs }}
              initial={false}
              animate={{
                x: d * spacing,
                y: '-50%',
                rotateY: Math.max(-50, Math.min(50, d * -32)),
                scale: 1 - Math.min(abs, 3) * 0.14,
                opacity: visible ? 1 - abs * 0.3 : 0,
                filter: `blur(${abs === 0 ? 0 : abs * 1.5}px) brightness(${1 - abs * 0.18})`,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 28, mass: 0.9 }}
              onClick={() => d !== 0 && go(d)}
              aria-hidden={d !== 0}
            >
              <div className={cn(d !== 0 && 'cursor-pointer', !visible && 'pointer-events-none')}>{renderItem(item, d === 0)}</div>
            </motion.div>
          );
        })}
      </motion.div>

      {n > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button type="button" aria-label="Previous" onClick={() => go(-1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:scale-105 hover:bg-white/10">
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-1.5">
            {items.map((item, i) => (
              <button
                key={getKey(item)}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className="relative h-2 rounded-full bg-white/15 transition-all duration-300"
                style={{ width: i === index ? 28 : 8 }}
              >
                {i === index && (
                  <motion.span
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300"
                    style={{ width: autoPlayMs ? barWidth : '100%' }}
                  />
                )}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Next" onClick={() => go(1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:scale-105 hover:bg-white/10">
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
