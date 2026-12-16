import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ProductColorway, ProductModelType } from '../../../types';

interface SculptedProductProps {
  modelType: ProductModelType;
  colorway: ProductColorway;
  scale?: number;
}

/**
 * 1. SCULPTED 3D DESIGNER SNEAKER (Runner / High-Top / Minimalist Monolith)
 */
const SneakerSculpture: React.FC<{
  variant: 'runner' | 'high' | 'minimal';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  const isHigh = variant === 'high';
  const isMinimal = variant === 'minimal';

  return (
    <group position={[0, 0.08, 0]}>
      {/* Sculpted Outsole & Tread Base */}
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 0.055, 0.27]} />
        <meshStandardMaterial color={colorway.secondary} roughness={0.62} metalness={0.08} />
      </mesh>
      {/* Rounded Toe Rocker Tip */}
      <mesh position={[0.37, 0.05, 0]} rotation={[0, 0, 0.25]} castShadow>
        <cylinderGeometry args={[0.132, 0.132, 0.06, 16]} />
        <meshStandardMaterial color={colorway.secondary} roughness={0.6} />
      </mesh>
      {/* Flared Sculpted Heel Midsole Cushion */}
      <mesh position={[-0.28, 0.095, 0]} castShadow>
        <boxGeometry args={[0.32, 0.11, 0.28]} />
        <meshPhysicalMaterial color={colorway.primary} roughness={0.35} clearcoat={0.25} />
      </mesh>
      {/* Midfoot Aerodynamic Midsole Bridge */}
      <mesh position={[0.08, 0.08, 0]} castShadow>
        <boxGeometry args={[0.48, 0.08, 0.255]} />
        <meshPhysicalMaterial color={colorway.primary} roughness={0.38} clearcoat={0.2} />
      </mesh>

      {/* Split Carbon / Metallic Midsole Accent Plate */}
      <mesh position={[-0.08, 0.075, 0]}>
        <boxGeometry args={[0.44, 0.025, 0.275]} />
        <meshStandardMaterial color={colorway.accent} metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Upper Vamp & Sculpted Toe Box */}
      <mesh position={[0.18, 0.155, 0]} rotation={[0, 0, -0.14]} castShadow>
        <boxGeometry args={[0.38, 0.11, 0.23]} />
        <meshStandardMaterial color={colorway.primary} roughness={isMinimal ? 0.85 : 0.45} />
      </mesh>
      <mesh position={[0.34, 0.13, 0]} scale={[1.15, 0.62, 0.96]} castShadow>
        <sphereGeometry args={[0.12, 16, 12]} />
        <meshStandardMaterial color={colorway.primary} roughness={isMinimal ? 0.85 : 0.45} />
      </mesh>

      {/* Mid-Quarter Upper Body & Heel Counter */}
      <mesh position={[-0.14, isHigh ? 0.29 : 0.22, 0]} castShadow>
        <boxGeometry args={[0.34, isHigh ? 0.3 : 0.17, 0.235]} />
        <meshStandardMaterial color={colorway.primary} roughness={0.42} />
      </mesh>

      {/* Sculpted Padded Ankle Collar Rim */}
      <mesh position={[-0.17, isHigh ? 0.44 : 0.305, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.105, 0.032, 12, 24]} />
        <meshStandardMaterial color={colorway.secondary} roughness={0.65} />
      </mesh>

      {/* Raised Sculpted Tongue */}
      <mesh position={[0.02, isHigh ? 0.38 : 0.29, 0]} rotation={[0, 0, -0.42]} castShadow>
        <boxGeometry args={[0.05, isHigh ? 0.28 : 0.18, 0.14]} />
        <meshStandardMaterial color={colorway.secondary} roughness={0.5} />
      </mesh>

      {/* Side Architectural Signature Overlay Bars (Both Sides) */}
      {[-0.124, 0.124].map((zSide, idx) => (
        <group key={`side-${idx}`} position={[0.02, 0.19, zSide]}>
          <mesh rotation={[0, 0, 0.24]}>
            <boxGeometry args={[0.32, 0.038, 0.015]} />
            <meshStandardMaterial color={colorway.accent} metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[-0.18, 0.04, 0]}>
            <boxGeometry args={[0.11, 0.09, 0.014]} />
            <meshStandardMaterial color={colorway.secondary} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Angled Laces or High-Top Ankle Strap */}
      {!isMinimal &&
        [0, 1, 2, 3].map((i) => (
          <mesh
            key={`lace-${i}`}
            position={[0.17 - i * 0.055, 0.21 + i * 0.028, 0]}
            rotation={[0, 0, -0.35]}
          >
            <boxGeometry args={[0.022, 0.014, 0.16]} />
            <meshStandardMaterial color={colorway.accent} roughness={0.5} />
          </mesh>
        ))}

      {isHigh && (
        <mesh position={[-0.13, 0.39, 0]}>
          <boxGeometry args={[0.25, 0.05, 0.25]} />
          <meshStandardMaterial color={colorway.accent} metalness={0.82} roughness={0.22} />
        </mesh>
      )}

      {/* Metallic Heel Stabilizer Clip & Pull Tab */}
      <mesh position={[-0.315, 0.16, 0]}>
        <boxGeometry args={[0.04, 0.09, 0.245]} />
        <meshStandardMaterial color={colorway.accent} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[-0.31, isHigh ? 0.48 : 0.34, 0]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.025, 0.09, 0.045]} />
        <meshStandardMaterial color={colorway.accent} roughness={0.5} />
      </mesh>
    </group>
  );
};

