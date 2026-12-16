import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { STORE_PRODUCTS } from '../../data/catalog';
import { StoreProduct } from '../../types';
import { useStore } from '../../store/useStore';
import { pbrTextures } from '../../utils/pbrTextures';
import { createVitrineGlassMaterial } from './shaders';
import { SculptedProductModel } from './models/ProductModels';

/**
 * Shared Lathe-turned sculpted stone pedestal column & hand-blown glass bell dome geometries.
 */
function buildDisplayGeometries() {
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

  const domePts: THREE.Vector2[] = [
    new THREE.Vector2(0.47, 0.0),
    new THREE.Vector2(0.47, 0.46)
  ];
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
  const lightingMood = useStore((s) => s.lightingMood);
  const selectedColorwayId = useStore((s) => s.selectedColorways[product.id]);
  const isNight = lightingMood === 'night';

  const [hovered, setHovered] = useState(false);
  const modelWrapRef = useRef<THREE.Group>(null);

  const colorway =
    product.colorways.find((c) => c.id === selectedColorwayId) || product.colorways[0];

  const isFocused = focusedProductId === product.id;
  const isActive = hovered || isFocused;
  const isIslandItem = product.department === 'fragrance';
  const isFootwear = product.department === 'footwear';
  const [px, py, pz] = product.display.position;

  // Natural grounded presentation — subtle gentle turn ONLY on active hover/focus (zero levitation!)
  useFrame(({ clock }, rawDelta) => {
    if (!modelWrapRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    const targetRot = product.display.rotationY + (isActive ? Math.sin(t * 1.1) * 0.16 : 0);
    modelWrapRef.current.rotation.y += (targetRot - modelWrapRef.current.rotation.y) * Math.min(1, dt * 6);

    const targetScale = isActive ? 1.035 : 1.0;
    const cur = modelWrapRef.current.scale.x;
    modelWrapRef.current.scale.setScalar(cur + (targetScale - cur) * Math.min(1, dt * 8));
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
            {isFootwear ? (
              <meshStandardMaterial
                map={travertine.map}
                normalMap={travertine.normalMap}
                roughnessMap={travertine.roughnessMap}
                roughness={0.54}
              />
            ) : (
              <meshStandardMaterial
                map={darkMarble.map}
                normalMap={darkMarble.normalMap}
                roughnessMap={darkMarble.roughnessMap}
                roughness={0.36}
                metalness={0.18}
              />
            )}
          </mesh>

          {/* Subtle Recessed Brass Rim on Pedestal Crown */}
          <mesh position={[0, 1.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.59, 0.01, 12, 48]} />
            <meshStandardMaterial color="#B89660" metalness={0.92} roughness={0.22} />
          </mesh>

          {/* Physical Real-Life Brass & Stone Display Riser for Footwear (Grounded Flush!) */}
          {isFootwear && (
            <group position={[0, 1.09, 0]} rotation={[0, product.display.rotationY, 0]}>
              <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.38, 0.4, 0.09, 36]} />
                <meshStandardMaterial color={isNight ? '#D9D1C4' : '#F2ECE2'} roughness={0.54} />
              </mesh>
              <mesh position={[0, 0.091, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.375, 0.006, 8, 36]} />
                <meshStandardMaterial color="#B89660" metalness={0.9} roughness={0.22} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* Grounded Sculpted 3D Product */}
      <group position={[0, py, 0]}>
        <group ref={modelWrapRef} rotation={[0, product.display.rotationY, 0]}>
          <SculptedProductModel
            modelType={product.modelType}
            colorway={colorway}
            scale={isFootwear ? 1.15 : 1.08}
          />
        </group>
      </group>

      {/* Hand-Blown Curved Glass Bell Cloche / Dome (Watches & Eyewear) */}
      {product.display.hasVitrine && (
        <group position={[0, 1.09, 0]}>
          <mesh geometry={bellDomeGeo} material={vitrineMaterial} />
          <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.47, 0.011, 10, 44]} />
            <meshStandardMaterial color="#B89660" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* Minimalist Museum Gallery Card on Hover/Focus (Adapts to Night & Day Moods) */}
      {isActive && activeModal === null && (
        <Html position={[0, py + 0.9, 0]} center distanceFactor={9} zIndexRange={[25, 0]}>
          <div
            onClick={handleClick}
            className={`cursor-pointer backdrop-blur-md px-3.5 py-2 rounded-sm shadow-xl border flex items-center gap-3 whitespace-nowrap animate-fadeIn pointer-events-auto ${
              isNight
                ? 'bg-[#141311]/92 border-white/15 text-[#F5F2EB]'
                : 'bg-[#F7F4EE]/95 border-black/15 text-[#151412]'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full border flex-shrink-0 ${
                isNight ? 'border-white/30' : 'border-black/20'
              }`}
              style={{ backgroundColor: colorway.primary }}
            />
            <div className="flex flex-col">
              <span className="font-sans text-xs font-medium leading-tight">
                {product.name}
              </span>
              <span
                className={`font-mono text-[10px] mt-0.5 ${
                  isNight ? 'text-[#B5AEA2]' : 'text-[#6B645B]'
                }`}
              >
                ${product.price.toLocaleString()} — Inspect in 3D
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
