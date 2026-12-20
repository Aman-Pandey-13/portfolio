import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

const CYAN = '#69e7f2';
const BLUE = '#4f8cff';
const VIOLET = '#a78bfa';

/* A tilted orbit ring with a glowing bead travelling along it. */
function OrbitRing({ radius, tilt, color, bead, speed, motion }) {
  const spin = useRef();
  useFrame((_, dt) => {
    if (motion && spin.current) spin.current.rotation.z += dt * speed;
  });
  return (
    <group rotation={tilt}>
      <group ref={spin}>
        <mesh>
          <torusGeometry args={[radius, 0.016, 10, 180]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.085, 16, 16]} />
          <meshBasicMaterial color={bead} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshBasicMaterial color={bead} transparent opacity={0.22} />
        </mesh>
        <mesh position={[-radius, 0, 0]}>
          <sphereGeometry args={[0.035, 12, 12]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
    </group>
  );
}

/* Soft drifting particle field (single draw call). */
function Particles({ count, motion }) {
  const ref = useRef();
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [new THREE.Color(CYAN), new THREE.Color(BLUE), new THREE.Color(VIOLET)];
    for (let i = 0; i < count; i++) {
      // Random points on a thick shell so they frame the portrait instead of covering it.
      const r = 2.2 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.9;
      positions[i * 3 + 2] = r * Math.cos(phi) - 1;
      const c = palette[i % 3];
      colors.set([c.r, c.g, c.b], i * 3);
    }
    return { positions, colors };
  }, [count]);

  useFrame((_, dt) => {
    if (motion && ref.current) {
      ref.current.rotation.y += dt * 0.04;
      ref.current.rotation.x += dt * 0.012;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* Small wireframe polyhedra floating around the portrait. */
function Shard({ position, size, color, shape = 'ico', motion }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (motion && ref.current) {
      ref.current.rotation.x += dt * 0.35;
      ref.current.rotation.y += dt * 0.5;
    }
  });
  return (
    <Float speed={motion ? 1.6 : 0} rotationIntensity={0} floatIntensity={motion ? 1.2 : 0}>
      <mesh ref={ref} position={position}>
        {shape === 'ico' ? <icosahedronGeometry args={[size, 0]} /> : <octahedronGeometry args={[size, 0]} />}
        <meshBasicMaterial color={color} wireframe transparent opacity={0.95} />
      </mesh>
    </Float>
  );
}

/* Gentle pointer parallax for the whole rig. */
function Rig({ children, motion }) {
  const group = useRef();
  useFrame((state) => {
    if (!motion || !group.current) return;
    const { x, y } = state.pointer;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, x * 0.25, 0.04);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -y * 0.16, 0.04);
  });
  return <group ref={group}>{children}</group>;
}

export default function HeroScene({ active = true, reducedMotion = false, compact = false }) {
  const motion = !reducedMotion;
  return (
    <Canvas
      camera={{ position: [0, 0, 8.2], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      frameloop={active && motion ? 'always' : 'demand'}
      aria-hidden="true"
    >
      <Rig motion={motion}>
        <OrbitRing radius={2.75} tilt={[1.28, 0.25, 0.2]} color={CYAN} bead={CYAN} speed={0.35} motion={motion} />
        <OrbitRing radius={3.3} tilt={[1.05, -0.55, -0.1]} color={VIOLET} bead={VIOLET} speed={-0.24} motion={motion} />
        <Particles count={compact ? 120 : 260} motion={motion} />
        <Shard position={[-2.45, 1.9, -0.4]} size={0.42} color={CYAN} shape="ico" motion={motion} />
        <Shard position={[2.55, -1.75, -0.2]} size={0.36} color={VIOLET} shape="oct" motion={motion} />
        {!compact && <Shard position={[2.3, 2.1, -0.8]} size={0.24} color={BLUE} shape="oct" motion={motion} />}
      </Rig>
    </Canvas>
  );
}