/**
 * 2. AETHER STUDIO ONE — CNC-ANODIZED REFERENCE ANC HEADPHONES ON STAND
 */
const HeadphonesSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  const metal = colorway.metalness ?? 0.9;
  const rough = colorway.roughness ?? 0.2;

  return (
    <group>
      {/* Minimalist Weighted Studio Stand */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.19, 0.035, 32]} />
        <meshStandardMaterial color="#14161C" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.33, -0.05]} castShadow>
        <cylinderGeometry args={[0.015, 0.018, 0.62, 12]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.64, -0.02]}>
        <boxGeometry args={[0.09, 0.025, 0.09]} />
        <meshStandardMaterial color="#181B22" roughness={0.5} />
      </mesh>

      {/* Headphone Assembly */}
      <group position={[0, 0.44, 0.02]}>
        {/* Sculpted Arched Metallic Headband */}
        <mesh position={[0, 0.02, 0]} castShadow>
          <torusGeometry args={[0.205, 0.022, 14, 40, Math.PI]} />
          <meshPhysicalMaterial color={colorway.primary} metalness={metal} roughness={rough} clearcoat={0.5} />
        </mesh>
        {/* Inner Plush Leather Headband Pad */}
        <mesh position={[0, 0.012, 0]}>
          <torusGeometry args={[0.186, 0.016, 10, 32, Math.PI * 0.85]} />
          <meshStandardMaterial color={colorway.secondary} roughness={0.75} />
        </mesh>

        {/* Left & Right Telescoping Forks + Sculpted Earcups */}
        {[-1, 1].map((side) => (
          <group key={`cup-${side}`} position={[side * 0.2, -0.09, 0]} rotation={[0, 0, side * 0.14]}>
            {/* Brushed Metal Yoke Stem */}
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.14, 10]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.95} roughness={0.14} />
            </mesh>
            {/* Outer Anodized Aluminum Earcup Shell */}
            <mesh position={[side * 0.018, -0.03, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.25, 1, 1.0]} castShadow>
              <cylinderGeometry args={[0.105, 0.092, 0.055, 28]} />
              <meshPhysicalMaterial color={colorway.primary} metalness={metal} roughness={rough} clearcoat={0.6} />
            </mesh>
            {/* Precision Gold Acoustic Trim Ring */}
            <mesh position={[side * 0.046, -0.03, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.0, 1.24, 1]}>
              <torusGeometry args={[0.082, 0.006, 10, 32]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.96} roughness={0.12} />
            </mesh>
            {/* Plush Lambskin Memory-Foam Ear Cushion */}
            <mesh position={[-side * 0.022, -0.03, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.0, 1.24, 1]}>
              <torusGeometry args={[0.088, 0.028, 14, 28]} />
              <meshStandardMaterial color={colorway.secondary} roughness={0.72} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/**
 * 3. RESONANCE 360° — SCULPTURAL ARCHITECTURAL ACOUSTIC SPEAKER
 */
const SpeakerSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  return (
    <group>
      {/* Machined Heavy Base Pedestal */}
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.26, 0.07, 36]} />
        <meshStandardMaterial color={colorway.secondary} metalness={0.9} roughness={0.2} />
      </mesh>
      {/* Floating Glowing Ambient Status Ring */}
      <mesh position={[0, 0.078, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.235, 0.008, 10, 48]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={colorway.accent}
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      {/* Main Tapered Kvadrat Acoustic Body */}
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.175, 0.23, 0.52, 36]} />
        <meshStandardMaterial color={colorway.primary} roughness={0.78} metalness={0.12} />
      </mesh>
      {/* Sculpted Vertical Acoustic Ribs */}
      {Array.from({ length: 12 }).map((_, i) => {
        const ang = (i / 12) * Math.PI * 2;
        return (
          <mesh
            key={`rib-${i}`}
            position={[Math.cos(ang) * 0.202, 0.34, Math.sin(ang) * 0.202]}
            rotation={[0, -ang, 0]}
          >
            <boxGeometry args={[0.01, 0.5, 0.012]} />
            <meshStandardMaterial color={colorway.secondary} metalness={0.85} roughness={0.22} />
          </mesh>
        );
      })}
      {/* Open Upper Acoustic Lens Crown */}
      <mesh position={[0, 0.66, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.17, 0.14, 32]} />
        <meshPhysicalMaterial color={colorway.secondary} metalness={0.95} roughness={0.12} clearcoat={0.7} />
      </mesh>
      {/* Floating Top Touch Control Disc */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.185, 0.165, 0.045, 36]} />
        <meshPhysicalMaterial color={colorway.primary} metalness={0.6} roughness={0.2} clearcoat={0.8} />
      </mesh>
      {/* Brass Acoustic Pillars supporting Crown */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((ang, i) => (
        <mesh key={`pillar-${i}`} position={[Math.cos(ang) * 0.14, 0.68, Math.sin(ang) * 0.14]}>
          <cylinderGeometry args={[0.008, 0.008, 0.18, 8]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.95} roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * 4. LUMINA M1 — FULL-FRAME CNC MAGNESIUM RANGEFINDER CAMERA
 */
const CameraSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  return (
    <group position={[0, 0.17, 0]}>
      {/* Main Magnesium Camera Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.31, 0.17]} />
        <meshStandardMaterial color={colorway.secondary} roughness={0.78} metalness={0.15} />
      </mesh>
      {/* Solid Brass / Chrome Machined Top Plate */}
      <mesh position={[0, 0.145, 0]} castShadow>
        <boxGeometry args={[0.565, 0.085, 0.175]} />
        <meshPhysicalMaterial
          color={colorway.primary}
          metalness={colorway.metalness ?? 0.9}
          roughness={colorway.roughness ?? 0.18}
          clearcoat={0.5}
        />
      </mesh>
      {/* Bottom Machined Baseplate */}
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[0.565, 0.035, 0.175]} />
        <meshStandardMaterial color={colorway.primary} metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Multi-Element 35mm f/1.4 Cinema Lens Barrel */}
      <group position={[-0.03, -0.01, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
        {/* Rear Mount Flange */}
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.125, 0.128, 0.05, 32]} />
          <meshStandardMaterial color="#D4D8DF" metalness={0.96} roughness={0.12} />
        </mesh>
        {/* Main Matte Black Barrel */}
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.118, 0.12, 0.16, 32]} />
          <meshStandardMaterial color="#14161C" metalness={0.6} roughness={0.32} />
        </mesh>
        {/* Precision Brass Focus Ring */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.123, 0.123, 0.032, 32]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.94} roughness={0.18} />
        </mesh>
        {/* Lens Hood Rim */}
        <mesh position={[0, 0.135, 0]}>
          <cylinderGeometry args={[0.122, 0.118, 0.04, 32, 1, true]} />
          <meshStandardMaterial color="#101216" metalness={0.7} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        {/* Multi-Coated Aspherical Optical Glass Front Element */}
        <mesh position={[0, 0.11, 0]}>
          <sphereGeometry args={[0.095, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
          <meshPhysicalMaterial
            color="#1E3A8A"
            metalness={0.2}
            roughness={0.04}
            clearcoat={1.0}
            reflectivity={1.0}
          />
        </mesh>
      </group>

      {/* Optical Rangefinder Viewfinder Window */}
      <mesh position={[0.16, 0.135, 0.09]}>
        <boxGeometry args={[0.09, 0.055, 0.015]} />
        <meshPhysicalMaterial color="#93C5FD" metalness={0.3} roughness={0.05} clearcoat={1.0} />
      </mesh>
      {/* Signature Accent Dot */}
      <mesh position={[0.18, 0.045, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.01, 16]} />
        <meshStandardMaterial color={colorway.accent} emissive={colorway.accent} emissiveIntensity={0.4} />
      </mesh>
      {/* Top Shutter Speed & Exposure Control Dials */}
      <mesh position={[-0.17, 0.21, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.045, 20]} />
        <meshStandardMaterial color={colorway.primary} metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[-0.07, 0.205, 0]}>
        <cylinderGeometry args={[0.028, 0.028, 0.04, 16]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.95} roughness={0.15} />
      </mesh>
      {/* Hot-Shoe Mount */}
      <mesh position={[0.04, 0.195, 0]}>
        <boxGeometry args={[0.08, 0.02, 0.07]} />
        <meshStandardMaterial color="#D4D8DF" metalness={0.95} roughness={0.16} />
      </mesh>
    </group>
  );
};

