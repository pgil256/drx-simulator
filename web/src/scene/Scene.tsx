import { Canvas, useThree } from '@react-three/fiber';
import { CameraControls, Environment, Lightformer } from '@react-three/drei';
import { Suspense, useEffect, useRef } from 'react';
import { NeutralToneMapping } from 'three';
import { useAppStore } from '../store/useAppStore';
import {
  CAMERA_PRESETS,
  FIELD_OF_VIEW_DEG,
  FLOOR_Y,
  MACHINE_CENTRE,
  cameraPosition,
} from './cameraPresets';
import { DeviceModel } from './DeviceModel';

const smoothMoves = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function CameraRig() {
  const controls = useRef<CameraControls>(null);
  const placedFor = useRef<number | null>(null);
  const movedByVisitor = useRef(false);
  const view = useAppStore((s) => s.view);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));

  useEffect(() => {
    // A new shape of picture must not take away a view the visitor has turned to; a button does.
    const pressed = placedFor.current !== view.count;
    if (!pressed && movedByVisitor.current) return;
    const preset = CAMERA_PRESETS.find((p) => p.id === view.id) ?? CAMERA_PRESETS[0];
    void controls.current?.setLookAt(
      ...cameraPosition(preset, aspect),
      ...MACHINE_CENTRE,
      placedFor.current !== null && smoothMoves(),
    );
    placedFor.current = view.count;
    movedByVisitor.current = false;
  }, [view, aspect]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={1.2}
      maxDistance={9}
      maxPolarAngle={Math.PI / 2 - 0.02}
      onControlStart={() => {
        movedByVisitor.current = true;
      }}
    />
  );
}

function Lights() {
  return (
    <>
      <directionalLight
        position={[1.6, 4.5, 2.2]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.015}
        shadow-radius={5}
      >
        <orthographicCamera attach="shadow-camera" args={[-1.7, 1.7, 1.7, -1.7, 0.5, 9]} />
      </directionalLight>
      <directionalLight position={[-3, 2.5, -2]} intensity={0.35} />
      {/* Drawn here rather than fetched, so the page needs nothing from other sites. */}
      <Environment resolution={256} frames={1} environmentIntensity={0.95}>
        <color attach="background" args={['#8fa1b3']} />
        <Lightformer position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={[5, 5, 1]} intensity={2} />
        <Lightformer position={[4, 1.5, 2]} target={[0, 0.5, 0]} scale={[1.5, 4, 1]} intensity={3} />
        <Lightformer position={[-4, 1.5, -1]} target={[0, 0.5, 0]} scale={[1.5, 4, 1]} intensity={1.2} />
      </Environment>
      <mesh rotation-x={-Math.PI / 2} position={[MACHINE_CENTRE[0], FLOOR_Y, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <shadowMaterial color="#0b2239" opacity={0.22} />
      </mesh>
    </>
  );
}

export function Scene() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      gl={{ toneMapping: NeutralToneMapping }}
      camera={{ fov: FIELD_OF_VIEW_DEG, near: 0.1, far: 40, position: [2, 1.6, 2.5] }}
      aria-label="3D picture of the machine"
      role="img"
    >
      <Lights />
      <Suspense fallback={null}><DeviceModel /></Suspense>
      <CameraRig />
    </Canvas>
  );
}
