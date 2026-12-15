import * as THREE from 'three';
import { FlavorId, HERO_CAROUSEL_ORDER } from '../data/products';
import { buildSwingTopBottle } from './bottleBuilder';
import { createStudioEnvironment, detectSoftwareGl, disposeObject3D } from './glUtils';

export interface StudioAssets {
  portraits: Record<FlavorId, string>;
  galleryImages: Record<'hibiscus' | 'orange' | 'ginger' | 'lineup', string>;
}

function createWoodTableTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
  baseGrad.addColorStop(0, '#784E2D');
  baseGrad.addColorStop(0.5, '#8F6039');
  baseGrad.addColorStop(1, '#5D3B20');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Horizontal wood grain streaks
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(42, 24, 12, 0.25)' : 'rgba(210, 162, 110, 0.12)';
    ctx.lineWidth = 1 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(340, y + Math.sin(i) * 8, 680, y - Math.cos(i) * 8, 1024, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSunlitWallTexture(warmTone: string, midTone: string, shadowTone: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(780, 220, 40, 600, 400, 820);
  grad.addColorStop(0, warmTone);
  grad.addColorStop(0.55, midTone);
  grad.addColorStop(1, shadowTone);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 800);

  // Dappled sunlit botanical leaf shadows across wall
  ctx.save();
  ctx.filter = 'blur(12px)';
  ctx.fillStyle = 'rgba(48, 22, 10, 0.26)';
  for (let b = 0; b < 14; b++) {
    const bx = 120 + ((b * 197) % 980);
    const by = 80 + ((b * 131) % 520);
    const rot = (b * 0.48) - 1.1;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 110 + (b % 3) * 35, 28 + (b % 2) * 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Warm sunlight golden streaks
  ctx.save();
  const beamGrad = ctx.createLinearGradient(150, 0, 950, 800);
  beamGrad.addColorStop(0, 'rgba(255, 232, 165, 0.28)');
  beamGrad.addColorStop(0.5, 'rgba(255, 200, 115, 0.08)');
  beamGrad.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = beamGrad;
  ctx.fillRect(0, 0, 1200, 800);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGoldenSunsetBackdrop(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d')!;

  const sky = ctx.createRadialGradient(840, 210, 30, 740, 260, 760);
  sky.addColorStop(0, '#FFF6CC');
  sky.addColorStop(0.25, '#FFD36E');
  sky.addColorStop(0.6, '#E2983B');
  sky.addColorStop(1, '#576833');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1200, 800);

  // Soft bokeh foliage silhouettes
  ctx.save();
  ctx.filter = 'blur(16px)';
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(65, 92, 34, 0.45)' : 'rgba(255, 224, 130, 0.25)';
    const x = (i * 117) % 1200;
    const y = 380 + ((i * 73) % 340);
    ctx.beginPath();
    ctx.arc(x, y, 42 + (i % 5) * 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function create3DHibiscusProp(): THREE.Group {
  const g = new THREE.Group();
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xc2192c,
    roughness: 0.48,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const petalGeo = new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 1.1, 0, Math.PI * 0.65);
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(petalGeo, petalMat);
    const a = (i / 5) * Math.PI * 2;
    p.position.set(Math.cos(a) * 0.18, 0.05, Math.sin(a) * 0.18);
    p.rotation.set(0.45, -a + Math.PI / 2, 0);
    p.scale.set(1.1, 0.45, 1.35);
    g.add(p);
  }
  const stamen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.03, 0.34, 8),
    new THREE.MeshStandardMaterial({ color: 0xf7d054, roughness: 0.4 })
  );
  stamen.position.y = 0.2;
  stamen.rotation.z = 0.25;
  g.add(stamen);
  return g;
}

function create3DCitrusHalfProp(rindHex: number, fleshHex: number): THREE.Group {
  const g = new THREE.Group();
  const rind = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 24, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: rindHex, roughness: 0.55 })
  );
  g.add(rind);
  const pith = new THREE.Mesh(
    new THREE.CircleGeometry(0.315, 24),
    new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.7 })
  );
  pith.rotation.x = -Math.PI / 2;
  pith.position.y = 0.002;
  g.add(pith);
  const flesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.27, 24),
    new THREE.MeshStandardMaterial({ color: fleshHex, roughness: 0.25, metalness: 0.05 })
  );
  flesh.rotation.x = -Math.PI / 2;
  flesh.position.y = 0.005;
  g.add(flesh);
  return g;
}