/**
 * 5. LUXURY MECHANICAL TIMEPIECE (Live Ticking Hands + Sapphire Crystal)
 */
const WatchSculpture: React.FC<{
  variant: 'sport' | 'dress';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  const secondHandRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (secondHandRef.current) {
      secondHandRef.current.rotation.z = -t * 0.9;
    }
    if (minuteHandRef.current) {
      minuteHandRef.current.rotation.z = -t * 0.03 - 0.65;
    }
  });

  const isOctagon = variant === 'sport';
  const segments = isOctagon ? 8 : 36;

  return (
    <group>
      {/* Sculpted Velvet Museum Watch Stand */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.04, 0.28]} />
        <meshStandardMaterial color="#12141A" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.16, -0.02]} rotation={[-0.35, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.028, 0.28, 12]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Angled Watch Head + Bracelet Cushion Assembly */}
      <group position={[0, 0.34, 0.03]} rotation={[-0.45, 0, 0]}>
        {/* Inner Velvet Cushion */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.175, 0.175, 0.14, 24]} />
          <meshStandardMaterial color="#16181F" roughness={0.9} />
        </mesh>

        {/* Integrated Metallic / Leather Strap Wrapping Cushion */}
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.178, 0.022, 10, 28]} />
          <meshStandardMaterial
            color={isOctagon ? colorway.primary : '#1A1614'}
            metalness={isOctagon ? 0.92 : 0.1}
            roughness={isOctagon ? 0.18 : 0.65}
          />
        </mesh>

        {/* Watch Case Body */}
        <group position={[0, 0, 0.175]}>
          <mesh rotation={[Math.PI / 2, 0, Math.PI / 8]} castShadow>
            <cylinderGeometry args={[0.165, 0.16, 0.055, segments]} />
            <meshPhysicalMaterial
              color={colorway.primary}
              metalness={colorway.metalness ?? 0.95}
              roughness={colorway.roughness ?? 0.14}
              clearcoat={0.8}
            />
          </mesh>
          {/* Chamfered Polished Bezel Ring */}
          <mesh position={[0, 0, 0.025]}>
            <torusGeometry args={[0.142, 0.02, 12, segments]} />
            <meshPhysicalMaterial color={colorway.primary} metalness={0.98} roughness={0.1} clearcoat={1.0} />
          </mesh>

          {/* Sunburst Lacquer Watch Dial */}
          <mesh position={[0, 0, 0.024]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.132, 0.132, 0.01, 32]} />
            <meshStandardMaterial color={colorway.secondary} metalness={0.55} roughness={0.24} />
          </mesh>

          {/* 12 Raised Metallic Hour Indices */}
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i / 12) * Math.PI * 2;
            const isMajor = i % 3 === 0;
            return (
              <mesh
                key={`idx-${i}`}
                position={[Math.sin(ang) * 0.106, Math.cos(ang) * 0.106, 0.032]}
                rotation={[0, 0, -ang]}
              >
                <boxGeometry args={[isMajor ? 0.012 : 0.007, isMajor ? 0.028 : 0.018, 0.006]} />
                <meshStandardMaterial color={colorway.accent} metalness={0.95} roughness={0.12} />
              </mesh>
            );
          })}

          {/* Hour Hand */}
          <group position={[0, 0, 0.036]} rotation={[0, 0, 0.55]}>
            <mesh position={[0, 0.035, 0]}>
              <boxGeometry args={[0.012, 0.072, 0.004]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.95} roughness={0.12} />
            </mesh>
          </group>
          {/* Minute Hand */}
          <group ref={minuteHandRef} position={[0, 0, 0.039]}>
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[0.009, 0.102, 0.004]} />
              <meshStandardMaterial color={colorway.accent} metalness={0.95} roughness={0.12} />
            </mesh>
          </group>
          {/* Sweeping Mechanical Second Hand */}
          <group ref={secondHandRef} position={[0, 0, 0.042]}>
            <mesh position={[0, 0.052, 0]}>
              <boxGeometry args={[0.004, 0.115, 0.003]} />
              <meshStandardMaterial color="#D4AF37" emissive="#D4AF37" emissiveIntensity={0.4} />
            </mesh>
          </group>

          {/* Knurled Winding Crown & Chronograph Pushers */}
          <mesh position={[0.175, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.032, 14]} />
            <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
          </mesh>
          {!isOctagon && (
            <>
              <mesh position={[0.155, 0.078, 0]} rotation={[0, 0, 1.15]}>
                <cylinderGeometry args={[0.014, 0.014, 0.03, 12]} />
                <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
              </mesh>
              <mesh position={[0.155, -0.078, 0]} rotation={[0, 0, -1.15]}>
                <cylinderGeometry args={[0.014, 0.014, 0.03, 12]} />
                <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
              </mesh>
            </>
          )}

          {/* Anti-Reflective Sapphire Crystal Cover */}
          <mesh position={[0, 0, 0.046]}>
            <circleGeometry args={[0.136, 32]} />
            <meshPhysicalMaterial
              color="#FFFFFF"
              transparent
              opacity={0.18}
              roughness={0.02}
              metalness={0.1}
              clearcoat={1.0}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * 6. SOLIS TITANIUM 04 — ARCHITECTURAL JAPANESE SUNGLASSES
 */
