
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TREE_CONFIG, COLORS } from '../constants';

interface FoliageProps {
  progress: number;
}

const vertexShader = `
  uniform float uProgress;
  uniform float uTime;
  attribute vec3 chaosPosition;
  attribute vec3 targetPosition;
  attribute float size;
  varying vec3 vColor;

  void main() {
    // Smooth transition with slight sin wave wobble
    float t = uProgress;
    vec3 pos = mix(chaosPosition, targetPosition, t);
    
    // Add subtle movement
    pos.x += sin(uTime + chaosPosition.y) * 0.05 * (1.0 - t);
    pos.y += cos(uTime + chaosPosition.x) * 0.05 * (1.0 - t);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    
    // Color varies from gold to emerald based on position and progress
    vColor = mix(vec3(0.015, 0.22, 0.15), vec3(0.83, 0.68, 0.21), t * (pos.y / 12.0));
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  void main() {
    float dist = distance(gl_PointCoord, vec2(0.5));
    if (dist > 0.5) discard;
    float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

export const Foliage: React.FC<FoliageProps> = ({ progress }) => {
  const meshRef = useRef<THREE.Points>(null);
  
  const particles = useMemo(() => {
    const chaosPos = new Float32Array(TREE_CONFIG.NEEDLE_COUNT * 3);
    const targetPos = new Float32Array(TREE_CONFIG.NEEDLE_COUNT * 3);
    const sizes = new Float32Array(TREE_CONFIG.NEEDLE_COUNT);

    for (let i = 0; i < TREE_CONFIG.NEEDLE_COUNT; i++) {
      // Chaos: Random spherical
      const r = Math.random() * TREE_CONFIG.CHAOS_RADIUS;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      chaosPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      chaosPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      chaosPos[i * 3 + 2] = r * Math.cos(phi);

      // Target: Conical tree shape
      const h = Math.random() * TREE_CONFIG.HEIGHT;
      const radiusAtH = (1 - h / TREE_CONFIG.HEIGHT) * TREE_CONFIG.RADIUS;
      const angle = Math.random() * Math.PI * 2;
      const randomOffset = (Math.random() - 0.5) * 0.5;
      
      targetPos[i * 3] = Math.cos(angle) * (radiusAtH + randomOffset);
      targetPos[i * 3 + 1] = h - (TREE_CONFIG.HEIGHT / 2);
      targetPos[i * 3 + 2] = Math.sin(angle) * (radiusAtH + randomOffset);

      sizes[i] = 0.05 + Math.random() * 0.15;
    }

    return { chaosPos, targetPos, sizes };
  }, []);

  const uniforms = useMemo(() => ({
    uProgress: { value: 0 },
    uTime: { value: 0 }
  }), []);

  useFrame((state) => {
    if (meshRef.current) {
      const material = meshRef.current.material as THREE.ShaderMaterial;
      material.uniforms.uProgress.value = THREE.MathUtils.lerp(material.uniforms.uProgress.value, progress, 0.03);
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.chaosPos.length / 3}
          array={particles.chaosPos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-chaosPosition"
          count={particles.chaosPos.length / 3}
          array={particles.chaosPos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-targetPosition"
          count={particles.targetPos.length / 3}
          array={particles.targetPos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={particles.sizes.length}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
