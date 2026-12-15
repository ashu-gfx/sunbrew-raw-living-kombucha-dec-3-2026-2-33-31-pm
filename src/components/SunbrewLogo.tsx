import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface SunbrewLogoProps {
  cartCount: number;
  onOpenCart: () => void;
  onScrollTop: () => void;
}

export const SunbrewHeader: React.FC<SunbrewLogoProps> = ({
  cartCount,
  onOpenCart,
  onScrollTop,
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-6 md:px-10 pt-5 pb-3 flex items-start justify-between">
      {/* Left spacer / subtle quick navigation */}
      <nav
        aria-label="Primary sections"
        className="pointer-events-auto hidden md:flex items-center gap-6 pt-2 text-[12px] tracking-[0.14em] uppercase font-ui text-[#1C1917]/75"
      >
        <a
          href="#product-showcase"
          className="hover:text-[#C84A1E] transition-colors whitespace-nowrap shrink-0"
        >
          Flavors
        </a>
        <a
          href="#editorial-gallery"
          className="hover:text-[#C84A1E] transition-colors whitespace-nowrap shrink-0"
        >
          Craft
        </a>
        <a
          href="#other-products"
          className="hover:text-[#C84A1E] transition-colors whitespace-nowrap shrink-0"
        >
          Collection
        </a>
      </nav>

      {/* Center iconic Sunburst + SUNBREW wordmark */}
      <button
        type="button"
        onClick={onScrollTop}
        className="pointer-events-auto mx-auto md:mx-0 flex flex-col items-center group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84A1E] rounded-sm"
        aria-label="SUNBREW Home"
      >
        <svg
          width="52"
          height="28"
          viewBox="0 0 64 34"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        >
          {/* Half-sun center disc */}
          <path d="M21 29 A11 11 0 0 1 43 29 Z" fill="#C84A1E" />
          {/* Horizon baseline */}
          <line
            x1="8"
            y1="30"
            x2="56"
            y2="30"
            stroke="#C84A1E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* 11 alternating sunbeams */}
          {Array.from({ length: 11 }).map((_, idx) => {
            const angle = Math.PI + (idx / 10) * Math.PI;
            const rInner = 14.5;
            const rOuter = idx % 2 === 0 ? 25.5 : 21.5;
            const x1 = 32 + Math.cos(angle) * rInner;
            const y1 = 29 + Math.sin(angle) * rInner;
            const x2 = 32 + Math.cos(angle) * rOuter;
            const y2 = 29 + Math.sin(angle) * rOuter;
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#C84A1E"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        <span className="mt-1 font-editorial text-[14px] md:text-[15px] tracking-[0.22em] font-medium text-[#C84A1E] whitespace-nowrap shrink-0">
          SUNBREW
        </span>
      </button>

      {/* Right clean text bag trigger */}
      <div className="pointer-events-auto flex items-center pt-2">
        <button
          type="button"
          onClick={onOpenCart}
          className="inline-flex items-center gap-2 text-[12px] tracking-[0.14em] uppercase font-ui font-medium text-[#1C1917] hover:text-[#C84A1E] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C84A1E]"
        >
          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="tabular-nums">Bag ({cartCount})</span>
        </button>
      </div>
    </header>
  );
};
