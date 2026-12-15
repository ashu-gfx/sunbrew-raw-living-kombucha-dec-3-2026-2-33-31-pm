import * as THREE from 'three';
import { FlavorId, getProductById } from '../data/products';
import { createBottleLabelTexture } from './labelGenerator';

export interface BottleAssemblyOptions {
  flavorId: FlavorId;
  isSoftwareGl: boolean;
  maxAnisotropy?: number;
  withBubbles?: boolean;
}

/**
 * Builds a realistic multi-part European swing-top kombucha bottle (LatheGeometry glass,
 * interior liquid column + meniscus, effervescent bubbles, arched botanical label,
 * red silicone gasket, porcelain stopper, and stainless wire bail clasp).
 * Pivot sits at bottom-center (y = 0) to center (y = 1.28) depending on usage.
 */
export function buildSwingTopBottle(options: BottleAssemblyOptions): THREE.Group {
  const { flavorId, isSoftwareGl, maxAnisotropy = 4, withBubbles = true } = options;
  const product = getProductById(flavorId);

  const bottleGroup = new THREE.Group();
  bottleGroup.name = `bottle_${flavorId}`;
  bottleGroup.userData.flavorId = flavorId;

  // Inner pivot centered around bottle mid-height (y = 1.28) for balanced 3D tumbling/tilting
  const modelPivot = new THREE.Group();
  modelPivot.position.y = -1.28;
  bottleGroup.add(modelPivot);

  // 1. Exterior Glass Vessel (LatheGeometry)
  const outerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.04),
    new THREE.Vector2(0.42, 0.02),
    new THREE.Vector2(0.51, 0.05),
    new THREE.Vector2(0.565, 0.14),
    new THREE.Vector2(0.57, 0.25),
    new THREE.Vector2(0.57, 1.32),
    new THREE.Vector2(0.555, 1.46),
    new THREE.Vector2(0.49, 1.62),
    new THREE.Vector2(0.36, 1.80),
    new THREE.Vector2(0.245, 1.96),
    new THREE.Vector2(0.205, 2.12),
    new THREE.Vector2(0.205, 2.30),
    new THREE.Vector2(0.245, 2.35), // collar ring
    new THREE.Vector2(0.245, 2.41),
    new THREE.Vector2(0.208, 2.44),
    new THREE.Vector2(0.252, 2.50), // top lip
    new THREE.Vector2(0.252, 2.58),
    new THREE.Vector2(0.18, 2.59),
    new THREE.Vector2(0.16, 2.52),
  ];

  const glassGeo = new THREE.LatheGeometry(outerProfile, 48);
  glassGeo.computeVertexNormals();

  const glassColor = flavorId === 'hibiscus' ? new THREE.Color('#FFF8F9') : new THREE.Color(product.glassTint);
  const glassMat = isSoftwareGl
    ? new THREE.MeshPhysicalMaterial({
        color: glassColor,
        roughness: 0.08,
        metalness: 0.04,
        transparent: true,
        opacity: 0.38,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.6,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: glassColor,
        roughness: 0.06,
        metalness: 0.0,
        transmission: 0.86,
        thickness: 0.45,
        ior: 1.52,
        attenuationColor: new THREE.Color(product.liquidColor),
        attenuationDistance: 1.6,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.45,
        transparent: true,
        depthWrite: false,
      });

  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.renderOrder = 3;
  glassMesh.castShadow = true;
  glassMesh.userData.flavorId = flavorId;
  modelPivot.add(glassMesh);

  // 2. Thick Glass Punt / Base Floor
  const puntGeo = new THREE.CylinderGeometry(0.49, 0.47, 0.14, 36);
  const puntMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(product.liquidColor).multiplyScalar(0.7),
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
    clearcoat: 0.8,
  });
  const puntMesh = new THREE.Mesh(puntGeo, puntMat);
  puntMesh.position.y = 0.09;
  puntMesh.renderOrder = 1;
  modelPivot.add(puntMesh);

  // 3. Interior Kombucha Liquid Core (with gentle concave meniscus)
  const liquidProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.13),
    new THREE.Vector2(0.505, 0.14),
    new THREE.Vector2(0.525, 0.24),
    new THREE.Vector2(0.525, 1.32),
    new THREE.Vector2(0.50, 1.47),
    new THREE.Vector2(0.425, 1.64),
    new THREE.Vector2(0.30, 1.82),
    new THREE.Vector2(0.24, 1.87),
    new THREE.Vector2(0.0, 1.845), // slight concave top meniscus
  ];
  const liquidGeo = new THREE.LatheGeometry(liquidProfile, 40);
  liquidGeo.computeVertexNormals();

  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(product.liquidColor),
    emissive: new THREE.Color(product.liquidColor),
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.renderOrder = 1;
  liquidMesh.userData.flavorId = flavorId;
  modelPivot.add(liquidMesh);

  // 4. Effervescent Carbonation Micro-Bubbles (InstancedMesh)
  if (withBubbles) {
    const bubbleCount = 34;
    const bubbleGeo = new THREE.SphereGeometry(0.013, 8, 8);
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff8dc,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      transparent: true,
      opacity: 0.65,
    });
    const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bubbleCount; i++) {
      const t = i / bubbleCount;
      const angle = i * 2.39996;
      const r = 0.14 + (i % 5) * 0.072;
      const y = 0.28 + t * 1.45;
      const s = 0.65 + (i % 4) * 0.28;
      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      bubbles.setMatrixAt(i, dummy.matrix);
    }
    bubbles.computeBoundingSphere();
    bubbles.renderOrder = 2;
    modelPivot.add(bubbles);
  }

  // 5. Curved Arched Botanical Label (Cylinder arc wrapping front face)
  const labelTex = createBottleLabelTexture(flavorId);
  labelTex.anisotropy = maxAnisotropy;

  // thetaStart & thetaLength center the label cleanly on +Z front face
  const arcAngle = Math.PI * 1.05;
  const labelGeo = new THREE.CylinderGeometry(
    0.576,
    0.576,
    1.14,
    48,
    1,
    true,
    -arcAngle / 2,
    arcAngle
  );
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.72,
    metalness: 0.02,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.78;
  labelMesh.renderOrder = 4;
  labelMesh.userData.flavorId = flavorId;
  modelPivot.add(labelMesh);

  // 6. Red Silicone Gasket Ring
  const gasketGeo = new THREE.TorusGeometry(0.215, 0.032, 16, 36);
  const gasketMat = new THREE.MeshStandardMaterial({
    color: 0xd93824,
    roughness: 0.48,
    metalness: 0.04,
  });
  const gasketMesh = new THREE.Mesh(gasketGeo, gasketMat);
  gasketMesh.rotation.x = Math.PI / 2;
  gasketMesh.position.y = 2.60;
  gasketMesh.renderOrder = 5;
  modelPivot.add(gasketMesh);

  // 7. White Porcelain Swing-Top Stopper
  const capProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 2.58),
    new THREE.Vector2(0.22, 2.60),
    new THREE.Vector2(0.245, 2.63),
    new THREE.Vector2(0.245, 2.71),
    new THREE.Vector2(0.22, 2.76),
    new THREE.Vector2(0.14, 2.79),
    new THREE.Vector2(0.0, 2.795),
  ];
  const capGeo = new THREE.LatheGeometry(capProfile, 36);
  const capMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f4ec,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.65,
    clearcoatRoughness: 0.15,
  });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.castShadow = true;
  capMesh.renderOrder = 5;
  modelPivot.add(capMesh);

  // 8. Stainless Steel Wire Bail & Clasp Assembly
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0xdadce0,
    metalness: 0.92,
    roughness: 0.18,
    envMapIntensity: 1.5,
  });

  // Neck wire ring
  const neckRingGeo = new THREE.TorusGeometry(0.232, 0.017, 12, 32);
  const neckRingMesh = new THREE.Mesh(neckRingGeo, wireMat);
  neckRingMesh.rotation.x = Math.PI / 2;
  neckRingMesh.position.y = 2.38;
  neckRingMesh.renderOrder = 5;
  modelPivot.add(neckRingMesh);

  // Top wire bail arch clamping over the porcelain stopper
  const topBailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 2.38, 0.0),
    new THREE.Vector3(-0.27, 2.64, 0.0),
    new THREE.Vector3(-0.19, 2.74, 0.02),
    new THREE.Vector3(0.0, 2.77, 0.03),
    new THREE.Vector3(0.19, 2.74, 0.02),
    new THREE.Vector3(0.27, 2.64, 0.0),
    new THREE.Vector3(0.24, 2.38, 0.0),
  ]);
  const topBailGeo = new THREE.TubeGeometry(topBailCurve, 32, 0.016, 10, false);
  const topBailMesh = new THREE.Mesh(topBailGeo, wireMat);
  topBailMesh.renderOrder = 5;
  modelPivot.add(topBailMesh);

  // Front tension lever clasp
  const claspCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.235, 2.38, 0.03),
    new THREE.Vector3(-0.21, 2.18, 0.22),
    new THREE.Vector3(-0.11, 2.02, 0.26),
    new THREE.Vector3(0.0, 1.99, 0.27),
    new THREE.Vector3(0.11, 2.02, 0.26),
    new THREE.Vector3(0.21, 2.18, 0.22),
    new THREE.Vector3(0.235, 2.38, 0.03),
  ]);
  const claspGeo = new THREE.TubeGeometry(claspCurve, 28, 0.015, 10, false);
  const claspMesh = new THREE.Mesh(claspGeo, wireMat);
  claspMesh.renderOrder = 5;
  modelPivot.add(claspMesh);

  // Invisible simplified proxy cylinder on layer 1 for super-fast raycasting
  const proxyGeo = new THREE.CylinderGeometry(0.66, 0.66, 2.95, 16);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  const proxyMesh = new THREE.Mesh(proxyGeo, proxyMat);
  proxyMesh.position.y = 1.38;
  proxyMesh.layers.set(1);
  proxyMesh.userData.flavorId = flavorId;
  modelPivot.add(proxyMesh);

  return bottleGroup;
}
