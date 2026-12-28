import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CakeModelProps {
  reducedMotion?: boolean;
  isMobile?: boolean;
}

/**
 * Procedural luxury two-tier SonSon celebration cake.
 * Designed in soft pink, warm cream, chocolate brown drip, and subtle champagne gold accents.
 */
export function CakeModel({ reducedMotion = false, isMobile = false }: CakeModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const floatParticlesRef = useRef<THREE.Group>(null);

  const segments = isMobile ? 28 : 48;

  const bottomPiping = useMemo(() => {
    const count = isMobile ? 16 : 24;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        x: Math.cos(angle) * 1.48,
        z: Math.sin(angle) * 1.48,
      };
    });
  }, [isMobile]);

  const topPiping = useMemo(() => {
    const count = isMobile ? 12 : 18;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        x: Math.cos(angle) * 0.98,
        z: Math.sin(angle) * 0.98,
      };
    });
  }, [isMobile]);

  const chocolateDrips = useMemo(() => {
    const count = isMobile ? 10 : 16;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const height = 0.24 + ((i * 37) % 10) * 0.038;
      return {
        x: Math.cos(angle) * 1.47,
        z: Math.sin(angle) * 1.47,
        y: 0.42 - height / 2,
        height,
        radius: 0.065 + ((i * 13) % 5) * 0.01,
      };
    });
  }, [isMobile]);

  const strawberries = useMemo(() => {
    const count = isMobile ? 4 : 6;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + 0.3;
      return {
        x: Math.cos(angle) * 0.56,
        z: Math.sin(angle) * 0.56,
        rotY: -angle,
      };
    });
  }, [isMobile]);

  const floatingPearls = useMemo(() => {
    const count = isMobile ? 6 : 12;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const radius = 2.0 + (i % 3) * 0.32;
      return {
        x: Math.cos(angle) * radius,
        y: 0.3 + (i % 4) * 0.45,
        z: Math.sin(angle) * radius,
        scale: 0.045 + (i % 3) * 0.018,
        color: i % 3 === 0 ? '#F9D1DC' : i % 3 === 1 ? '#E8C5A0' : '#FFFFFF',
      };
    });
  }, [isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      if (!reducedMotion) {
        groupRef.current.rotation.y += dt * 0.28;
        const targetX = state.pointer.y * 0.08;
        const targetZ = -state.pointer.x * 0.06;
        groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, dt * 3);
        groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetZ, dt * 3);
        groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.08 - 0.35;
      } else {
        groupRef.current.position.y = -0.35;
      }
    }

    if (floatParticlesRef.current && !reducedMotion) {
      floatParticlesRef.current.rotation.y -= dt * 0.14;
      floatParticlesRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8 + 1) * 0.1;
    }
  });

  return (
    <group>
      <group ref={groupRef} position={[0, -0.35, 0]}>
        {/* Porcelain & Champagne Gold Cake Stand */}
        <mesh position={[0, -0.58, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.82, 1.9, 0.14, segments]} />
          <meshStandardMaterial color="#FFF9F5" roughness={0.22} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.51, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.82, 0.028, 12, segments]} />
          <meshStandardMaterial color="#D9B382" roughness={0.28} metalness={0.65} />
        </mesh>
        {/* Stand Pedestal */}
        <mesh position={[0, -0.96, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.36, 0.68, 0.68, segments]} />
          <meshStandardMaterial color="#F7ECE4" roughness={0.25} metalness={0.05} />
        </mesh>
        <mesh position={[0, -1.32, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.78, 0.84, 0.1, segments]} />
          <meshStandardMaterial color="#FFF9F5" roughness={0.22} metalness={0.05} />
        </mesh>

        {/* Bottom Tier (Soft Blush Pink Buttercream) */}
        <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.48, 1.5, 0.96, segments]} />
          <meshStandardMaterial color="#F9D1DC" roughness={0.62} metalness={0.02} />
        </mesh>
        {/* Bottom Tier Base Ribbon */}
        <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.5, 0.045, 12, segments]} />
          <meshStandardMaterial color="#D66789" roughness={0.45} metalness={0.08} />
        </mesh>

        {/* Chocolate Ganache Glaze on Bottom Tier */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.49, 1.49, 0.08, segments]} />
          <meshPhysicalMaterial
            color="#4E2B1E"
            roughness={0.18}
            metalness={0.08}
            clearcoat={0.7}
            clearcoatRoughness={0.2}
          />
        </mesh>
        {chocolateDrips.map((drip, idx) => (
          <group key={idx}>
            <mesh position={[drip.x, drip.y, drip.z]} castShadow>
              <cylinderGeometry args={[drip.radius * 0.95, drip.radius * 0.72, drip.height, 12]} />
              <meshPhysicalMaterial color="#4E2B1E" roughness={0.18} clearcoat={0.65} />
            </mesh>
            <mesh position={[drip.x, drip.y - drip.height / 2, drip.z]}>
              <sphereGeometry args={[drip.radius * 0.92, 12, 12]} />
              <meshPhysicalMaterial color="#4E2B1E" roughness={0.18} clearcoat={0.65} />
            </mesh>
          </group>
        ))}

        {/* Piped Cream Border — Bottom Tier */}
        {bottomPiping.map((pt, idx) => (
          <mesh key={idx} position={[pt.x, -0.44, pt.z]} castShadow>
            <sphereGeometry args={[0.095, 12, 12]} />
            <meshStandardMaterial color="#FFF6EF" roughness={0.55} />
          </mesh>
        ))}

        {/* Top Tier (Warm Cream Velvet Frosting) */}
        <mesh position={[0, 0.93, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.98, 1.0, 0.9, segments]} />
          <meshStandardMaterial color="#FDF3EB" roughness={0.58} metalness={0.02} />
        </mesh>

        {/* Gold Leaf Accent Ring on Top Tier */}
        <mesh position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.005, 0.025, 12, segments]} />
          <meshStandardMaterial color="#E0BA84" roughness={0.25} metalness={0.7} />
        </mesh>

        {/* Soft Pink Top Swirl Crown */}
        {topPiping.map((pt, idx) => (
          <mesh key={idx} position={[pt.x * 0.88, 1.4, pt.z * 0.88]} castShadow>
            <sphereGeometry args={[0.1, 12, 12]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#F3B0C3' : '#FFF7F2'}
              roughness={0.5}
            />
          </mesh>
        ))}

        {/* Fresh Glossy Strawberries on Top */}
        {strawberries.map((s, idx) => (
          <group key={idx} position={[s.x, 1.48, s.z]} rotation={[0.25, s.rotY, 0.15]}>
            <mesh castShadow>
              <coneGeometry args={[0.13, 0.24, 16]} />
              <meshPhysicalMaterial color="#C8324F" roughness={0.25} clearcoat={0.55} />
            </mesh>
            {/* Tiny green calyx leaf */}
            <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.02, 0.04, 6]} />
              <meshStandardMaterial color="#4A7C59" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Center Luxury Golden Macaron / Crown Topper */}
        <group position={[0, 1.56, 0]}>
          <mesh castShadow position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.09, 24]} />
            <meshStandardMaterial color="#F3B0C3" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.05, 24]} />
            <meshStandardMaterial color="#FFF7F2" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.09, 24]} />
            <meshStandardMaterial color="#F3B0C3" roughness={0.4} />
          </mesh>
          {/* Golden Pearl Finial */}
          <mesh position={[0, 0.34, 0]} castShadow>
            <sphereGeometry args={[0.1, 20, 20]} />
            <meshStandardMaterial color="#E6C38E" roughness={0.2} metalness={0.8} />
          </mesh>
        </group>

        {/* Subtle Chocolate Shards on Top */}
        <mesh position={[-0.22, 1.48, 0.16]} rotation={[0.4, 0.5, 0.25]} castShadow>
          <boxGeometry args={[0.18, 0.24, 0.025]} />
          <meshStandardMaterial color="#5B3B28" roughness={0.35} />
        </mesh>
        <mesh position={[0.24, 1.47, -0.18]} rotation={[-0.3, 0.8, -0.2]} castShadow>
          <boxGeometry args={[0.16, 0.22, 0.025]} />
          <meshStandardMaterial color="#462D1E" roughness={0.35} />
        </mesh>
      </group>

      {/* Subtle Floating Decorative Sugar Pearls */}
      <group ref={floatParticlesRef}>
        {floatingPearls.map((p, idx) => (
          <mesh key={idx} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[p.scale, 12, 12]} />
            <meshStandardMaterial color={p.color} roughness={0.25} metalness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