const SunglassesSculpture: React.FC<{ colorway: ProductColorway }> = ({ colorway }) => {
  return (
    <group>
      {/* Minimalist Angled Obsidian Riser */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.52, 0.1, 0.24]} />
        <meshStandardMaterial color="#14161C" roughness={0.35} metalness={0.4} />
      </mesh>

      <group position={[0, 0.21, 0.06]} rotation={[-0.14, 0, 0]}>
        {/* Left & Right Sculpted Frames + Polarized Lenses */}
        {[-0.145, 0.145].map((xOff, i) => (
          <group key={`lens-${i}`} position={[xOff, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.21, 0.135, 0.014]} />
              <meshPhysicalMaterial
                color={colorway.secondary}
                transparent
                opacity={0.86}
                metalness={0.35}
                roughness={0.05}
                clearcoat={1.0}
              />
            </mesh>
            {/* Beta-Titanium Perimeter Frame Rim */}
            <mesh position={[0, 0.072, 0]}>
              <boxGeometry args={[0.225, 0.015, 0.022]} />
              <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh position={[0, -0.072, 0]}>
              <boxGeometry args={[0.225, 0.012, 0.02]} />
              <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh position={[-0.108, 0, 0]}>
              <boxGeometry args={[0.014, 0.15, 0.02]} />
              <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh position={[0.108, 0, 0]}>
              <boxGeometry args={[0.014, 0.15, 0.02]} />
              <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        ))}

        {/* Architectural Double Nose Bridge */}
        <mesh position={[0, 0.068, 0]}>
          <boxGeometry args={[0.12, 0.014, 0.02]} />
          <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.14} />
        </mesh>
        <mesh position={[0, 0.022, 0]}>
          <boxGeometry args={[0.09, 0.01, 0.018]} />
          <meshStandardMaterial color={colorway.primary} metalness={0.95} roughness={0.14} />
        </mesh>

        {/* Left & Right Beveled Titanium Temples (Arms) */}
        {[-0.255, 0.255].map((xArm, idx) => (
          <mesh key={`arm-${idx}`} position={[xArm, 0.045, -0.18]} castShadow>
            <boxGeometry args={[0.014, 0.024, 0.36]} />
            <meshStandardMaterial color={colorway.primary} metalness={0.94} roughness={0.16} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * 7. LUXURY CRYSTAL FRAGRANCE FLACONS & FLUTED ARCHITECTURAL DIFFUSER
 */
const FragranceSculpture: React.FC<{
  variant: 'faceted' | 'cylinder' | 'diffuser';
  colorway: ProductColorway;
}> = ({ variant, colorway }) => {
  if (variant === 'diffuser') {
    return (
      <group>
        {/* Brushed Brass Base Ring */}
        <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.175, 0.185, 0.05, 32]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.94} roughness={0.16} />
        </mesh>
        {/* Core Ceramic Vessel */}
        <mesh position={[0, 0.27, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.17, 0.44, 32]} />
          <meshStandardMaterial color={colorway.primary} roughness={0.55} metalness={0.05} />
        </mesh>
        {/* 16 Fluted Stoneware Architectural Columns */}
        {Array.from({ length: 16 }).map((_, i) => {
          const ang = (i / 16) * Math.PI * 2;
          return (
            <mesh
              key={`flute-${i}`}
              position={[Math.cos(ang) * 0.165, 0.27, Math.sin(ang) * 0.165]}
            >
              <cylinderGeometry args={[0.016, 0.016, 0.43, 8]} />
              <meshStandardMaterial color={colorway.primary} roughness={0.5} />
            </mesh>
          );
        })}
        {/* Brass Crown Aperture & Subtle Warm Glow Halo */}
        <mesh position={[0, 0.505, 0]}>
          <cylinderGeometry args={[0.155, 0.165, 0.04, 32]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.95} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.53, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.08, 0.012, 10, 32]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive={colorway.accent}
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
      </group>
    );
  }

  if (variant === 'cylinder') {
    return (
      <group>
        {/* Heavy Blown Glass Outer Vessel */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.145, 0.145, 0.42, 32]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            transparent
            opacity={0.34}
            roughness={0.04}
            metalness={0.08}
            clearcoat={1.0}
          />
        </mesh>
        {/* Inner Tinted Golden Parfum Liquid Core */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.118, 0.118, 0.34, 28]} />
          <meshPhysicalMaterial
            color={colorway.primary}
            roughness={0.1}
            metalness={0.15}
            emissive={colorway.primary}
            emissiveIntensity={0.28}
            clearcoat={0.9}
          />
        </mesh>
        {/* Machined Brass Shoulder Collar */}
        <mesh position={[0, 0.455, 0]}>
          <cylinderGeometry args={[0.055, 0.062, 0.06, 24]} />
          <meshStandardMaterial color={colorway.secondary} metalness={0.96} roughness={0.14} />
        </mesh>
        {/* Sculptural Spherical Brass Magnetic Cap */}
        <mesh position={[0, 0.555, 0]} castShadow>
          <sphereGeometry args={[0.085, 24, 24]} />
          <meshPhysicalMaterial color={colorway.secondary} metalness={0.96} roughness={0.12} clearcoat={0.8} />
        </mesh>
      </group>
    );
  }

  // Faceted Rectangular Cut-Crystal Extrait Flacon
  return (
    <group>
      {/* Heavy Cut-Crystal Glass Outer Block */}
      <mesh position={[0, 0.23, 0]} castShadow>
        <boxGeometry args={[0.28, 0.44, 0.16]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          transparent
          opacity={0.32}
          roughness={0.03}
          metalness={0.1}
          clearcoat={1.0}
        />
      </mesh>
      {/* Glowing Tinted Extrait Core */}
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[0.22, 0.34, 0.11]} />
        <meshPhysicalMaterial
          color={colorway.primary}
          roughness={0.12}
          emissive={colorway.primary}
          emissiveIntensity={0.25}
          clearcoat={0.8}
        />
      </mesh>
      {/* Minimalist Brushed Metal Label Plaque */}
      <mesh position={[0, 0.24, 0.084]}>
        <boxGeometry args={[0.16, 0.18, 0.008]} />
        <meshStandardMaterial color="#111318" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.24, 0.09]}>
        <boxGeometry args={[0.135, 0.015, 0.004]} />
        <meshStandardMaterial color={colorway.secondary} metalness={0.95} roughness={0.15} />
      </mesh>
      {/* Precision Atomizer Neck */}
      <mesh position={[0, 0.475, 0]}>
        <cylinderGeometry args={[0.042, 0.048, 0.055, 20]} />
        <meshStandardMaterial color={colorway.secondary} metalness={0.95} roughness={0.16} />
      </mesh>
      {/* Heavy Weighted Knurled Brass Cap */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.068, 0.13, 24]} />
        <meshPhysicalMaterial color={colorway.secondary} metalness={0.95} roughness={0.14} clearcoat={0.7} />
      </mesh>
    </group>
  );
};

