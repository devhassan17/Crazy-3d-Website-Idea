import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { X, Heart, ShoppingBag, Check, RotateCw, ArrowUpRight } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { CREATOR_CONFIG } from '../../config/creator';
import { SculptedProductModel } from '../3d/models/ProductModels';

export const ProductStudioModal: React.FC = () => {
  const {
    selectedProduct,
    closeModal,
    selectedColorways,
    setProductColorway,
    addToCart,
    wishlistIds,
    toggleWishlist,
    lightingMood
  } = useStore();

  const isNight = lightingMood === 'night';

  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedSizeIdx(0);
    setJustAdded(false);
  }, [selectedProduct?.id]);

  if (!selectedProduct) return null;

  const activeColorId = selectedColorways[selectedProduct.id] || selectedProduct.colorways[0].id;
  const activeColorway =
    selectedProduct.colorways.find((c) => c.id === activeColorId) || selectedProduct.colorways[0];

  const activeSize = selectedProduct.sizes[selectedSizeIdx] || selectedProduct.sizes[0];
  const isWishlisted = wishlistIds.includes(selectedProduct.id);

  const handleAdd = (redirectBuy = false) => {
    addToCart(selectedProduct, activeColorway, activeSize, 1);
    if (redirectBuy) {
      window.open(CREATOR_CONFIG.pricingUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-[#171614]/55 backdrop-blur-sm animate-fadeIn overflow-y-auto"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl editorial-sheet text-[#171614] rounded-sm shadow-2xl overflow-hidden my-auto grid grid-cols-1 lg:grid-cols-12"
      >
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 z-20 p-2 rounded-sm hover:bg-black/5 text-[#6B645B] hover:text-[#171614] transition-colors"
          title="Close (Esc)"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Photorealistic Commercial Studio 360° Turntable */}
        <div
          className={`lg:col-span-6 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[580px] border-b lg:border-b-0 lg:border-r transition-colors ${
            isNight
              ? 'bg-gradient-to-b from-[#1C1A17] via-[#131210] to-[#0B0A09] border-[#2C2824]'
              : 'bg-gradient-to-b from-[#EDE7DD] via-[#E2DACD] to-[#D4CABA] border-[#DED7CB]'
          }`}
        >
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            {selectedProduct.badge && (
              <span
                className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-sm ${
                  isNight ? 'bg-[#F5F2EB] text-[#141311]' : 'bg-[#171614] text-[#F7F4EE]'
                }`}
              >
                {selectedProduct.badge}
              </span>
            )}
            <span
              className={`font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-sm border ${
                isNight
                  ? 'bg-[#171614]/85 border-white/15 text-[#D8D1C6]'
                  : 'bg-[#F7F4EE]/85 border-black/10 text-[#6B645B]'
              }`}
            >
              360° Macro View
            </span>
          </div>

          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0.95, 0.72, 1.35], fov: 35 }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: isNight ? 1.15 : 1.08
            }}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            <Suspense fallback={null}>
              {/* 3-Point Commercial Photography Softbox Environment */}
              <Environment frames={1} resolution={256}>
                <color attach="background" args={[isNight ? '#121110' : '#E6DFD3']} />
                {/* Overhead Diffused Key Strip */}
                <Lightformer
                  form="rect"
                  intensity={isNight ? 3.8 : 3.2}
                  color="#FFF9EE"
                  position={[0, 5.5, 1.8]}
                  rotation={[Math.PI / 2.6, 0, 0]}
                  scale={[5.5, 4.5, 1]}
                />
                {/* Warm Side Specular Rim Strip (Highlights leather grain, brass & watch lugs) */}
                <Lightformer
                  form="rect"
                  intensity={isNight ? 3.2 : 2.4}
                  color="#FFE4BC"
                  position={[-4.5, 2.2, 2.5]}
                  rotation={[0, Math.PI / 2.3, 0]}
                  scale={[4.5, 3.2, 1]}
                />
                {/* Cool Counter-Rim Fill (Separates dark silhouettes cleanly) */}
                <Lightformer
                  form="rect"
                  intensity={isNight ? 2.6 : 2.0}
                  color={isNight ? '#A8C5E8' : '#E8F0FA'}
                  position={[4.5, 2.4, -2.5]}
                  rotation={[0, -Math.PI / 1.6, 0]}
                  scale={[5, 3.5, 1]}
                />
                {/* Subtle Front Fill Card (Keeps watch dials & perfume labels crisp) */}
                <Lightformer
                  form="rect"
                  intensity={isNight ? 1.5 : 1.4}
                  color="#FFF5E6"
                  position={[0, 1.2, 5.5]}
                  rotation={[0, Math.PI, 0]}
                  scale={[4, 2.5, 1]}
                />
              </Environment>

              <ambientLight intensity={isNight ? 0.34 : 0.5} />
              <directionalLight position={[3.8, 6.2, 4.2]} intensity={isNight ? 2.1 : 1.7} color="#FFF3DF" />
              <directionalLight position={[-4.2, 3.2, -3.5]} intensity={isNight ? 1.15 : 0.8} color="#C8DDF5" />

              <group position={[0, -0.34, 0]}>
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.68, 0.72, 0.08, 48]} />
                  <meshStandardMaterial
                    color={isNight ? '#24211E' : '#DFD6C7'}
                    metalness={isNight ? 0.14 : 0.05}
                    roughness={isNight ? 0.42 : 0.5}
                  />
                </mesh>
                <mesh position={[0, 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.67, 0.006, 10, 64]} />
                  <meshStandardMaterial color="#C8A262" metalness={0.92} roughness={0.2} />
                </mesh>

                <SculptedProductModel
                  modelType={selectedProduct.modelType}
                  colorway={activeColorway}
                  scale={1.32}
                />

                <ContactShadows
                  position={[0, 0.005, 0]}
                  opacity={isNight ? 0.72 : 0.42}
                  scale={2.5}
                  blur={2.2}
                  far={1.5}
                  color={isNight ? '#000000' : '#3B3127'}
                />
              </group>

              <OrbitControls
                enablePan={false}
                minDistance={0.95}
                maxDistance={2.6}
                minPolarAngle={0.25}
                maxPolarAngle={Math.PI / 2 - 0.05}
                autoRotate={autoRotate}
                autoRotateSpeed={1.25}
              />
            </Suspense>
          </Canvas>

          <div className="absolute bottom-4 inset-x-4 z-10 flex items-center justify-between">
            <span
              className={`font-mono text-[10px] px-2.5 py-1 rounded-sm border ${
                isNight
                  ? 'text-[#CFC8BC] bg-[#141311]/85 border-white/15'
                  : 'text-[#5C554C] bg-[#F7F4EE]/80 border-black/10'
              }`}
            >
              Drag to rotate · Scroll to zoom
            </span>
            <button
              onClick={() => setAutoRotate((v) => !v)}
              className={`px-2.5 py-1 rounded-sm font-mono text-[10px] uppercase tracking-wider border inline-flex items-center gap-1.5 transition-colors ${
                isNight
                  ? 'bg-[#141311]/85 border-white/15 text-[#F5F2EB] hover:bg-[#23211E]'
                  : 'bg-[#F7F4EE]/80 border-black/10 text-[#171614] hover:bg-[#F7F4EE]'
              }`}
            >
              <RotateCw className="w-3 h-3" />
              <span>{autoRotate ? 'Spinning' : 'Paused'}</span>
            </button>
          </div>
        </div>

        {/* Right: Clean Editorial Details */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between max-h-[82vh] overflow-y-auto">
          <div className="space-y-5">
            <div className="flex items-center justify-between pr-8">
              <span className="font-mono text-[10px] text-[#6B645B] tracking-[0.18em] uppercase">
                {selectedProduct.department} / {selectedProduct.sku}
              </span>
              <span className="font-mono text-[10px] text-[#6B645B]">
                {selectedProduct.stock} in stock
              </span>
            </div>

            <div>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#171614] leading-tight">
                {selectedProduct.name}
              </h2>
              <p className="font-sans text-xs sm:text-sm text-[#6B645B] mt-1">
                {selectedProduct.subtitle}
              </p>

              <div className="flex items-baseline gap-3 mt-3">
                <span className="font-sans text-2xl font-medium text-[#171614]">
                  ${selectedProduct.price.toLocaleString()}
                </span>
                {selectedProduct.compareAtPrice && (
                  <span className="font-mono text-sm text-[#9B9286] line-through">
                    ${selectedProduct.compareAtPrice.toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {/* Live Finish Swatches */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#6B645B]">
                  Finish
                </span>
                <span className="font-sans text-xs text-[#171614]">{activeColorway.name}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {selectedProduct.colorways.map((cw) => {
                  const selected = cw.id === activeColorway.id;
                  return (
                    <button
                      key={cw.id}
                      onClick={() => setProductColorway(selectedProduct.id, cw.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-sm border text-xs transition-colors ${
                        selected
                          ? 'bg-[#171614] border-[#171614] text-[#F7F4EE]'
                          : 'bg-white/60 border-[#DED7CB] text-[#171614] hover:border-[#171614]/40'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: cw.primary }}
                      />
                      <span>{cw.name.split('/')[0].trim()}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size / Edition */}
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#6B645B] mb-2">
                Size / Option
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedProduct.sizes.map((size, idx) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSizeIdx(idx)}
                    className={`px-3 py-1.5 rounded-sm font-mono text-[11px] border transition-colors ${
                      selectedSizeIdx === idx
                        ? 'bg-[#171614] text-[#F7F4EE] border-[#171614]'
                        : 'bg-white/60 border-[#DED7CB] text-[#171614] hover:border-[#171614]/40'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <p className="font-sans text-xs sm:text-sm text-[#4A453E] leading-relaxed">
              {selectedProduct.description}
            </p>

            {/* Specification Table */}
            <div className="border-t border-[#DED7CB] pt-3 grid grid-cols-2 gap-y-2.5 gap-x-4">
              {selectedProduct.specs.map((spec) => (
                <div key={spec.label}>
                  <div className="font-mono text-[9px] uppercase tracking-widest text-[#8C8377]">
                    {spec.label}
                  </div>
                  <div className="font-sans text-xs text-[#171614] mt-0.5">{spec.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-6 mt-6 border-t border-[#DED7CB] space-y-2.5">
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleWishlist(selectedProduct.id)}
                className={`p-3.5 rounded-sm border transition-colors ${
                  isWishlisted
                    ? 'bg-[#171614] border-[#171614] text-[#F7F4EE]'
                    : 'bg-white/70 border-[#DED7CB] text-[#171614] hover:border-[#171614]'
                }`}
                title="Save to wishlist"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={() => handleAdd(false)}
                className="flex-1 py-3.5 px-4 rounded-sm border border-[#171614] bg-white hover:bg-[#EFEAE0] text-[#171614] text-xs font-medium uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleAdd(true)}
                className="py-3.5 px-5 rounded-sm bg-[#171614] hover:bg-[#2C2A27] text-[#F7F4EE] text-xs font-medium uppercase tracking-[0.14em] flex items-center justify-center gap-1.5 transition-colors"
                title="Proceed to managemyweb.co/pricing"
              >
                <span>Buy Now</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            <p className="font-mono text-[10px] text-[#6B645B] text-center">
              Purchasing redirects to managemyweb.co/pricing
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
