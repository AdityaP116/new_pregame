import { useFrame } from '@react-three/fiber';
import {
  useMemo,
  useRef,
  useEffect,
} from 'react';
import * as THREE from 'three';

import { useExperienceStore } from '../../store/useExperienceStore';
import { useDeviceClass } from '../../hooks/useDeviceClass';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const DESKTOP_PARTICLE_COUNT = 220;
const MOBILE_PARTICLE_COUNT = 60;

interface ParticleData {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  phase: number;
  size: number;
  red: boolean;
}

export function HeroParticles() {
  const deviceClass = useDeviceClass();
  const isMobile = deviceClass === 'mobile';
  const count = isMobile ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT;
  const reducedMotion = useReducedMotion();

  const pointsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particleData = useMemo<ParticleData[]>(() => {
    const particles: ParticleData[] = [];

    for (let i = 0; i < count; i += 1) {
      /*
       * Keep the title/logo region relatively open.
       */
      let x = THREE.MathUtils.randFloat(-8, 8);

      if (Math.abs(x) < 2.5) {
        x = x < 0
          ? THREE.MathUtils.randFloat(-8, -3)
          : THREE.MathUtils.randFloat(3, 8);
      }

      particles.push({
        position: new THREE.Vector3(
          x,
          THREE.MathUtils.randFloat(-12.0, 7.5),
          THREE.MathUtils.randFloat(-4.5, 1.5)
        ),
        velocity: new THREE.Vector3(
          THREE.MathUtils.randFloat(-0.003, 0.003),
          THREE.MathUtils.randFloat(0.002, 0.008),
          THREE.MathUtils.randFloat(-0.0015, 0.0015)
        ),
        phase: Math.random() * Math.PI * 2,
        size: THREE.MathUtils.randFloat(1.8, 4.2),
        red: Math.random() < 0.07,
      });
    }

    return particles;
  }, [count, isMobile]);

  const geometry = useMemo(() => {
    // Simple point geometry - a small quad for each particle
    const geo = new THREE.PlaneGeometry(1, 1, 1, 1);
    return geo;
  }, []);

  const material = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      side: THREE.DoubleSide,
    });
  }, []);

  const colors = useMemo(() => {
    const colorArray = new Float32Array(count * 3);
    const color = new THREE.Color();
    
    particleData.forEach((particle, index) => {
      const offset = index * 3;
      if (particle.red) {
        color.setRGB(1.0, 0.12, 0.07);
      } else {
        const brightness = THREE.MathUtils.randFloat(0.65, 1.0);
        color.setRGB(brightness, brightness, brightness * 0.96);
      }
      colorArray[offset] = color.r;
      colorArray[offset + 1] = color.g;
      colorArray[offset + 2] = color.b;
    });
    
    return colorArray;
  }, [particleData, count]);

  const sizes = useMemo(() => {
    const sizeArray = new Float32Array(count);
    particleData.forEach((particle, index) => {
      sizeArray[index] = particle.size;
    });
    return sizeArray;
  }, [particleData, count]);

  // Initialize InstancedMesh
  useEffect(() => {
    if (!pointsRef.current) return;
    
    const mesh = pointsRef.current;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    
    // Set initial matrices
    particleData.forEach((particle, index) => {
      dummy.position.copy(particle.position);
      dummy.scale.setScalar(particle.size);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }, [particleData, count, colors]);

  const wasRendered = useRef(true);
  const isActive = useRef(false);

  useEffect(() => {
    return useExperienceStore.subscribe((state) => {
      isActive.current = state.activeSceneIndex <= 2;
    });
  }, []);

  useFrame((state, delta) => {
    // Respect prefers-reduced-motion
    if (reducedMotion) return;

    const points = pointsRef.current;

    if (!points) {
      return;
    }

    if (!isActive.current) {
      if (points.visible) points.visible = false;
      wasRendered.current = false;
      return;
    }
    if (!points.visible) points.visible = true;

    const dt = wasRendered.current ? delta : 100;
    wasRendered.current = true;

    const time = state.clock.getElapsedTime();
    const speedMult = isMobile ? 2.0 : 1.0;

    const t25 = time * 0.25;
    const t35 = time * 0.35;

    // Update particle positions and matrices
    particleData.forEach((particle, index) => {
      particle.position.x +=
        (particle.velocity.x +
          Math.sin(t25 + particle.phase) * 0.0007) * speedMult;

      particle.position.y +=
        (particle.velocity.y +
          Math.cos(t35 + particle.phase) * 0.0005) * speedMult;

      particle.position.z += particle.velocity.z * speedMult;

      // Wrap around vertical bounds
      if (particle.position.y > 7.5) {
        particle.position.y = -12.0;
      } else if (particle.position.y < -12.0) {
        particle.position.y = 7.5;
      }

      if (particle.position.x > 8) {
        particle.position.x = -8;
      } else if (particle.position.x < -8) {
        particle.position.x = 8;
      }

      // Calculate dynamic size based on depth (optional perspective effect)
      const dynamicSize = particle.size;

      // Update instance matrix
      dummy.position.copy(particle.position);
      dummy.scale.setScalar(dynamicSize);
      dummy.rotation.z = Math.sin(time * 0.5 + particle.phase) * 0.1;
      dummy.updateMatrix();
      points.setMatrixAt(index, dummy.matrix);

      // Update color (pulsing for red particles)
      const color = new THREE.Color();
      if (particle.red) {
        const pulse = Math.sin(time * 3 + particle.phase) * 0.5 + 0.5;
        color.setRGB(1.0, 0.12 * pulse, 0.07 * pulse);
      } else {
        const brightness = 0.65 + Math.sin(time * 0.7 + particle.phase) * 0.175;
        color.setRGB(brightness, brightness, brightness * 0.96);
      }
      points.instanceColor!.setXYZ(index, color.r, color.g, color.b);
    });

    points.instanceMatrix.needsUpdate = true;
    points.instanceColor!.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={pointsRef}
      args={[geometry, material, count]}
      frustumCulled={false}
      renderOrder={10}
    />
  );
}