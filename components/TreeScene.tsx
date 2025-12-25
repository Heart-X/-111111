
import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { COLORS, TREE_CONFIG } from '../constants';

interface TreeSceneProps {
  progress: number;
}

const DustParticles = () => {
  const points = useRef<THREE.Points>(null);
  const count = TREE_CONFIG.DUST_COUNT;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    if (points.current) {
      points.current.rotation.y += 0.001;
      points.current.rotation.x += 0.0005;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color={COLORS.GOLD_BRIGHT}
        transparent
        opacity={0.4}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={true}
      />
    </points>
  );
};

export const TreeScene: React.FC<TreeSceneProps> = ({ progress }) => {
  return (
    <Canvas shadows gl={{ antialias: false, stencil: false, alpha: false, toneMapping: THREE.ReinhardToneMapping }}>
      <color attach="background" args={['#01160e']} />
      <PerspectiveCamera makeDefault position={[0, 5, 25]} fov={45} />
      
      {/* 1. AmbientLight (0.6) */}
      <ambientLight intensity={0.6} />
      
      {/* 2. SpotLight (金色, 强度 1200, 位置 30,40,40) */}
      <spotLight 
        position={[30, 40, 40]} 
        angle={0.2} 
        penumbra={1} 
        intensity={1200} 
        color={COLORS.GOLD_BRIGHT} 
        castShadow 
      />
      
      {/* 3. SpotLight (蓝色, 强度 600, 位置 -30,20,-30) */}
      <spotLight 
        position={[-30, 20, -30]} 
        angle={0.3} 
        penumbra={1} 
        intensity={600} 
        color="#4a9eff" 
      />

      {/* 4. 内部 PointLight (橙色, 强度 2) */}
      <pointLight position={[0, 0, 0]} intensity={2} color="#ff8c00" distance={15} />
      
      <Environment preset="night" />

      {/* Cinematic Dust */}
      <DustParticles />

      {/* Decorative Stars */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <group>
          <Foliage progress={progress} />
          
          {/* Tree Trunk */}
          <mesh position={[0, -6, 0]} visible={progress > 0.8}>
            <cylinderGeometry args={[0.5, 0.7, 2, 8]} />
            <meshStandardMaterial color="#2d1a0b" roughness={0.9} />
          </mesh>

          {/* Golden Star Topper */}
          <mesh position={[0, 6.2, 0]} scale={[0.8, 0.8, 0.8]} visible={progress > 0.95}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial 
                color={COLORS.GOLD_BRIGHT} 
                emissive={COLORS.GOLD_PRIMARY} 
                emissiveIntensity={4} 
                metalness={1} 
                roughness={0} 
            />
          </mesh>

          <Ornaments progress={progress} />
        </group>
      </Float>

      <OrbitControls 
        enablePan={false} 
        minDistance={10} 
        maxDistance={45} 
        autoRotate={progress > 0.5} 
        autoRotateSpeed={0.5} 
      />

      <EffectComposer disableNormalPass>
        <Bloom 
          intensity={1.2} 
          luminanceThreshold={0.8} 
          luminanceSmoothing={0.025} 
          mipmapBlur 
        />
        <Noise opacity={0.03} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
};
