import React, { useState } from 'react';
import { FlavorId, KOMBUCHA_PRODUCTS } from '../data/products';
import { StudioAssets } from '../three/studioRenderers';
import { CursorMode } from './CustomCursor';

interface OtherProductsSectionProps {
  selectedFlavor: FlavorId;
  portraits: StudioAssets['portraits'] | null;
  onSelectFlavor: (id: FlavorId) => void;
  onCursorModeChange: (mode: CursorMode) => void;
}

export const OtherProductsSection: React.FC<OtherProductsSectionProps> = ({
  selectedFlavor,
  portraits,
  onSelectFlavor,
  onCursorModeChange,
}) => {
  const [hoveredId, setHoveredId] = useState<FlavorId | null>(null);

  return (
    <section
      id="other-products"
      className="relative w-full py-24 md:py-32 px-6 md:px-14 bg-[#FAF8F1]"
    >
      <div className="max-w-[1260px] mx-auto">
        <h2
          className="font-editorial text-center uppercase text-[#C84A1E] leading-[0.88] tracking-[-0.02em] mb-14 md:mb-20"
          style={{
            fontSize: 'clamp(3rem, 7.8vw, 6.75rem)',
            fontWeight: 500,
            textWrap: 'balance',
          }}
        >
          <span className="block">THE OTHER</span>
          <span className="block">PRODUCTS</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-7">
          {KOMBUCHA_PRODUCTS.map((product) => {
            const isHovered = hoveredId === product.id;
            const isSelected = selectedFlavor === product.id;
            const portraitSrc = portraits?.[product.id];

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelectFlavor(product.id)}
                onPointerEnter={() => {
                  setHoveredId(product.id);
                  onCursorModeChange('discover');
                }}
                onPointerLeave={() => {
                  setHoveredId(null);
                  onCursorModeChange('default');
                }}
                style={{
                  backgroundColor: isHovered ? product.cardHoverBg : product.cardBg,
                  transform: isHovered
                    ? 'rotate(-2.8deg) scale(1.03)'
                    : 'rotate(0deg) scale(1)',
                }}
                className={`group relative aspect-[4/4.6] rounded-xl p-6 flex flex-col items-center justify-center transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C84A1E] ${
                  isSelected ? 'ring-1 ring-[#C84A1E]/40' : ''
                }`}
                aria-label={`Discover ${product.titleLines.join(' ')} Kombucha`}
              >
                {portraitSrc ? (
                  <img
                    src={portraitSrc}
                    alt={`SUNBREW ${product.shortName} Kombucha Bottle`}
                    referrerPolicy="no-referrer"
                    className="w-[78%] h-[82%] object-contain transition-transform duration-300 ease-out group-hover:scale-105 pointer-events-none"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center">
                    <span className="font-editorial text-2xl text-[#C84A1E]">
                      {product.shortName}
                    </span>
                  </div>
                )}

                <span className="mt-2 font-ui text-[11px] tracking-[0.18em] uppercase text-[#1C1917]/70 group-hover:text-[#1C1917] transition-colors tabular-nums">
                  {product.shortName} · €{product.price.toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
