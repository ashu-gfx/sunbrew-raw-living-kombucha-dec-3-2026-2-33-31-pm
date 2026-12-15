import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FlavorId, HERO_CAROUSEL_ORDER, getProductById } from '../data/products';
import { buildSwingTopBottle } from '../three/bottleBuilder';
import { createStudioEnvironment, detectSoftwareGl, disposeObject3D } from '../three/glUtils';
import { CursorMode } from './CustomCursor';

interface HeroSectionProps {
  selectedFlavor: FlavorId;
  onSelectFlavor: (id: FlavorId, scrollToDetail?: boolean) => void;
  onCursorModeChange: (mode: CursorMode) => void;
  onScrollToDiscover: () => void;
}

const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedFlavor,
  onSelectFlavor,
  onCursorModeChange,
  onScrollToDiscover,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<SVGSVGElement>(null);
  const textPathRef = useRef<SVGTextPathElement>(null);

  const [activeIndex, setActiveIndex] = useState<number>(1); // Hibiscus centered initially (matching 00:00)
  const targetIndexRef = useRef<number>(1);
  const currentAngleRef = useRef<number>(1);
  const isInitialMountRef = useRef<boolean>(true);
  const hoveredFlavorRef = useRef<FlavorId | null>(null);
  const onSelectFlavorRef = useRef(onSelectFlavor);
  const onCursorChangeRef = useRef(onCursorModeChange);

  useEffect(() => {
    onSelectFlavorRef.current = onSelectFlavor;
  }, [onSelectFlavor]);

  useEffect(() => {
    onCursorChangeRef.current = onCursorModeChange;
  }, [onCursorModeChange]);

  // Sync external selectedFlavor into carousel when changed after initial mount
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    const idx = HERO_CAROUSEL_ORDER.indexOf(selectedFlavor);
    if (idx !== -1) {
      targetIndexRef.current = idx;
      setActiveIndex(idx);
    }
  }, [selectedFlavor]);

  // Subtle organic breathing on yellow blob
  useEffect(() => {
    if (!blobRef.current) return;
    const tween = gsap.to(blobRef.current, {
      scale: 1.025,
      duration: 4.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      transformOrigin: '50% 100%',
    });
    return () => {
      tween.kill();
    };
  }, []);

  // Three.js Hero Interactive 3D Carousel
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
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 40);
    camera.position.set(0, 0.25, 9.2);
    camera.lookAt(0, -0.1, 0);

    // Three-point warm-key / cool-fill / golden-rim studio lighting
    const keyLight = new THREE.DirectionalLight(0xfff4de, 2.25);
    keyLight.position.set(4.5, 6.5, 5.5);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xfffcf5, 0x8f6b47, 0.95);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xffe1a8, 1.4);
    rimLight.position.set(-5, 3.5, -4);
    scene.add(rimLight);

    // Build all 4 swing-top 3D bottles
    const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const bottles: { id: FlavorId; group: THREE.Group; hoverBoost: number }[] = HERO_CAROUSEL_ORDER.map(
      (id) => {
        const group = buildSwingTopBottle({
          flavorId: id,
          isSoftwareGl,
          maxAnisotropy: maxAniso,
          withBubbles: true,
        });
        scene.add(group);
        return { id, group, hoverBoost: 0 };
      }
    );

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster strictly checks proxy cylinders on layer 1
    _raycaster.layers.set(1);

    let isDragging = false;
    let dragStartX = 0;
    let dragStartIndex = targetIndexRef.current;
    let pointerMovedDist = 0;
    let lastRaycast = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const runRaycast = (): FlavorId | null => {
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(
        bottles.map((b) => b.group),
        true
      );
      if (hits.length > 0) {
        return (hits[0].object.userData.flavorId as FlavorId) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartIndex = targetIndexRef.current;
      pointerMovedDist = 0;
      updatePointer(e);
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        pointerMovedDist = Math.max(pointerMovedDist, Math.abs(dx));
        // Dragging right brings previous bottle, dragging left brings next bottle
        targetIndexRef.current = dragStartIndex - dx / 260;
        onCursorChangeRef.current('drag');
        return;
      }

      const now = performance.now();
      if (now - lastRaycast < 40) return;
      lastRaycast = now;

      const hitFlavor = runRaycast();
      hoveredFlavorRef.current = hitFlavor;
      renderer.domElement.style.cursor = hitFlavor ? 'pointer' : 'grab';
      onCursorChangeRef.current(hitFlavor ? 'discover' : 'default');
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      if (pointerMovedDist < 10) {
        updatePointer(e);
        const hitFlavor = runRaycast();
        if (hitFlavor) {
          const hitIdx = HERO_CAROUSEL_ORDER.indexOf(hitFlavor);
          const currentRounded = Math.round(targetIndexRef.current);
          const wrappedCurrent =
            ((currentRounded % HERO_CAROUSEL_ORDER.length) + HERO_CAROUSEL_ORDER.length) %
            HERO_CAROUSEL_ORDER.length;

          if (hitIdx === wrappedCurrent) {
            // Clicking centered bottle discovers & scrolls to product detail
            onSelectFlavorRef.current(hitFlavor, true);
          } else {
            // Clicking side bottle rotates it to center AND selects it
            const delta =
              ((hitIdx - wrappedCurrent + HERO_CAROUSEL_ORDER.length + 1) %
                HERO_CAROUSEL_ORDER.length) -
              1;
            targetIndexRef.current = currentRounded + delta;
            setActiveIndex(hitIdx);
            onSelectFlavorRef.current(hitFlavor, false);
          }
        }
      } else {
        // Snap cleanly to nearest bottle index
        const snapped = Math.round(targetIndexRef.current);
        targetIndexRef.current = snapped;
        const wrapped =
          ((snapped % HERO_CAROUSEL_ORDER.length) + HERO_CAROUSEL_ORDER.length) %
          HERO_CAROUSEL_ORDER.length;
        setActiveIndex(wrapped);
        onSelectFlavorRef.current(HERO_CAROUSEL_ORDER[wrapped], false);
      }

      onCursorChangeRef.current(hoveredFlavorRef.current ? 'discover' : 'default');
    };

    const onPointerLeave = () => {
      isDragging = false;
      hoveredFlavorRef.current = null;
      onCursorChangeRef.current('default');
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointerleave', onPointerLeave);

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
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += delta;

      // Exponentially damp carousel angle
      currentAngleRef.current = THREE.MathUtils.damp(
        currentAngleRef.current,
        targetIndexRef.current,
        isDragging ? 14 : 6.5,
        delta
      );

      // Update curved SVG text offset subtly with carousel position
      if (textPathRef.current) {
        const pct = 50 - (currentAngleRef.current - 1) * 4.2;
        textPathRef.current.setAttribute('startOffset', `${pct.toFixed(2)}%`);
      }

      const n = bottles.length;
      const responsiveSpread = camera.aspect < 1 ? 1.85 : 2.85;

      bottles.forEach((item, idx) => {
        // Shortest wrapped offset from currentAngleRef in [-2, 2]
        let diff = (((idx - currentAngleRef.current) % n) + n + n / 2) % n - n / 2;
        const absDiff = Math.abs(diff);

        // Hover spring boost
        const targetHover = hoveredFlavorRef.current === item.id ? 1 : 0;
        item.hoverBoost = THREE.MathUtils.damp(item.hoverBoost, targetHover, 10, delta);

        // Curved horizontal arc matching frames 00:00 and 00:01
        const theta = diff * (Math.PI * 0.44);
        const x = Math.sin(theta) * responsiveSpread * 1.15;
        const z = (Math.cos(theta) - 1) * 2.15 + item.hoverBoost * 0.22;
        const floatY = Math.sin(elapsed * 1.55 + idx * 1.4) * 0.055;
        const y = -0.14 + Math.abs(diff) * 0.16 + floatY + item.hoverBoost * 0.1;

        // Center bottle is larger, flanking bottles tilt outward playfully like 00:00
        const baseScale = THREE.MathUtils.lerp(1.16, 0.72, Math.min(absDiff, 1.35) / 1.35);
        const scale = baseScale + item.hoverBoost * 0.045;

        item.group.position.set(x, y, z);
        item.group.scale.setScalar(scale);

        // Gentle tilt inward/outward & subtle continuous idle micro-twist
        const tiltZ = -diff * 0.24 + Math.sin(elapsed * 0.9 + idx) * 0.025;
        const yawY = diff * 0.2 + Math.sin(elapsed * 0.7 + idx * 1.7) * 0.07 + item.hoverBoost * 0.14;
        const pitchX = 0.04 + item.hoverBoost * -0.04;
        item.group.rotation.set(pitchX, yawY, tiltZ);
      });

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
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      disposeObject3D(scene);
      envMap.dispose();
      renderer.dispose();
      if (el.parentNode === mountEl) {
        mountEl.removeChild(el);
      }
    };
  }, []);

  const stepCarousel = (dir: -1 | 1) => {
    const next = Math.round(targetIndexRef.current) + dir;
    targetIndexRef.current = next;
    const wrapped =
      ((next % HERO_CAROUSEL_ORDER.length) + HERO_CAROUSEL_ORDER.length) %
      HERO_CAROUSEL_ORDER.length;
    setActiveIndex(wrapped);
    onSelectFlavor(HERO_CAROUSEL_ORDER[wrapped], false);
  };

  const activeFlavor = HERO_CAROUSEL_ORDER[activeIndex];
  const activeProduct = getProductById(activeFlavor);

  return (
    <section
      ref={containerRef}
      id="hero"
      className="relative w-full h-screen min-h-[680px] max-h-[1080px] overflow-hidden bg-[#FAF8F1] select-none"
    >
      {/* Yellow Organic Sunburst Blob at bottom center (matching 00:00 - 00:01) */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center pointer-events-none z-0">
        <svg
          ref={blobRef}
          viewBox="0 0 1200 560"
          className="w-[125vw] max-w-[1160px] h-auto translate-y-[4%]"
          aria-hidden="true"
        >
          <defs>
            <path
              id="hero-curve-path"
              d="M 110 530 C 145 250, 345 135, 605 135 C 865 135, 1055 245, 1090 530"
              fill="none"
            />
          </defs>

          {/* Organic warm golden-yellow blob silhouette */}
          <path
            d="M 135 560 C 122 430, 148 308, 226 226 C 296 154, 412 114, 535 124 C 608 130, 676 110, 756 122 C 892 142, 1005 224, 1048 345 C 1072 414, 1074 492, 1068 560 Z"
            fill="#F7CF43"
          />

          {/* Curved editorial serif text following the blob's upper arch */}
          <text
            fill="#1C1917"
            className="font-editorial"
            style={{
              fontSize: '104px',
              fontWeight: 500,
              letterSpacing: '0.04em',
            }}
          >
            <textPath
              ref={textPathRef}
              href="#hero-curve-path"
              startOffset="50%"
              textAnchor="middle"
            >
              BREW · FIZZ · BLOOM · BREW · FIZZ · BLOOM
            </textPath>
          </text>
        </svg>
      </div>

      {/* Dedicated Three.js 3D Bottle Carousel Canvas */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 z-10 w-full h-full"
        aria-label="Interactive 3D Sunbrew Kombucha Bottle Carousel. Drag to rotate flavors or click a bottle to inspect."
      />

      {/* Bottom Interactive Controls inside yellow arch */}
      <div className="absolute inset-x-0 bottom-7 z-20 flex flex-col items-center gap-3 pointer-events-none px-6">
        <div className="pointer-events-auto flex items-center gap-5">
          <button
            type="button"
            onClick={() => stepCarousel(-1)}
            aria-label="Previous flavor"
            className="p-2 rounded-full text-[#1C1917]/70 hover:text-[#1C1917] hover:bg-[#1C1917]/5 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectFlavor(activeFlavor, true)}
            className="font-ui text-[11px] font-semibold tracking-[0.2em] uppercase text-[#1C1917] hover:text-[#C84A1E] transition-colors cursor-pointer whitespace-nowrap"
          >
            {activeProduct.shortName} · Explore
          </button>

          <button
            type="button"
            onClick={() => stepCarousel(1)}
            aria-label="Next flavor"
            className="p-2 rounded-full text-[#1C1917]/70 hover:text-[#1C1917] hover:bg-[#1C1917]/5 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onScrollToDiscover}
          className="pointer-events-auto font-ui text-[10px] font-semibold tracking-[0.22em] uppercase text-[#1C1917]/85 hover:text-[#C84A1E] transition-colors cursor-pointer pb-1"
        >
          SCROLL TO DISCOVER
        </button>
      </div>
    </section>
  );
};
