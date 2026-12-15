import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FlavorId, HERO_CAROUSEL_ORDER } from './data/products';
import { StudioAssets, generateStudioAssets } from './three/studioRenderers';
import { SunbrewHeader } from './components/SunbrewLogo';
import { CustomCursor, CursorMode } from './components/CustomCursor';
import { HeroSection } from './components/HeroSection';
import { ProductShowcaseSection } from './components/ProductShowcaseSection';
import { EditorialGallerySection } from './components/EditorialGallerySection';
import { OtherProductsSection } from './components/OtherProductsSection';
import { CartDrawer, CartItem } from './components/CartDrawer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  // Video starts with Hibiscus centered in Hero (00:00) and Lemon & Honey showcased on scroll (00:02)
  const [selectedFlavor, setSelectedFlavor] = useState<FlavorId>('lemon');
  const [cursorMode, setCursorMode] = useState<CursorMode>('default');
  const [studioAssets, setStudioAssets] = useState<StudioAssets | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const lenisRef = useRef<Lenis | null>(null);

  // Smooth scrolling via Lenis synced with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Generate Three.js studio product portraits & editorial gallery stills once on mount
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const assets = generateStudioAssets();
      setStudioAssets(assets);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const scrollToTarget = useCallback((selectorOrTop: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(selectorOrTop, { duration: 1.1 });
    } else if (typeof selectorOrTop === 'number') {
      window.scrollTo({ top: selectorOrTop, behavior: 'smooth' });
    } else {
      document.querySelector(selectorOrTop)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleSelectFlavor = useCallback(
    (flavor: FlavorId, shouldScroll = false) => {
      setSelectedFlavor(flavor);
      if (shouldScroll) {
        scrollToTarget('#product-showcase');
      }
    },
    [scrollToTarget]
  );

  const handleAddToCart = useCallback((flavorId: FlavorId) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.flavorId === flavorId);
      if (existing) {
        return prev.map((i) =>
          i.flavorId === flavorId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { flavorId, quantity: 1 }];
    });
    setCartOpen(true);
  }, []);

  const handleUpdateQty = useCallback((flavorId: FlavorId, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.flavorId === flavorId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const handleAddTastingPack = useCallback(() => {
    setCartItems((prev) => {
      const next = [...prev];
      for (const id of HERO_CAROUSEL_ORDER) {
        if (!next.some((i) => i.flavorId === id)) {
          next.push({ flavorId: id, quantity: 1 });
        }
      }
      return next;
    });
  }, []);

  const totalBagCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF8F1] text-[#1C1917]">
      <CustomCursor mode={cursorMode} />

      <SunbrewHeader
        cartCount={totalBagCount}
        onOpenCart={() => setCartOpen(true)}
        onScrollTop={() => scrollToTarget(0)}
      />

      <main>
        <HeroSection
          selectedFlavor={selectedFlavor}
          onSelectFlavor={handleSelectFlavor}
          onCursorModeChange={setCursorMode}
          onScrollToDiscover={() => scrollToTarget('#product-showcase')}
        />

        <ProductShowcaseSection
          selectedFlavor={selectedFlavor}
          onSelectFlavor={(id) => handleSelectFlavor(id, false)}
          onAddToCart={handleAddToCart}
        />

        <EditorialGallerySection
          galleryImages={studioAssets?.galleryImages ?? null}
          onCursorModeChange={setCursorMode}
        />

        <OtherProductsSection
          selectedFlavor={selectedFlavor}
          portraits={studioAssets?.portraits ?? null}
          onSelectFlavor={(id) => handleSelectFlavor(id, true)}
          onCursorModeChange={setCursorMode}
        />
      </main>

      <footer className="border-t border-[#1C1917]/10 bg-[#FAF8F1] px-6 md:px-14 py-10">
        <div className="max-w-[1260px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] font-ui tracking-[0.14em] uppercase text-[#1C1917]/65">
          <span>SUNBREW · Lisbon, Portugal</span>
          <span>Raw Living Kombucha</span>
          <button
            type="button"
            onClick={() => scrollToTarget(0)}
            className="hover:text-[#C84A1E] transition-colors cursor-pointer"
          >
            Back to Top
          </button>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        portraits={studioAssets?.portraits ?? null}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onAddTastingPack={handleAddTastingPack}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
