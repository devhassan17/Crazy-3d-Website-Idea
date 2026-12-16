import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { STORE_PRODUCTS } from '../../data/catalog';
import { StoreProduct } from '../../types';
import { useStore } from '../../store/useStore';
import { pbrTextures } from '../../utils/pbrTextures';
import { createPlinthHaloMaterial, createVitrineGlassMaterial } from './shaders';
import { SculptedProductModel } from './models/ProductModels';

/**
 * Shared Lathe-turned sculpted pedestal column & hand-blown glass bell dome geometries.
 * Zero square boxes!
 */
function buildDisplayGeometries() {
  // Sculpted classical-modern stone pedestal with concave waist taper & beveled crown
  const pedPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.56, 0.08),
    new THREE.Vector2(0.46, 0.14),
    new THREE.Vector2(0.39, 0.52),
    new THREE.Vector2(0.44, 0.88),
    new THREE.Vector2(0.58, 1.02),
    new THREE.Vector2(0.60, 1.07),
    new THREE.Vector2(0.57, 1.09),
    new THREE.Vector2(0.0, 1.09)
  ];
  const pedestalGeo = new THREE.LatheGeometry(pedPts, 44);

  // Hand-blown hemispherical glass bell cloche / dome for Horology & Optics
  const domePts: THREE.Vector2[] = [
    new THREE.Vector2(0.47, 0.0),
    new THREE.Vector2(0.47, 0.46)
  ];
  // Smooth hemispherical top arc
  const arcSteps = 16;
  for (let i = 1; i <= arcSteps; i++) {
    const a = (i / arcSteps) * (Math.PI / 2);
    domePts.push(new THREE.Vector2(Math.cos(a) * 0.47, 0.46 + Math.sin(a) * 0.44));
  }
  const bellDomeGeo = new THREE.LatheGeometry(domePts, 40);

  return { pedestalGeo, bellDomeGeo };
}

interface ProductStationProps {
  product: StoreProduct;
  pedestalGeo: THREE.LatheGeometry;
  bellDomeGeo: THREE.LatheGeometry;
  vitrineMaterial: THREE.ShaderMaterial;
  travertine: ReturnType<typeof pbrTextures.getTravertinePBR>;
  darkMarble: ReturnType<typeof pbrTextures.getDarkMarblePBR>;
}

