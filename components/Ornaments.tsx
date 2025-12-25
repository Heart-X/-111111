
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TREE_CONFIG, COLORS } from '../constants';

interface OrnamentsProps {
  progress: number;
}

const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();

// Procedural Candy Cane Geometry
const createCandyCanePath = () => {
  const points = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.6, 0),
    new THREE.Vector3(0.1, 0.75, 0),
    new THREE.Vector3(0.2, 0.7, 0),
    new THREE.Vector3(0.25, 0.6, 0),
  ];
  return new THREE.CatmullRomCurve3(points);
};

// Procedural Striped Texture
const createStripedTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = COLORS.CANDY_WHITE;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = COLORS.CANDY_RED;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.lineTo(128, 192);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(192, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(64, -64);
    ctx.lineTo(256, 128);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 4);
  return texture;
};

export const Ornaments: React.FC<OrnamentsProps> = ({ progress }) => {
  const ballsRef = useRef<THREE.InstancedMesh>(null);
  const giftsRef = useRef<THREE.InstancedMesh>(null);
  const lightsRef = useRef<THREE.InstancedMesh>(null);
  const candyRef = useRef<THREE.InstancedMesh>(null);

  const candyTexture = useMemo(() => createStripedTexture(), []);
  const candyPath = useMemo(() => createCandyCanePath(), []);
  const candyGeometry = useMemo(() => new THREE.TubeGeometry(candyPath, 20, 0.05, 8, false), [candyPath]);

  const data = useMemo(() => {
    const ornaments = [];
    for (let i = 0; i < TREE_CONFIG.ORNAMENT_COUNT; i++) {
      const roll = Math.random();
      let type: 'BALL' | 'GIFT' | 'LIGHT' | 'CANDY';
      if (roll > 0.75) type = 'GIFT';
      else if (roll > 0.5) type = 'BALL';
      else if (roll > 0.3) type = 'CANDY';
      else type = 'LIGHT';
      
      const r = Math.random() * TREE_CONFIG.CHAOS_RADIUS;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const chaos = [
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      ];

      const h = Math.random() * TREE_CONFIG.HEIGHT;
      const radiusAtH = (1 - h / TREE_CONFIG.HEIGHT) * TREE_CONFIG.RADIUS;
      const angle = Math.random() * Math.PI * 2;
      const depthOffset = (Math.random() - 0.5) * 1.2;
      const target = [
        Math.cos(angle) * (radiusAtH * 0.9 + depthOffset),
        h - (TREE_CONFIG.HEIGHT / 2),
        Math.sin(angle) * (radiusAtH * 0.9 + depthOffset)
      ];

      const colorRoll = Math.random();
      const color = colorRoll > 0.6 ? COLORS.GOLD_PRIMARY : (colorRoll > 0.3 ? COLORS.LUXURY_RED : COLORS.RICH_WHITE);

      ornaments.push({
        chaos,
        target,
        color,
        type,
        weight: type === 'GIFT' ? 0.015 : (type === 'BALL' ? 0.03 : (type === 'CANDY' ? 0.05 : 0.09)),
        scale: type === 'GIFT' ? 0.3 + Math.random() * 0.2 : (type === 'BALL' ? 0.15 + Math.random() * 0.15 : (type === 'CANDY' ? 0.6 + Math.random() * 0.4 : 0.05)),
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI]
      });
    }
    return ornaments;
  }, []);

  const balls = data.filter(d => d.type === 'BALL');
  const gifts = data.filter(d => d.type === 'GIFT');
  const lights = data.filter(d => d.type === 'LIGHT');
  const candies = data.filter(d => d.type === 'CANDY');

  const currentProgress = useRef(0);

  useFrame((state) => {
    currentProgress.current = THREE.MathUtils.lerp(currentProgress.current, progress, 0.025);
    const p = currentProgress.current;

    const updateMesh = (mesh: THREE.InstancedMesh | null, items: any[]) => {
      if (!mesh) return;
      items.forEach((item, i) => {
        const itemP = Math.min(1.0, p * (1.0 + (1.0 - item.weight)));
        const x = THREE.MathUtils.lerp(item.chaos[0], item.target[0], itemP);
        const y = THREE.MathUtils.lerp(item.chaos[1], item.target[1], itemP);
        const z = THREE.MathUtils.lerp(item.chaos[2], item.target[2], itemP);
        
        tempObject.position.set(x, y, z);
        tempObject.rotation.set(
            item.rotation[0] + (state.clock.elapsedTime * item.weight),
            item.rotation[1] + (state.clock.elapsedTime * item.weight * 0.5),
            item.rotation[2]
        );
        tempObject.scale.setScalar(item.scale);
        tempObject.updateMatrix();
        mesh.setMatrixAt(i, tempObject.matrix);
        
        tempColor.set(item.color);
        mesh.setColorAt(i, tempColor);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    updateMesh(ballsRef.current, balls);
    updateMesh(giftsRef.current, gifts);
    updateMesh(lightsRef.current, lights);
    updateMesh(candyRef.current, candies);
  });

  return (
    <>
      {/* Luxury Balls with MeshPhysicalMaterial (Clearcoat) */}
      <instancedMesh ref={ballsRef} args={[undefined, undefined, balls.length]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial 
          metalness={0.9} 
          roughness={0.05} 
          clearcoat={1.0} 
          clearcoatRoughness={0.1} 
        />
      </instancedMesh>

      {/* Luxury Gifts with MeshStandardMaterial (Gold & Emerald) */}
      <instancedMesh ref={giftsRef} args={[undefined, undefined, gifts.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial metalness={0.8} roughness={0.2} />
      </instancedMesh>

      {/* Candy Canes with Procedural Texture */}
      <instancedMesh ref={candyRef} args={[candyGeometry, undefined, candies.length]}>
        <meshStandardMaterial map={candyTexture} roughness={0.3} />
      </instancedMesh>

      {/* Glittering Lights */}
      <instancedMesh ref={lightsRef} args={[undefined, undefined, lights.length]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color={COLORS.GOLD_BRIGHT} />
      </instancedMesh>
    </>
  );
};
