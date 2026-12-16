import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  X,
  Heart,
  ShoppingBag,
  Check,
  RotateCw,
  ShieldCheck,
  Truck,
  Sparkles,
  Star
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { SculptedProductModel } from '../3d/models/ProductModels';

/**
 * Interactive 360° WebGL Product Turntable Studio Modal:
 * Renders the live sculpted 3D product inside a dedicated studio-lit canvas
 * with OrbitControls, real-time colorway/material swapping, size selection,
 * specs, wishlist, and instant Add to Bag / Express Buy Now.
 */
export const ProductStudioModal: React.FC = () => {
  const {
    selectedProduct,
    closeModal,
    selectedColorways,
    setProductColorway,
    addToCart,
    openModal,
    wishlistIds,
    toggleWishlist
  } = useStore();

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

  const handleAdd = (goCheckout = false) => {
    addToCart(selectedProduct, activeColorway, activeSize, 1);
    if (goCheckout) {
      openModal('checkout');
      return;
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/75 backdrop-blur-md animate-fadeIn overflow-y-auto"
      onClick={closeModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl glass-panel-strong rounded-3xl shadow-[0_35px_120px_rgba(0,0,0,0.9)] border border-white/15 overflow-hidden my-auto grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Close Button */}
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-white hover:text-black text-gray-300 border border-white/15 transition-all"
          title="Close Studio (Esc)"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ======================================================== */}
        {/* LEFT: LIVE 360° INTERACTIVE WEBGL TURNTABLE STUDIO       */}
        {/* ======================================================== */}
        <div className="lg:col-span-6 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[580px] bg-gradient-to-b from-[#EAE3D7] via-[#D8CFC2] to-[#BEB3A3] border-b lg:border-b-0 lg:border-r border-white/10">
          {/* Top Studio Badges */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            {selectedProduct.badge && (
              <span className="bg-aether-gold text-aether-obsidian font-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
                {selectedProduct.badge}
              </span>
            )}
            <span className="bg-black/60 border border-white/15 text-gray-200 font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full">
              360° LIVE WEBGL
            </span>
          </div>

          {/* Dedicated Studio Canvas */}
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0.95, 0.72, 1.35], fov: 36 }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15
            }}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            <Suspense fallback={null}>
              <Environment frames={1} resolution={256}>
                <Lightformer
                  form="rect"
                  intensity={3.5}
                  color="#FFFFFF"
                  position={[0, 5, 2]}
                  rotation={[Math.PI / 3, 0, 0]}
                  scale={[6, 6, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={2.8}
                  color="#F5D78E"
                  position={[-4, 2, 2]}
                  rotation={[0, Math.PI / 2, 0]}
                  scale={[5, 3, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={2.2}
                  color="#93C5FD"
                  position={[4, 2, -2]}
                  rotation={[0, -Math.PI / 2, 0]}
                  scale={[5, 3, 1]}
                />
              </Environment>

              <ambientLight intensity={0.45} />
              <directionalLight position={[4, 6, 4]} intensity={1.9} color="#FFF8EC" />
              <directionalLight position={[-4, 3, -3]} intensity={0.9} color="#BAE6FD" />

              {/* Warm Honed Stone Architectural Turntable */}
              <group position={[0, -0.34, 0]}>
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.68, 0.72, 0.08, 48]} />
                  <meshStandardMaterial color="#DFD5C5" metalness={0.08} roughness={0.44} />
                </mesh>
                <mesh position={[0, 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.67, 0.008, 10, 64]} />
                  <meshStandardMaterial color="#C8A262" metalness={0.95} roughness={0.14} />
                </mesh>

                <SculptedProductModel
                  modelType={selectedProduct.modelType}
                  colorway={activeColorway}
                  scale={1.32}
                />

                <ContactShadows position={[0, 0.005, 0]} opacity={0.45} scale={2.5} blur={2.4} far={1.5} color="#3B3127" />
              </group>

              <OrbitControls
                enablePan={false}
                minDistance={0.95}
                maxDistance={2.6}
                minPolarAngle={0.25}
                maxPolarAngle={Math.PI / 2 - 0.05}
                autoRotate={autoRotate}
                autoRotateSpeed={1.8}
              />
            </Suspense>
          </Canvas>

          {/* Bottom Turntable Controls */}
          <div className="absolute bottom-4 inset-x-4 z-10 flex items-center justify-between">
            <span className="font-mono text-[10px] text-gray-400 uppercase tracking-wider bg-black/55 px-3 py-1 rounded-full border border-white/10">
              Drag to Spin • Scroll to Zoom
            </span>
            <button
              onClick={() => setAutoRotate((v) => !v)}
              className={`px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider border flex items-center gap-1.5 transition-all ${
                autoRotate
                  ? 'bg-aether-gold/20 border-aether-gold/50 text-aether-gold-light'
                  : 'bg-black/55 border-white/15 text-gray-400'
              }`}
            >
              <RotateCw className={`w-3 h-3 ${autoRotate ? 'animate-spin' : ''}`} style={{ animationDuration: '5s' }} />
              <span>{autoRotate ? 'Auto-Spin' : 'Paused'}</span>
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT: LUXURY E-COMMERCE DETAILS & CONFIGURATOR          */}
        {/* ======================================================== */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between max-h-[82vh] overflow-y-auto">
          <div className="space-y-5">
            {/* SKU & Rating Row */}
            <div className="flex items-center justify-between pr-8">
              <span className="font-mono text-[11px] text-aether-gold tracking-[0.2em] uppercase">
                {selectedProduct.department} • {selectedProduct.sku}
              </span>
              <div className="flex items-center gap-1 text-xs text-gray-300">
                <Star className="w-3.5 h-3.5 fill-aether-gold text-aether-gold" />
                <span className="font-semibold text-white">{selectedProduct.rating.toFixed(1)}</span>
                <span className="text-gray-400">({selectedProduct.reviewCount})</span>
              </div>
            </div>

            {/* Product Title & Price */}
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-wider text-white uppercase">
                {selectedProduct.name}
              </h2>
              <p className="font-sans text-xs sm:text-sm text-gray-400 mt-1">
                {selectedProduct.subtitle}
              </p>

              <div className="flex items-baseline gap-3 mt-3">
                <span className="font-display text-3xl font-semibold text-white">
                  ${selectedProduct.price.toLocaleString()}
                </span>
                {selectedProduct.compareAtPrice && (
                  <span className="font-mono text-sm text-gray-500 line-through">
                    ${selectedProduct.compareAtPrice.toLocaleString()}
                  </span>
                )}
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  In Stock ({selectedProduct.stock} Available)
                </span>
              </div>
            </div>

            {/* Live 3D Finish / Colorway Swatches */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-gray-400">
                  Live 3D Finish / Colorway
                </span>
                <span className="font-display text-xs text-aether-gold-light font-medium">
                  {activeColorway.name}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                {selectedProduct.colorways.map((cw) => {
                  const selected = cw.id === activeColorway.id;
                  return (
                    <button
                      key={cw.id}
                      onClick={() => setProductColorway(selectedProduct.id, cw.id)}
                      className={`group flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                        selected
                          ? 'bg-white/10 border-aether-gold text-white shadow-lg'
                          : 'bg-white/[0.03] border-white/10 text-gray-400 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-white/30 shadow-inner"
                        style={{
                          background: `linear-gradient(135deg, ${cw.primary} 55%, ${cw.accent} 55%)`
                        }}
                      />
                      <span className="font-sans text-xs">{cw.name.split('/')[0].trim()}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size / Edition Selector */}
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-gray-400 mb-2">
                Select Size / Edition
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedProduct.sizes.map((size, idx) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSizeIdx(idx)}
                    className={`px-3.5 py-2 rounded-xl font-mono text-xs border transition-all ${
                      selectedSizeIdx === idx
                        ? 'bg-white text-aether-obsidian border-white font-semibold'
                        : 'bg-white/[0.03] border-white/15 text-gray-300 hover:border-white/40'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Description & Architectural Specs */}
            <p className="font-sans text-xs sm:text-sm text-gray-300 leading-relaxed">
              {selectedProduct.description}
            </p>

            <div className="grid grid-cols-2 gap-2">
              {selectedProduct.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2"
                >
                  <div className="font-mono text-[9px] uppercase tracking-widest text-gray-400">
                    {spec.label}
                  </div>
                  <div className="font-sans text-xs text-gray-100 font-medium mt-0.5 truncate">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons Footer */}
          <div className="pt-6 mt-6 border-t border-white/10 space-y-3">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => toggleWishlist(selectedProduct.id)}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isWishlisted
                    ? 'bg-aether-gold/15 border-aether-gold text-aether-gold'
                    : 'bg-white/5 border-white/15 text-gray-300 hover:text-white hover:border-white/30'
                }`}
                title="Save to Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              <button
                onClick={() => handleAdd(false)}
                className={`flex-1 py-3.5 px-5 rounded-2xl font-display text-sm font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                  justAdded
                    ? 'bg-emerald-500 text-black'
                    : 'bg-white hover:bg-aether-travertine text-aether-obsidian'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag • ${selectedProduct.price.toLocaleString()}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleAdd(true)}
                className="hidden sm:flex bg-aether-gold hover:bg-aether-gold-light text-aether-obsidian py-3.5 px-5 rounded-2xl font-display text-sm font-semibold uppercase tracking-wider items-center gap-1.5 transition-all active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] font-sans text-gray-400 pt-1">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-aether-gold" />
                Complimentary Express Courier over $500
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Authenticity Guaranteed
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