const ProductStation: React.FC<ProductStationProps> = ({
  product,
  pedestalGeo,
  bellDomeGeo,
  vitrineMaterial,
  travertine,
  darkMarble
}) => {
  const inspectProduct = useStore((s) => s.inspectProduct);
  const setHoveredProductId = useStore((s) => s.setHoveredProductId);
  const focusedProductId = useStore((s) => s.focusedProductId);
  const activeModal = useStore((s) => s.activeModal);
  const selectedColorwayId = useStore((s) => s.selectedColorways[product.id]);

  const [hovered, setHovered] = useState(false);
  const modelWrapRef = useRef<THREE.Group>(null);
  const haloMat = useMemo(() => createPlinthHaloMaterial('#C8A262'), []);

  useEffect(() => () => haloMat.dispose(), [haloMat]);

  const colorway =
    product.colorways.find((c) => c.id === selectedColorwayId) || product.colorways[0];

  const isFocused = focusedProductId === product.id;
  const isActive = hovered || isFocused;
  const isIslandItem = product.department === 'fragrance';
  const [px, py, pz] = product.display.position;

  useFrame(({ clock }, rawDelta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(rawDelta, 0.05);

    haloMat.uniforms.uTime.value = t;
    const targetActive = isActive ? 1.0 : 0.0;
    haloMat.uniforms.uActive.value += (targetActive - haloMat.uniforms.uActive.value) * Math.min(1, dt * 8);

    if (modelWrapRef.current) {
      const baseRot = product.display.rotationY;
      if (product.display.floatAnimation) {
        modelWrapRef.current.position.y = Math.sin(t * 1.6 + pz) * 0.032;
        modelWrapRef.current.rotation.y = baseRot + Math.sin(t * 0.55 + pz) * 0.22;
      } else {
        modelWrapRef.current.rotation.y = baseRot + (isActive ? Math.sin(t * 1.1) * 0.26 : 0);
      }

      const targetScale = isActive ? 1.06 : 1.0;
      const cur = modelWrapRef.current.scale.x;
      modelWrapRef.current.scale.setScalar(cur + (targetScale - cur) * Math.min(1, dt * 10));
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    inspectProduct(product);
  };

  return (
    <group
      position={[px, 0, pz]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoveredProductId(product.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        setHoveredProductId(null);
        document.body.style.cursor = 'auto';
      }}
      onClick={handleClick}
    >
      {/* Sculpted Curved Lathe Stone Pedestal Column (Non-Island Galleries) */}
      {!isIslandItem && (
        <group>
          <mesh geometry={pedestalGeo} castShadow receiveShadow>
            {product.department === 'footwear' ? (
              <meshStandardMaterial
                map={travertine.map}
                normalMap={travertine.normalMap}
                roughnessMap={travertine.roughnessMap}
                roughness={0.5}
              />
            ) : (
              <meshStandardMaterial
                map={darkMarble.map}
                normalMap={darkMarble.normalMap}
                roughnessMap={darkMarble.roughnessMap}
                roughness={0.34}
                metalness={0.2}
              />
            )}
          </mesh>

          {/* Satin Brushed-Brass Inlay Ring Collar near Pedestal Crown */}
          <mesh position={[0, 1.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.59, 0.012, 12, 48]} />
            <meshStandardMaterial color="#C8A262" metalness={0.95} roughness={0.16} />
          </mesh>
        </group>
      )}

      {/* Subtle GLSL Active Ring Halo on Pedestal / Island Top */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, isIslandItem ? 0.966 : 1.096, 0]}
        material={haloMat}
      >
        <planeGeometry args={[1.0, 1.0]} />
      </mesh>

      {/* Organic Multi-Part Sculpted 3D Product */}
      <group position={[0, py, 0]}>
        <group ref={modelWrapRef} rotation={[0, product.display.rotationY, 0]}>
          <SculptedProductModel
            modelType={product.modelType}
            colorway={colorway}
            scale={product.department === 'footwear' ? 1.18 : 1.1}
          />
        </group>
      </group>

      {/* Hand-Blown Curved Glass Bell Cloche / Dome (Horology & Optics) */}
      {product.display.hasVitrine && (
        <group position={[0, 1.09, 0]}>
          <mesh geometry={bellDomeGeo} material={vitrineMaterial} />
          {/* Thin Brushed-Brass Base Gasket Ring */}
          <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.47, 0.012, 10, 44]} />
            <meshStandardMaterial color="#C8A262" metalness={0.95} roughness={0.16} />
          </mesh>
        </group>
      )}

      {/* Clean Floating Luxury Label on Hover or Focus */}
      {isActive && activeModal === null && (
        <Html position={[0, py + 0.94, 0]} center distanceFactor={9} zIndexRange={[25, 0]}>
          <div
            onClick={handleClick}
            className="cursor-pointer glass-panel-strong px-4 py-2 rounded-full shadow-2xl border border-aether-gold/60 flex items-center gap-3 whitespace-nowrap animate-fadeIn pointer-events-auto"
          >
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/40 flex-shrink-0"
              style={{ backgroundColor: colorway.primary }}
            />
            <div className="flex flex-col">
              <span className="font-display text-[11px] font-semibold tracking-[0.14em] text-white uppercase">
                {product.name}
              </span>
              <span className="font-mono text-[10px] text-aether-gold-light">
                ${product.price.toLocaleString()} • Inspect 360°
              </span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

export const ProductDisplays: React.FC = () => {
  const travertine = useMemo(() => pbrTextures.getTravertinePBR(2, 2), []);
  const darkMarble = useMemo(() => pbrTextures.getDarkMarblePBR(2, 2), []);
  const vitrineMaterial = useMemo(() => createVitrineGlassMaterial(), []);
  const { pedestalGeo, bellDomeGeo } = useMemo(() => buildDisplayGeometries(), []);

  useEffect(() => {
    return () => {
      vitrineMaterial.dispose();
      pedestalGeo.dispose();
      bellDomeGeo.dispose();
    };
  }, [vitrineMaterial, pedestalGeo, bellDomeGeo]);

  return (
    <group name="product-displays">
      {STORE_PRODUCTS.map((product) => (
        <ProductStation
          key={product.id}
          product={product}
          pedestalGeo={pedestalGeo}
          bellDomeGeo={bellDomeGeo}
          vitrineMaterial={vitrineMaterial}
          travertine={travertine}
          darkMarble={darkMarble}
        />
      ))}
    </group>
  );
};
