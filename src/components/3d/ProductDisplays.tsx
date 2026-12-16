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

interface ProductStationProps {
  product: StoreProduct;
  vitrineMaterial: THREE.ShaderMaterial;
  travertine: ReturnType<typeof pbrTextures.getTravertinePBR>;
  darkMarble: ReturnType<typeof pbrTextures.getDarkMarblePBR>;
}

const ProductStation: React.FC<ProductStationProps> = ({
  product,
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
  const haloMat = useMemo(() => createPlinthHaloMaterial('#D4AF37'), []);

  useEffect(() => {
    return () => {
      haloMat.dispose();
    };
  }, [haloMat]);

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
      // Gentle museum turntable rotation & levitation for footwear
      const baseRot = product.display.rotationY;
      if (product.display.floatAnimation) {
        modelWrapRef.current.position.y = Math.sin(t * 1.8 + pz) * 0.045;
        modelWrapRef.current.rotation.y = baseRot + Math.sin(t * 0.65 + pz) * 0.25;
      } else {
        modelWrapRef.current.rotation.y = baseRot + (isActive ? Math.sin(t * 1.2) * 0.3 : 0);
      }

      const targetScale = isActive ? 1.07 : 1.0;
      const cur = modelWrapRef.current.scale.x;
      const next = cur + (targetScale - cur) * Math.min(1, dt * 10);
      modelWrapRef.current.scale.setScalar(next);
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
      {/* Dedicated Architectural Monolith Pedestal for Wall Galleries (Footwear, Tech, Horology) */}
      {!isIslandItem && (
        <group>
          {/* Recessed Shadow Plinth Base + Warm LED Rim */}
          <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.02, 0.12, 1.02]} />
            <meshStandardMaterial color="#0D0F14" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.125, 0]}>
            <boxGeometry args={[1.06, 0.02, 1.06]} />
            <meshStandardMaterial
              color="#FFF"
              emissive={isActive ? '#F5C36B' : '#B87D4B'}
              emissiveIntensity={isActive ? 2.6 : 1.4}
              toneMapped={false}
            />
          </mesh>

          {/* Pedestal Column — Travertine for Footwear, Dark Marble for Tech & Horology */}
          <mesh position={[0, 0.59, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.92, 1.18]} />
            {product.department === 'footwear' ? (
              <meshStandardMaterial
                map={travertine.map}
                normalMap={travertine.normalMap}
                roughnessMap={travertine.roughnessMap}
                roughness={0.48}
              />
            ) : (
              <meshStandardMaterial
                map={darkMarble.map}
                normalMap={darkMarble.normalMap}
                roughnessMap={darkMarble.roughnessMap}
                roughness={0.32}
                metalness={0.25}
              />
            )}
          </mesh>

          {/* Chamfered Brushed Brass Top Frame */}
          <mesh position={[0, 1.07, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.22, 0.04, 1.22]} />
            <meshStandardMaterial color="#181B22" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.055, 0]}>
            <boxGeometry args={[1.24, 0.015, 1.24]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      )}

      {/* Custom GLSL Animated Hover / Focus Halo Ring on Top of Pedestal / Island */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, isIslandItem ? 0.955 : 1.095, 0]}
        material={haloMat}
      >
        <planeGeometry args={[1.1, 1.1]} />
      </mesh>

      {/* Sculpted Multi-Part 3D Luxury Product */}
      <group position={[0, py, 0]}>
        <group ref={modelWrapRef} rotation={[0, product.display.rotationY, 0]}>
          <SculptedProductModel
            modelType={product.modelType}
            colorway={colorway}
            scale={product.department === 'footwear' ? 1.18 : 1.12}
          />
        </group>
      </group>

      {/* Frameless Museum Glass Vitrine with Custom Fresnel Shader (Horology & Optics) */}
      {product.display.hasVitrine && (
        <group position={[0, 1.56, 0]}>
          <mesh material={vitrineMaterial}>
            <boxGeometry args={[1.08, 0.94, 1.08]} />
          </mesh>
          {/* Minimalist Corner Hairline Brass Frame Top */}
          <mesh position={[0, 0.47, 0]}>
            <boxGeometry args={[1.1, 0.018, 1.1]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.14} />
          </mesh>
        </group>
      )}

      {/* Whisper-Clean Floating Luxury Price Tag (Shown ONLY on Hover or Focus, Hidden When Modal Open) */}
      {isActive && activeModal === null && (
        <Html position={[0, py + 0.92, 0]} center distanceFactor={9} zIndexRange={[25, 0]}>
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
                ${product.price.toLocaleString()} • Click to Inspect 360°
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

  useEffect(() => {
    return () => {
      vitrineMaterial.dispose();
    };
  }, [vitrineMaterial]);

  return (
    <group name="product-displays">
      {STORE_PRODUCTS.map((product) => (
        <ProductStation
          key={product.id}
          product={product}
          vitrineMaterial={vitrineMaterial}
          travertine={travertine}
          darkMarble={darkMarble}
        />
      ))}
    </group>
  );
};

