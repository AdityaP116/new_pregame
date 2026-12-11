import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { useRef, useEffect } from 'react';
import * as THREE from 'three';

let registeredRenderer: { gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera } | null = null;

export function registerPipelineRenderer(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
  registeredRenderer = { gl, scene, camera };
}

const HIGH_PRIORITY_ASSETS = [
  '/assets/brand/pregame-logo.webp',
  '/assets/brand/pregame-logo-mobile.webp',
  '/assets/brand/pregame-hero-title.webp',
  '/assets/brand/pregame-hero-title-mobile.webp',
  '/assets/brand/grand-prize-transparent.webp',
  '/assets/brand/grand-prize-transparent-mobile.webp',
  '/assets/brand/grand-prize-text.webp',
  '/assets/images/rs500-note.webp',
  '/assets/images/cards/pregame-card-back.png',
  '/assets/images/cards/pregame-card-back-mobile.webp',
  '/assets/images/cards/pregame-card-joker.png',
  '/assets/images/cards/pregame-card-joker-mobile.webp',
  '/assets/images/cards/pregame-card-king.png',
  '/assets/images/cards/pregame-card-king-mobile.webp',
  '/assets/images/trailer-poster.webp',
  '/assets/textures/red-leather.jpg',
  '/assets/textures/red-leather-landscape.jpg',
];

const LOW_PRIORITY_ASSETS = [
  '/assets/3d/objects/right_hand.glb',
  '/assets/documents/video-submission-guide.pdf',
];

export function initScenePipeline() {
  if (typeof window === 'undefined') return () => {};

  let cancelled = false;
  let highPriorityIndex = 0;
  let lowPriorityIndex = 0;

  const processNextHighPriority = () => {
    if (cancelled) return;
    if (highPriorityIndex >= HIGH_PRIORITY_ASSETS.length) { processNextLowPriority(); return; }
    const asset = HIGH_PRIORITY_ASSETS[highPriorityIndex];
    if (asset.endsWith('.glb') || asset.endsWith('.gltf')) {
      const loader = new (require('three').GLTFLoader)();
      loader.load(asset, () => { highPriorityIndex++; processNextHighPriority(); }, undefined, () => { highPriorityIndex++; processNextHighPriority(); });
    } else {
      const img = new Image();
      img.onload = () => { highPriorityIndex++; processNextHighPriority(); };
      img.onerror = () => { highPriorityIndex++; processNextHighPriority(); };
      img.src = asset;
    }
  };

  const processNextLowPriority = () => {
    if (cancelled) return;
    if (lowPriorityIndex >= LOW_PRIORITY_ASSETS.length) return;
    const asset = LOW_PRIORITY_ASSETS[lowPriorityIndex];
    if (asset.endsWith('.glb') || asset.endsWith('.gltf')) {
      const loader = new (require('three').GLTFLoader)();
      loader.load(asset, () => { lowPriorityIndex++; processNextLowPriority(); }, undefined, () => { lowPriorityIndex++; processNextLowPriority(); });
    } else {
      const img = new Image();
      img.onload = () => { lowPriorityIndex++; processNextLowPriority(); };
      img.onerror = () => { lowPriorityIndex++; processNextLowPriority(); };
      img.src = asset;
    }
  };

  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(() => { processNextHighPriority(); }, { timeout: 5000 });
  } else {
    setTimeout(() => { processNextHighPriority(); }, 5000);
  }

  return () => { cancelled = true; };
}

export function useScenePipeline() {
  const { gl, scene, camera } = useRef<{ gl: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.Camera } | null>(null).current || {};
  return { gl, scene, camera };
}

if (typeof window !== 'undefined') {
  HIGH_PRIORITY_ASSETS.forEach((asset) => {
    if (!asset.endsWith('.glb') && !asset.endsWith('.gltf')) { useTexture.preload(asset); }
  });
}