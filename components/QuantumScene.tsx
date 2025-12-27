
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Cylinder, Stars, Environment, Box } from '@react-three/drei';
import * as THREE from 'three';
import { GoogleGenAI } from "@google/genai";
import { useScroll } from 'framer-motion';

const QuantumParticle = ({ position, color, scale = 1, scrollProgress }: { position: [number, number, number]; color: string; scale?: number; scrollProgress: any }) => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
      const scroll = scrollProgress.get();
      const t = state.clock.getElapsedTime();
      
      // Speed up animation as we scroll
      const speedFactor = 1 + scroll * 4;
      const amplitudeFactor = 1 + scroll * 0.5;
      
      ref.current.position.y = position[1] + Math.sin(t * 2 * speedFactor + position[0]) * 0.2 * amplitudeFactor;
      ref.current.rotation.x = t * 0.5 * speedFactor;
      ref.current.rotation.z = t * 0.3 * speedFactor;
      
      // Subtle pulse effect on scale
      const pulse = 1 + Math.sin(t * 3 * speedFactor) * 0.05;
      ref.current.scale.setScalar(scale * pulse);
    }
  });

  return (
    <Sphere ref={ref} args={[1, 32, 32]} position={position}>
      <MeshDistortMaterial
        color={color}
        envMapIntensity={1}
        clearcoat={1}
        clearcoatRoughness={0}
        metalness={0.5}
        distort={0.4}
        speed={2}
      />
    </Sphere>
  );
};

const MacroscopicWave = ({ scrollProgress }: { scrollProgress: any }) => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
       const scroll = scrollProgress.get();
       const t = state.clock.getElapsedTime();
       ref.current.rotation.x = Math.sin(t * 0.2) * 0.2;
       ref.current.rotation.y = t * 0.1;
       
       // Expand wave on scroll
       const expansion = 1 + scroll * 2.5;
       ref.current.scale.set(expansion, expansion, expansion);
       
       // Increase opacity/emissive intensity slightly on scroll
       if (ref.current.material instanceof THREE.MeshStandardMaterial) {
         ref.current.material.opacity = 0.4 + scroll * 0.4;
         ref.current.material.emissiveIntensity = 0.5 + scroll * 1.5;
       }
    }
  });

  return (
    <Torus ref={ref} args={[3, 0.08, 16, 100]} rotation={[Math.PI / 2, 0, 0]}>
      <meshStandardMaterial color="#C5A059" emissive="#C5A059" emissiveIntensity={0.5} transparent opacity={0.6} wireframe />
    </Torus>
  );
}

