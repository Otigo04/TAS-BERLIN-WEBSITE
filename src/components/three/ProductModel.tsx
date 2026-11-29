"use client";

import { Suspense, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export interface ModelMotion {
  /** 0 → 1: eine volle Drehung um die Hochachse */
  turn: number;
  /** 0 → 1: Teile fahren auseinander (Explosionsansicht) */
  explode: number;
}

interface Part {
  obj: THREE.Object3D;
  base: THREE.Vector3;
  dir: THREE.Vector3;
}

function Model({ src, motion, explodeDistance }: { src: string; motion: RefObject<ModelMotion>; explodeDistance: number }) {
  const { scene } = useGLTF(src);
  const group = useRef<THREE.Group>(null);
  const model = useMemo(() => scene.clone(true), [scene]);

  // Modell auf Einheitsgröße bringen und Explosionsrichtungen je Teil merken
  const { scale, parts } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 2.4 / Math.max(size.x, size.y, size.z, 1e-6);
    const meshes: Part[] = [];
    model.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
        const dir = c.sub(center);
        // Teile ohne Versatz fahren entlang der Längsachse
        if (dir.lengthSq() < 1e-8) dir.set(0, 1, 0);
        meshes.push({ obj: o, base: o.position.clone(), dir: dir.normalize().multiplyScalar(Math.max(size.x, size.y, size.z)) });
      }
    });
    return { scale: s, parts: meshes };
  }, [model]);

  useLayoutEffect(() => {
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
  }, [model]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const { turn, explode } = motion.current ?? { turn: 0, explode: 0 };
    const targetY = turn * Math.PI * 2;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetY, 6, dt);
    for (const p of parts) {
      const target = p.base.clone().addScaledVector(p.dir, explode * explodeDistance);
      p.obj.position.lerp(target, 1 - Math.exp(-8 * dt));
    }
  });

  return (
    <group ref={group} scale={scale}>
      <Center>
        <primitive object={model} />
      </Center>
    </group>
  );
}

/**
 * Zeigt ein GLB-Produktmodell. Drehung und Explosion kommen von außen über `motion`
 * (z. B. aus einem ScrollTrigger), damit dieselbe Komponente im Hero und auf
 * Produktseiten funktioniert.
 */
export default function ProductModel({
  src,
  motion,
  explodeDistance = 0.2,
  className,
}: {
  src: string;
  motion: RefObject<ModelMotion>;
  explodeDistance?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.4, 5.2], fov: 30 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
        <Suspense fallback={null}>
          <Model src={src} motion={motion} explodeDistance={explodeDistance} />
          {/* Studio-Licht ohne externe HDRI-Datei */}
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={3} position={[0, 3, 2]} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={1.5} position={[-4, 0, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
            <Lightformer form="rect" intensity={1} position={[4, 0, -1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
          </Environment>
        </Suspense>
        <ContactShadows position={[0, -1.35, 0]} opacity={0.35} blur={2.6} scale={6} far={2} />
      </Canvas>
    </div>
  );
}