/**
 * Unified 3D Product Model Switcher — rendered identically in both the 3D Showroom
 * and the interactive 360° WebGL Product Turntable Studio Modal!
 */
export const SculptedProductModel: React.FC<SculptedProductProps> = ({
  modelType,
  colorway,
  scale = 1
}) => {
  return (
    <group scale={[scale, scale, scale]}>
      {modelType === 'sneaker_runner' && <SneakerSculpture variant="runner" colorway={colorway} />}
      {modelType === 'sneaker_high' && <SneakerSculpture variant="high" colorway={colorway} />}
      {modelType === 'sneaker_minimal' && <SneakerSculpture variant="minimal" colorway={colorway} />}
      {modelType === 'headphones' && <HeadphonesSculpture colorway={colorway} />}
      {modelType === 'speaker' && <SpeakerSculpture colorway={colorway} />}
      {modelType === 'camera' && <CameraSculpture colorway={colorway} />}
      {modelType === 'watch_sport' && <WatchSculpture variant="sport" colorway={colorway} />}
      {modelType === 'watch_dress' && <WatchSculpture variant="dress" colorway={colorway} />}
      {modelType === 'sunglasses' && <SunglassesSculpture colorway={colorway} />}
      {modelType === 'fragrance_faceted' && <FragranceSculpture variant="faceted" colorway={colorway} />}
      {modelType === 'fragrance_cylinder' && <FragranceSculpture variant="cylinder" colorway={colorway} />}
      {modelType === 'diffuser' && <FragranceSculpture variant="diffuser" colorway={colorway} />}
    </group>
  );
};

