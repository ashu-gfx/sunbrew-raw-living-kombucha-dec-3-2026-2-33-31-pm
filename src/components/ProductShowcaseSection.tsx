import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FlavorId, KOMBUCHA_PRODUCTS, getProductById } from '../data/products';
import { buildSwingTopBottle } from '../three/bottleBuilder';
import { createStudioEnvironment, detectSoftwareGl, disposeObject3D } from '../three/glUtils';

gsap.registerPlugin(ScrollTrigger);

interface ProductShowcaseSectionProps {
  selectedFlavor: FlavorId;
  onSelectFlavor: (id: FlavorId) => void;
  onAddToCart: (id: FlavorId) => void;
}

export const ProductShowcaseSection: React.FC<ProductShowcaseSectionProps> = ({
  selectedFlavor,
  onSelectFlavor,
  onAddToCart,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const scrollProgressRef = useRef<number>(0);
  const dragYawRef = useRef<number>(0);
  const activeFlavorRef = useRef<FlavorId>(selectedFlavor);

  const product = getProductById(selectedFlavor);

  // Smooth text reveal when switching flavor
  useEffect(() => {
    activeFlavorRef.current = selectedFlavor;
    if (titleRef.current) {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }
      );
    }
  }, [selectedFlavor]);

  // GSAP ScrollTrigger driving the 00:02 -> 00:03 bottle rise & tilt
  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          if (descRef.current) {
            // Reveal tasting copy cleanly during second half of scroll (matching 00:03)
            const reveal = THREE.MathUtils.smoothstep(self.progress, 0.25, 0.62);
            descRef.current.style.opacity = String(reveal);
            descRef.current.style.transform = `translateY(${(1 - reveal) * 24}px)`;
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Three.js Showcase Bottle Canvas (updates mesh cleanly when selectedFlavor changes)
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = mountEl.clientWidth || window.innerWidth;
    const height = mountEl.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 40);
    camera.position.set(0, 0.1, 7.6);
    camera.lookAt(0, 0, 0);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 2.35);
    keyLight.position.set(4.2, 6, 5.5);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xfffcf5, 0x876341, 1.0);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffe0a3, 1.5);
    rimLight.position.set(-4.5, 4, -4);
    scene.add(rimLight);

    const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    let currentBuiltFlavor: FlavorId = activeFlavorRef.current;
    let bottleGroup = buildSwingTopBottle({
      flavorId: currentBuiltFlavor,
      isSoftwareGl,
      maxAnisotropy: maxAniso,
      withBubbles: true,
    });
    scene.add(bottleGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Allow subtle interactive 360° drag spin on the detail bottle
    let dragging = false;
    let prevX = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      dragYawRef.current += dx * 0.0085;
    };
    const onUp = () => {
      dragging = false;
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!mountEl) return;
      const w = mountEl.clientWidth || window.innerWidth;
      const h = mountEl.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    let smoothY = -1.25;
    let smoothTiltZ = 0;
    let smoothYawY = 0;
    let smoothScale = 1.08;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      // Hot-swap bottle geometry if flavor changed
      if (activeFlavorRef.current !== currentBuiltFlavor) {
        scene.remove(bottleGroup);
        disposeObject3D(bottleGroup);
        currentBuiltFlavor = activeFlavorRef.current;
        bottleGroup = buildSwingTopBottle({
          flavorId: currentBuiltFlavor,
          isSoftwareGl,
          maxAnisotropy: maxAniso,
          withBubbles: true,
        });
        scene.add(bottleGroup);
        dragYawRef.current = 0;
      }

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += delta;

      const p = scrollProgressRef.current;
      // Frame 00:02 (p ~ 0): bottle enters upright below title (y ~ -1.35)
      // Frame 00:03 (p ~ 0.65): bottle floats up over title (y ~ 0.35), tilts -19deg (rotZ ~ -0.34), slight Y spin
      const targetY = THREE.MathUtils.lerp(-1.25, 0.42, THREE.MathUtils.smoothstep(p, 0.0, 0.72));
      const targetTiltZ = THREE.MathUtils.lerp(0.0, -0.34, THREE.MathUtils.smoothstep(p, 0.14, 0.72));
      const targetYaw = THREE.MathUtils.lerp(0.04, 0.24, p) + dragYawRef.current;
      const targetScale = THREE.MathUtils.lerp(1.12, 0.94, THREE.MathUtils.smoothstep(p, 0.18, 0.75));

      smoothY = THREE.MathUtils.damp(smoothY, targetY, 7, delta);
      smoothTiltZ = THREE.MathUtils.damp(smoothTiltZ, targetTiltZ, 7, delta);
      smoothYawY = THREE.MathUtils.damp(smoothYawY, targetYaw, 8, delta);
      smoothScale = THREE.MathUtils.damp(smoothScale, targetScale, 7, delta);

      const floatBob = Math.sin(elapsed * 1.4) * 0.035;
      bottleGroup.position.set(0, smoothY + floatBob, 0.3);
      bottleGroup.rotation.set(0.05, smoothYawY + Math.sin(elapsed * 0.8) * 0.05, smoothTiltZ);
      bottleGroup.scale.setScalar(smoothScale);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      disposeObject3D(scene);
      envMap.dispose();
      renderer.dispose();
      if (el.parentNode === mountEl) {
        mountEl.removeChild(el);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="product-showcase"
      className="relative w-full min-h-[165vh] bg-[#FAF8F1]"
    >
      {/* Sticky full-viewport stage matching frames 00:02 & 00:03 */}
      <div
        ref={stickyRef}
        className="sticky top-0 w-full h-screen min-h-[680px] flex flex-col items-center justify-center overflow-hidden px-6 md:px-14"
      >
        {/* Flavor switcher micro-links above the fold inside detail view */}
        <div className="relative z-30 mb-5 flex flex-wrap items-center justify-center gap-5 pt-16">
          {KOMBUCHA_PRODUCTS.map((item) => {
            const isActive = item.id === selectedFlavor;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectFlavor(item.id)}
                className={`font-ui text-[11px] tracking-[0.18em] uppercase transition-colors cursor-pointer pb-1 border-b ${
                  isActive
                    ? 'text-[#C84A1E] border-[#C84A1E] font-semibold'
                    : 'text-[#1C1917]/50 border-transparent hover:text-[#1C1917]'
                }`}
              >
                {item.shortName}
              </button>
            );
          })}
        </div>

        {/* Center Editorial Title & Side Labels */}
        <div className="relative z-10 w-full max-w-[1320px] flex flex-col items-center">
          <h2
            ref={titleRef}
            className="font-editorial text-center uppercase text-[#C84A1E] leading-[0.88] tracking-[-0.02em] select-none"
            style={{
              fontSize: 'clamp(3.25rem, 9.8vw, 9.25rem)',
              fontWeight: 500,
              textWrap: 'balance',
            }}
          >
            <span className="block">{product.titleLines[0]}</span>
            <span className="block">{product.titleLines[1]}</span>
          </h2>

          {/* Flanking editorial metadata (matching 00:02 left & right) */}
          <div className="w-full flex items-center justify-between mt-8 md:mt-10 px-2 md:px-6 text-[#1C1917]">
            <p className="font-editorial text-[15px] md:text-[21px] leading-[1.35] whitespace-pre-line text-left">
              {product.subtitleLeft}
            </p>
            <p className="font-editorial text-[15px] md:text-[21px] leading-[1.35] whitespace-pre-line text-right">
              {product.subtitleRight}
            </p>
          </div>
        </div>

        {/* Revealable Tasting Copy + Diamond Divider + Action (matching 00:03) */}
        <div
          ref={descRef}
          style={{ opacity: 0 }}
          className="relative z-30 mt-10 md:mt-14 max-w-2xl text-center flex flex-col items-center"
        >
          <p className="font-editorial text-[16px] md:text-[19px] leading-[1.55] text-[#1C1917]/90">
            {product.description}
          </p>

          <span className="my-5 text-[#C84A1E] text-[12px]" aria-hidden="true">
            ◆
          </span>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[12px] font-ui tracking-[0.12em] uppercase text-[#1C1917]/65 mb-5">
            <span>{product.fermentDays}</span>
            <span aria-hidden="true">·</span>
            <span>{product.volume}</span>
            <span aria-hidden="true">·</span>
            <span>{product.abv}</span>
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(selectedFlavor)}
            className="px-7 py-3 bg-[#C84A1E] text-[#FAF8F1] font-ui text-[12px] font-semibold tracking-[0.18em] uppercase rounded-full hover:bg-[#A83B14] transition-colors cursor-pointer tabular-nums"
          >
            Add to Bag — €{product.price.toFixed(2)}
          </button>
        </div>

        {/* Floating Three.js 3D Bottle Layer over the headline */}
        <div
          ref={canvasMountRef}
          className="absolute inset-0 z-20 pointer-events-auto cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D view of ${product.titleLines.join(' ')} Kombucha`}
        />
      </div>
    </section>
  );
};
