'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// 3D Animated Grid Plane Component
function AnimatedGrid() {
  const meshRef = useRef();
  const particlesRef = useRef();

  // Create grid geometry
  const gridGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(100, 100, 50, 50);
    return geometry;
  }, []);

  // Create particles for additional effect
  const particles = useMemo(() => {
    const positions = [];
    const colors = [];
    
    for (let i = 0; i < 1000; i++) {
      positions.push(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 50
      );
      
      // Blue color variations
      colors.push(
        0.2 + Math.random() * 0.3, // R
        0.5 + Math.random() * 0.3, // G
        0.8 + Math.random() * 0.2  // B
      );
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    return geometry;
  }, []);

  // Animation loop
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Animate grid waves
    if (meshRef.current) {
      const positions = meshRef.current.geometry.attributes.position;
      
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const y = positions.getY(i);
        
        // Create wave effect
        const wave1 = Math.sin(x * 0.3 + time) * 0.5;
        const wave2 = Math.cos(y * 0.3 + time * 0.8) * 0.5;
        const distance = Math.sqrt(x * x + y * y);
        const ripple = Math.sin(distance * 0.1 - time * 2) * 1.5;
        
        positions.setZ(i, wave1 + wave2 + ripple);
      }
      
      positions.needsUpdate = true;
      
      // Rotate slightly for dynamic effect
      meshRef.current.rotation.z = Math.sin(time * 0.1) * 0.05;
    }
    
    // Animate particles
    if (particlesRef.current) {
      particlesRef.current.rotation.y = time * 0.05;
      particlesRef.current.rotation.x = time * 0.03;
    }
  });

  return (
    <>
      {/* Main animated grid */}
      <mesh ref={meshRef} rotation={[-Math.PI / 3, 0, 0]} position={[0, -10, -20]}>
        <primitive object={gridGeometry} attach="geometry" />
        <meshStandardMaterial
          color="#1e40af"
          wireframe
          transparent
          opacity={0.3}
          emissive="#3b82f6"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Floating particles */}
      <points ref={particlesRef}>
        <primitive object={particles} attach="geometry" />
        <pointsMaterial
          size={0.3}
          vertexColors
          transparent
          opacity={0.6}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Ambient lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.5} color="#3b82f6" />
      <pointLight position={[-10, -10, -10]} intensity={0.3} color="#06b6d4" />
    </>
  );
}

// Main 3D Background Component
export default function TechGridBackground() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        camera={{ position: [0, 5, 30], fov: 60 }}
        style={{ background: '#0a0a0a' }}
      >
        <AnimatedGrid />
        
        {/* Fog for depth */}
        <fog attach="fog" args={['#0a0a0a', 20, 100]} />
      </Canvas>
      
      {/* Overlay gradient for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/60 pointer-events-none" />
    </div>
  );
}