function create3DGingerProp(): THREE.Group {
  const g = new THREE.Group();
  const gingerMat = new THREE.MeshStandardMaterial({ color: 0xc99c4d, roughness: 0.75 });
  const parts = [
    { pos: [0, 0.12, 0], scale: [1.3, 0.8, 0.85], rot: 0.2 },
    { pos: [0.22, 0.15, 0.08], scale: [0.95, 0.65, 0.7], rot: -0.5 },
    { pos: [-0.22, 0.1, -0.05], scale: [0.85, 0.6, 0.68], rot: 0.7 },
  ];
  for (const pt of parts) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), gingerMat);
    m.position.set(pt.pos[0], pt.pos[1], pt.pos[2]);
    m.scale.set(pt.scale[0], pt.scale[1], pt.scale[2]);
    m.rotation.y = pt.rot;
    g.add(m);
  }
  return g;
}

function createSoftShadowTex(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
  grad.addColorStop(0, 'rgba(35, 18, 8, 0.42)');
  grad.addColorStop(0.55, 'rgba(35, 18, 8, 0.16)');
  grad.addColorStop(1, 'rgba(35, 18, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

let cachedAssets: StudioAssets | null = null;

export function generateStudioAssets(): StudioAssets {
  if (cachedAssets) return cachedAssets;

  const isSoftwareGl = detectSoftwareGl();
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const envMap = createStudioEnvironment(renderer);
  const shadowTex = createSoftShadowTex();

  // --- PART 1: Render 4 clean front-on product portraits (for "THE OTHER PRODUCTS") ---
  const portraits = {} as Record<FlavorId, string>;
  renderer.setSize(480, 660, false);

  const portraitScene = new THREE.Scene();
  portraitScene.environment = envMap;

  const pCam = new THREE.PerspectiveCamera(28, 480 / 660, 0.1, 30);
  pCam.position.set(0, 0.14, 7.2);
  pCam.lookAt(0, 0.08, 0);

  const pKey = new THREE.DirectionalLight(0xfff4e0, 2.2);
  pKey.position.set(4, 6, 5);
  portraitScene.add(pKey);

  const pFill = new THREE.HemisphereLight(0xfff9ee, 0x7c5a44, 0.95);
  portraitScene.add(pFill);

  const pRim = new THREE.DirectionalLight(0xffe2b5, 1.3);
  pRim.position.set(-4, 4, -4);
  portraitScene.add(pRim);

  const pShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.62),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
  );
  pShadow.rotation.x = -Math.PI / 2;
  pShadow.position.set(0, -1.27, 0);
  portraitScene.add(pShadow);

  for (const id of HERO_CAROUSEL_ORDER) {
    const bottle = buildSwingTopBottle({
      flavorId: id,
      isSoftwareGl,
      maxAnisotropy: 4,
      withBubbles: true,
    });
    bottle.rotation.y = 0.04;
    portraitScene.add(bottle);
    renderer.setClearColor(0x000000, 0);
    renderer.render(portraitScene, pCam);
    portraits[id] = renderer.domElement.toDataURL('image/png');
    portraitScene.remove(bottle);
    disposeObject3D(bottle);
  }
  disposeObject3D(portraitScene);

  // --- PART 2: Render 4 sunlit editorial gallery photographs ---
  const galleryImages = {} as Record<'hibiscus' | 'orange' | 'ginger' | 'lineup', string>;
  const gw = 960;
  const gh = 640;
  renderer.setSize(gw, gh, false);

  const woodTex = createWoodTableTexture();

  const renderGalleryScene = (
    key: 'hibiscus' | 'orange' | 'ginger' | 'lineup',
    wallTex: THREE.CanvasTexture,
    setupFn: (scene: THREE.Scene) => void
  ) => {
    const gScene = new THREE.Scene();
    gScene.environment = envMap;
    gScene.background = wallTex;

    const gCam = new THREE.PerspectiveCamera(30, gw / gh, 0.1, 40);
    gCam.position.set(0, 0.55, 7.6);
    gCam.lookAt(0, 0.15, 0);

    const sunKey = new THREE.DirectionalLight(0xffe6b3, 2.7);
    sunKey.position.set(5, 6, 4.5);
    gScene.add(sunKey);

    const gHemi = new THREE.HemisphereLight(0xfff1d6, 0x614228, 0.9);
    gScene.add(gHemi);

    const gRim = new THREE.DirectionalLight(0xffcb78, 1.8);
    gRim.position.set(-4.5, 3.5, -3.5);
    gScene.add(gRim);

    // Table slab
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.5, 4.2),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78, metalness: 0.04 })
    );
    table.position.set(0, -1.53, 0);
    gScene.add(table);

    setupFn(gScene);

    renderer.setClearColor(0x000000, 1);
    renderer.render(gScene, gCam);
    galleryImages[key] = renderer.domElement.toDataURL('image/jpeg', 0.9);
    disposeObject3D(gScene);
    wallTex.dispose();
  };

  // Card 1: Hibiscus sunlit still life (matching 00:04)
  renderGalleryScene(
    'hibiscus',
    createSunlitWallTexture('#F2B87E', '#C97B4B', '#543522'),
    (gScene) => {
      const b = buildSwingTopBottle({ flavorId: 'hibiscus', isSoftwareGl, maxAnisotropy: 4 });
      b.position.set(0, 0, 0.15);
      gScene.add(b);

      const s = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.7),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
      );
      s.rotation.x = -Math.PI / 2;
      s.position.set(-0.15, -1.27, 0.15);
      gScene.add(s);

      const flower1 = create3DHibiscusProp();
      flower1.position.set(-1.15, -1.12, 0.65);
      flower1.rotation.set(0.35, 0.4, -0.2);
      flower1.scale.setScalar(1.45);
      gScene.add(flower1);

      const flower2 = create3DHibiscusProp();
      flower2.position.set(0.75, -1.15, 0.55);
      flower2.rotation.set(0.28, -0.5, 0.15);
      flower2.scale.setScalar(1.1);
      gScene.add(flower2);

      const lemonHalf = create3DCitrusHalfProp(0xe8bd23, 0xf7d84b);
      lemonHalf.position.set(1.38, -1.14, 0.72);
      lemonHalf.rotation.set(0.45, -0.3, -0.35);
      lemonHalf.scale.setScalar(1.05);
      gScene.add(lemonHalf);

      const ginger = create3DGingerProp();
      ginger.position.set(1.85, -1.24, 0.3);
      ginger.scale.setScalar(0.95);
      gScene.add(ginger);
    }
  );

  // Card 2: Orange blossom sunlit still life (matching 00:04 right)
  renderGalleryScene(
    'orange',
    createSunlitWallTexture('#F7D69A', '#D69454', '#5A3D22'),
    (gScene) => {
      const b = buildSwingTopBottle({ flavorId: 'orange', isSoftwareGl, maxAnisotropy: 4 });
      b.position.set(0.15, 0, 0.1);
      gScene.add(b);

      const orangeHalf = create3DCitrusHalfProp(0xe56314, 0xf68a24);
      orangeHalf.position.set(-0.95, -1.12, 0.68);
      orangeHalf.rotation.set(0.5, 0.35, 0.25);
      orangeHalf.scale.setScalar(1.15);
      gScene.add(orangeHalf);

      const wholeOrange = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 24, 20),
        new THREE.MeshStandardMaterial({ color: 0xe86b15, roughness: 0.48 })
      );
      wholeOrange.position.set(1.18, -0.96, 0.5);
      gScene.add(wholeOrange);
    }
  );

  // Card 3: Ginger sunlit still life (matching 00:05 left)
  renderGalleryScene(
    'ginger',
    createSunlitWallTexture('#FCE5AF', '#D5B075', '#685033'),
    (gScene) => {
      const b = buildSwingTopBottle({ flavorId: 'ginger', isSoftwareGl, maxAnisotropy: 4 });
      b.position.set(0, 0, 0.15);
      gScene.add(b);

      const g1 = create3DGingerProp();
      g1.position.set(-1.1, -1.24, 0.65);
      g1.scale.setScalar(1.35);
      gScene.add(g1);

      const g2 = create3DGingerProp();
      g2.position.set(1.12, -1.25, 0.55);
      g2.rotation.y = 1.4;
      g2.scale.setScalar(1.15);
      gScene.add(g2);
    }
  );

  // Card 4: Full 4-bottle golden-hour lineup on rustic wooden table (matching 00:05 right!)
  renderGalleryScene(
    'lineup',
    createGoldenSunsetBackdrop(),
    (gScene) => {
      const positions = [-2.05, -0.68, 0.68, 2.05];
      HERO_CAROUSEL_ORDER.forEach((id, idx) => {
        const b = buildSwingTopBottle({ flavorId: id, isSoftwareGl, maxAnisotropy: 4 });
        b.position.set(positions[idx], -0.02, 0.05 * (idx % 2 === 0 ? 1 : -1));
        b.scale.setScalar(0.92);
        gScene.add(b);

        const s = new THREE.Mesh(
          new THREE.PlaneGeometry(1.5, 0.55),
          new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
        );
        s.rotation.x = -Math.PI / 2;
        s.position.set(positions[idx], -1.27, 0);
        gScene.add(s);
      });
    }
  );

  woodTex.dispose();
  shadowTex.dispose();
  envMap.dispose();
  renderer.dispose();

  cachedAssets = { portraits, galleryImages };
  return cachedAssets;
}