export const HeroScene: React.FC = () => {
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const fetchBackgroundImage = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateImages({
          model: 'imagen-4.0-generate-001',
          prompt: 'A minimalist, ethereal scientific visualization of quantum wavefunctions and abstract particles. Soft golden light filtering through deep indigo and slate grey space. High-end architectural photography aesthetic, cinematic depth of field, subtle textures of glass and light.',
          config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '16:9',
          },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
          const base64 = response.generatedImages[0].image.imageBytes;
          setBgImageUrl(`data:image/jpeg;base64,${base64}`);
        }
      } catch (error) {
        console.error("Failed to generate background image:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBackgroundImage();
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      {/* Dynamic AI Background Image */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${isLoading ? 'opacity-0' : 'opacity-40'}`}>
        {bgImageUrl && (
          <div 
            className="w-full h-full bg-cover bg-center animate-ken-burns scale-110"
            style={{ backgroundImage: `url(${bgImageUrl})` }}
          />
        )}
      </div>

      {/* Fallback/Overlay Gradients */}
      <div className={`absolute inset-0 bg-gradient-to-b from-[#F9F8F4] via-transparent to-[#F9F8F4] ${bgImageUrl ? 'opacity-70' : 'opacity-100'}`} />

      {/* 3D Scene Overlay */}
      <div className="absolute inset-0 opacity-60 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
            <QuantumParticle position={[0, 0, 0]} color="#4F46E5" scale={1.2} scrollProgress={scrollYProgress} />
            <MacroscopicWave scrollProgress={scrollYProgress} />
          </Float>
          
          <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
             <QuantumParticle position={[-3, 1, -2]} color="#9333EA" scale={0.5} scrollProgress={scrollYProgress} />
             <QuantumParticle position={[3, -1, -3]} color="#C5A059" scale={0.6} scrollProgress={scrollYProgress} />
          </Float>

          <Environment preset="city" />
          <Stars radius={100} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
        </Canvas>
      </div>

      <style>{`
        @keyframes ken-burns {
          0% { transform: scale(1.1) translate(0, 0); }
          50% { transform: scale(1.2) translate(-1%, -1%); }
          100% { transform: scale(1.1) translate(0, 0); }
        }
        .animate-ken-burns {
          animation: ken-burns 60s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export const QuantumComputerScene: React.FC = () => {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }}>
        <ambientLight intensity={1} />
        <spotLight position={[5, 5, 5]} angle={0.3} penumbra={1} intensity={2} color="#C5A059" />
        <pointLight position={[-5, -5, -5]} intensity={0.5} />
        <Environment preset="studio" />
        
        <Float rotationIntensity={0.4} floatIntensity={0.2} speed={1}>
          <group rotation={[0, 0, 0]} position={[0, 0.5, 0]}>
            {/* Main Cryostat Structure (Gold Chandelier) */}
            
            {/* Top Plate */}
            <Cylinder args={[1.2, 1.2, 0.1, 64]} position={[0, 1, 0]}>
              <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.15} />
            </Cylinder>
            
            {/* Middle Stage */}
            <Cylinder args={[1, 1, 0.1, 64]} position={[0, 0.2, 0]}>
              <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.15} />
            </Cylinder>
            
            {/* Bottom Stage (Mixing Chamber) */}
            <Cylinder args={[0.6, 0.6, 0.1, 64]} position={[0, -0.6, 0]}>
              <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.15} />
            </Cylinder>

            {/* Connecting Rods */}
            <Cylinder args={[0.04, 0.04, 0.8, 16]} position={[0.5, 0.6, 0]}>
               <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
            </Cylinder>
            <Cylinder args={[0.04, 0.04, 0.8, 16]} position={[-0.5, 0.6, 0]}>
               <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
            </Cylinder>
             <Cylinder args={[0.04, 0.04, 0.8, 16]} position={[0, 0.6, 0.5]}>
               <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
            </Cylinder>
             <Cylinder args={[0.04, 0.04, 0.8, 16]} position={[0, 0.6, -0.5]}>
               <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
            </Cylinder>

             {/* Lower Rods */}
             <Cylinder args={[0.03, 0.03, 0.8, 16]} position={[0.2, -0.2, 0]}>
               <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
            </Cylinder>
            <Cylinder args={[0.03, 0.03, 0.8, 16]} position={[-0.2, -0.2, 0]}>
               <meshStandardMaterial color="#D1D5DB" metalness={0.8} roughness={0.2} />
            </Cylinder>

            {/* Coils/Wires - Copper colored */}
            <Torus args={[0.7, 0.015, 16, 64]} position={[0, -0.2, 0]} rotation={[Math.PI/2, 0, 0]}>
               <meshStandardMaterial color="#B87333" metalness={0.8} roughness={0.3} />
            </Torus>
             <Torus args={[0.3, 0.015, 16, 64]} position={[0, -1, 0]} rotation={[Math.PI/2, 0, 0]}>
               <meshStandardMaterial color="#B87333" metalness={0.8} roughness={0.3} />
            </Torus>
            
            {/* Central processor chip simulation at bottom */}
            <Box args={[0.2, 0.05, 0.2]} position={[0, -0.7, 0]}>
                <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
            </Box>
          </group>
        </Float>
      </Canvas>
    </div>
  );
}
