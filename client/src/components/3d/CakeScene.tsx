import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { ContactShadows, Lightformer, Environment, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { CakeModel } from './CakeModel';
import { SceneFallback } from './SceneFallback';
import { SceneLoader } from './SceneLoader';

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default function CakeScene() {
  const [webglOk, setWebglOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglOk(detectWebGLSupport());
    const mobileMq = window.matchMedia('(max-width: 768px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsMobile(mobileMq.matches);
    setReducedMotion(motionMq.matches);

    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mobileMq.addEventListener('change', onMobileChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      mobileMq.removeEventListener('change', onMobileChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  if (!webglOk || contextLost) {
    return <SceneFallback />;
  }

  return (
    <CanvasErrorBoundary fallback={<SceneFallback />}>
      <div className="relative h-[320px] sm:h-[400px] lg:h-[460px] w-full">
        <Suspense fallback={<SceneLoader />}>
          <Canvas
            shadows={!isMobile}
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            camera={{ position: [0, 1.4, 5.4], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              canvas.addEventListener('webglcontextlost', onLost, { once: true });
            }}
          >
            {/* Soft Studio Bakery Lighting (no external HDR fetches) */}
            <ambientLight intensity={0.75} color="#FFF8F4" />
            <directionalLight
              position={[4, 6, 4]}
              intensity={1.35}
              color="#FFF5EB"
              castShadow={!isMobile}
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight position={[-4, 3, -2]} intensity={0.55} color="#F9D1DC" />
            <pointLight position={[0, 3, 2]} intensity={0.35} color="#FFFFFF" />

            <Environment resolution={128} frames={1}>
              <Lightformer intensity={1.8} position={[0, 5, 2]} scale={[8, 4, 1]} color="#FFF8F4" />
              <Lightformer intensity={1.1} position={[-4, 2, 2]} scale={[4, 4, 1]} color="#FDE8EE" />
              <Lightformer intensity={0.9} position={[4, 2, -2]} scale={[4, 4, 1]} color="#F2E7DC" />
            </Environment>

            <CakeModel reducedMotion={reducedMotion} isMobile={isMobile} />

            {!isMobile && (
              <ContactShadows
                position={[0, -1.72, 0]}
                opacity={0.32}
                scale={6.5}
                blur={2.4}
                far={4}
                color="#724C35"
              />
            )}

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 3.2}
              maxPolarAngle={Math.PI / 2.05}
              autoRotate={false}
            />
          </Canvas>
        </Suspense>

        {/* Subtle interactive hint pill */}
        <div className="pointer-events-none absolute bottom-3 inset-x-0 flex justify-center">
          <span className="rounded-full bg-white/80 backdrop-blur border border-beige-200 px-3 py-1 text-[10px] font-semibold text-brown-600 shadow-xs">
            Drag to rotate 3D cake
          </span>
        </div>
      </div>
    </CanvasErrorBoundary>
  );
}
