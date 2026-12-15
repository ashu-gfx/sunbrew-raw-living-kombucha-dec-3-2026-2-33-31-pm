import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export type CursorMode = 'default' | 'discover' | 'drag';

interface CustomCursorProps {
  mode: CursorMode;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ mode }) => {
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = badgeRef.current;
    if (!el) return;

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.24, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.24, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX + 16);
      yTo(e.clientY + 16);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const visible = mode !== 'default';

  return (
    <div
      ref={badgeRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-50 pointer-events-none hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-white/95 text-[#1C1917] shadow-sm border border-[#1C1917]/10 transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {mode === 'drag' ? (
        <span className="text-[#C84A1E] text-[9px] leading-none">◆</span>
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-[#C84A1E] shrink-0" />
      )}
      <span className="font-ui text-[9px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap">
        {mode === 'drag' ? 'DRAG' : 'DISCOVER THE PRODUCT'}
      </span>
    </div>
  );
};
