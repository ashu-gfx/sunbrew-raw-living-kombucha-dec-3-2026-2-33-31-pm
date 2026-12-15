import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { StudioAssets } from '../three/studioRenderers';
import { CursorMode } from './CustomCursor';

interface EditorialGallerySectionProps {
  galleryImages: StudioAssets['galleryImages'] | null;
  onCursorModeChange: (mode: CursorMode) => void;
}

interface GallerySlide {
  key: keyof StudioAssets['galleryImages'];
  title: string;
  caption: string;
  fallbackBg: string;
}

const SLIDES: GallerySlide[] = [
  {
    key: 'hibiscus',
    title: 'Hibiscus & Rosehip',
    caption: 'Whole crimson calyces steeped in afternoon Lisbon warmth.',
    fallbackBg: 'linear-gradient(135deg, #D98B56 0%, #874728 100%)',
  },
  {
    key: 'orange',
    title: 'Sunset Valencia Orange',
    caption: 'Fragrant citrus zest & neroli blossom slow-fermented in oak.',
    fallbackBg: 'linear-gradient(135deg, #E5A962 0%, #9E5929 100%)',
  },
  {
    key: 'ginger',
    title: 'Cold-Pressed Ginger',
    caption: 'Raw organic rhizomes pressed fresh each morning for brisk fizz.',
    fallbackBg: 'linear-gradient(135deg, #DFBE7B 0%, #8D6A35 100%)',
  },
  {
    key: 'lineup',
    title: 'The Complete Collection',
    caption: 'Four raw living ferments crafted on the Atlantic coast.',
    fallbackBg: 'linear-gradient(135deg, #E8B14C 0%, #5B6834 100%)',
  },
];

export const EditorialGallerySection: React.FC<EditorialGallerySectionProps> = ({
  galleryImages,
  onCursorModeChange,
}) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const xPosRef = useRef<number>(0);
  const maxOffsetRef = useRef<number>(0);
  const [isDragging, setIsDragging] = useState(false);

  const clampX = (val: number) => Math.max(-maxOffsetRef.current, Math.min(0, val));

  useEffect(() => {
    const updateBounds = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const overflow = Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth + 64);
      maxOffsetRef.current = overflow;
      xPosRef.current = clampX(xPosRef.current);
      gsap.set(trackRef.current, { x: xPosRef.current });
    };
    updateBounds();
    window.addEventListener('resize', updateBounds);
    return () => window.removeEventListener('resize', updateBounds);
  }, [galleryImages]);

  useEffect(() => {
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return;

    let dragging = false;
    let startX = 0;
    let startOffset = 0;
    let lastX = 0;
    let velocity = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      setIsDragging(true);
      startX = e.clientX;
      lastX = e.clientX;
      startOffset = xPosRef.current;
      velocity = 0;
      gsap.killTweensOf(track);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      velocity = e.clientX - lastX;
      lastX = e.clientX;
      xPosRef.current = clampX(startOffset + dx);
      gsap.set(track, { x: xPosRef.current });
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      setIsDragging(false);
      // Smooth inertia glide after releasing drag
      const projected = clampX(xPosRef.current + velocity * 10);
      xPosRef.current = projected;
      gsap.to(track, {
        x: projected,
        duration: 0.75,
        ease: 'power3.out',
      });
    };

    vp.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    return () => {
      vp.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const nudgeTrack = (dir: -1 | 1) => {
    if (!trackRef.current) return;
    const step = 460;
    const target = clampX(xPosRef.current - dir * step);
    xPosRef.current = target;
    gsap.to(trackRef.current, {
      x: target,
      duration: 0.7,
      ease: 'power3.out',
    });
  };

  return (
    <section
      id="editorial-gallery"
      className="relative w-full py-20 md:py-28 bg-[#FAF8F1] overflow-hidden select-none"
    >
      <div
        ref={viewportRef}
        onPointerEnter={() => onCursorModeChange('drag')}
        onPointerLeave={() => onCursorModeChange('default')}
        className={`w-full overflow-hidden pl-6 md:pl-16 pr-6 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          ref={trackRef}
          className="flex items-stretch gap-7 md:gap-9 w-max will-change-transform"
        >
          {SLIDES.map((slide) => {
            const imgSrc = galleryImages?.[slide.key];
            return (
              <figure
                key={slide.key}
                className="group relative w-[82vw] sm:w-[68vw] md:w-[64vw] lg:w-[54vw] max-w-[820px] aspect-[3/2] rounded-2xl overflow-hidden shrink-0 shadow-sm"
                style={{ background: slide.fallbackBg }}
              >
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={`${slide.title} — ${slide.caption}`}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-10 text-[#FAF8F1]">
                    <span className="font-editorial text-2xl">{slide.title}</span>
                  </div>
                )}

                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-6 md:p-8 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-[#FAF8F1]">
                  <p className="font-editorial text-xl md:text-2xl">{slide.title}</p>
                  <p className="font-ui text-xs md:text-sm text-[#FAF8F1]/85 mt-1">
                    {slide.caption}
                  </p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Subtle accessible navigation controls beneath gallery */}
      <div className="max-w-[1320px] mx-auto px-6 md:px-16 mt-6 flex items-center justify-between text-[#1C1917]/65">
        <span className="font-ui text-[11px] tracking-[0.18em] uppercase">
          Drag to explore the craft
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nudgeTrack(-1)}
            aria-label="Scroll gallery left"
            className="p-2 rounded-full border border-[#1C1917]/15 hover:border-[#C84A1E] hover:text-[#C84A1E] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => nudgeTrack(1)}
            aria-label="Scroll gallery right"
            className="p-2 rounded-full border border-[#1C1917]/15 hover:border-[#C84A1E] hover:text-[#C84A1E] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
