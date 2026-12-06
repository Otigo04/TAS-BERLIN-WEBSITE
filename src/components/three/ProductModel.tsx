"use client";

import { Suspense, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Center, ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";

export interface ModelMotion {
  /** 0 → 1: eine volle Drehung um die Hochachse */
  turn: number;
  /** 0 → 1: Teile fahren auseinander (Explosionsansicht) */
  explode: number;
  /** Optional: Explosion je Bauteil (Knotenname aus Blender), 0 → 1. Fehlt ein Name, gilt `explode`. */
  parts?: Record<string, number>;
  /** Optional: Neigung nach vorn in Umdrehungen (für Drei-Viertel-Ansicht) */
  tilt?: number;
  /**
   * Optional: Bildausschnitt. `focus` ist die Höhe im Modell (Blender-Einheiten, Z-oben → Y),
   * die in die Bildmitte rückt; `x` schiebt seitlich (Weltkoordinaten), `zoom` vergrößert.
   */
  frame?: { x: number; y?: number; focus: number; zoom: number };
  /** Optional: Zeitposition der im GLB eingebauten Animation, 0 → 1 (z. B. Kabel rollt sich auf) */
  progress?: number;
  /** Optional: eigener Explosionsversatz je Bauteil (überschreibt den Wert aus Blender) */
  offsets?: Record<string, [number, number, number]>;
}

interface Part {
  obj: THREE.Object3D;
  name: string;
  base: THREE.Vector3;
  /** Versatz bei voller Explosion, in Modell-Einheiten */
  offset: THREE.Vector3;
}

/** Markenfarbe für hervorgehobene Bauteile (E-Marker) */
const HIGHLIGHT = new THREE.Color("#8A1C2C");

/**
 * Teile mit `extras.explode` im GLB (aus Blender, landet in `userData.explode`)
 * fahren genau um diesen Versatz auseinander. Modelle ohne diese Angabe
 * zerfallen wie bisher radial vom Mittelpunkt weg.
 */
function Model({ src, motion, explodeDistance }: { src: string; motion: RefObject<ModelMotion>; explodeDistance: number }) {
  const { scene, animations } = useGLTF(src);
  const group = useRef<THREE.Group>(null);
  const model = useMemo(() => cloneSkinned(scene), [scene]);
  const animated = animations.length > 0;

  // Eingebaute Animation (Skelett + Magnet-Impulse): ein Mixer, alle Clips laufen gemeinsam über `progress`
  const mixer = useMemo(() => {
    if (!animations.length) return null;
    const m = new THREE.AnimationMixer(model);
    for (const clip of animations) {
      m.clipAction(clip).play();
    }
    return m;
  }, [model, animations]);
  // knapp unter der Clip-Länge bleiben, sonst springt ein Loop-Clip zurück auf Anfang
  const duration = useMemo(() => Math.max(0.01, ...animations.map((c) => c.duration)) - 1e-3, [animations]);
  const shown = useRef(0);

  const { scaleAssembled, scaleExploded, parts, centerY, center } = useMemo(() => {
    if (mixer) {
      // Endpose ausmessen (Kabel aufgerollt), nicht die Startpose (Kabel hängt 150 cm herab)
      mixer.setTime(duration);
      model.updateMatrixWorld(true);
    }
    const box = new THREE.Box3();
    if (mixer) {
      model.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!m.isMesh || /^Magnet_/.test(m.name)) return;
        m.frustumCulled = false;
        if (m.isSkinnedMesh) {
          m.skeleton.update();
          m.computeBoundingBox();
          box.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld));
        } else box.union(new THREE.Box3().setFromObject(m));
      });
      mixer.setTime(0);
    } else box.setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 1e-6);
    const list: Part[] = [];
    const exploded = box.clone();

    model.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      // Teil = oberster benannter Knoten unter der Szene (Mesh selbst oder seine Gruppe)
      let node: THREE.Object3D = mesh;
      while (node.parent && node.parent !== model && !node.userData.explode) node = node.parent;
      if (list.some((p) => p.obj === node)) return;

      const e = node.userData.explode as number[] | undefined;
      let offset: THREE.Vector3;
      if (Array.isArray(e) && e.length === 3) {
        offset = new THREE.Vector3(e[0], e[1], e[2]);
      } else {
        const c = new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3()).sub(center);
        if (c.lengthSq() < 1e-8) c.set(0, 1, 0);
        offset = c.normalize().multiplyScalar(maxDim * explodeDistance);
      }
      list.push({ obj: node, name: node.name, base: node.position.clone(), offset });
      const partBox = new THREE.Box3().setFromObject(node);
      exploded.union(partBox.translate(offset));

    });

    const exSize = exploded.getSize(new THREE.Vector3());
    return {
      // aufgerolltes Kabel hat lange Stecker-Enden: etwas kleiner einpassen
      scaleAssembled: (mixer ? 2.0 : 2.4) / maxDim,
      scaleExploded: (mixer ? 2.0 : 2.4) / Math.max(exSize.x, exSize.y, exSize.z, 1e-6),
      parts: list,
      centerY: center.y,
      center,
    };
  }, [model, explodeDistance, mixer, duration]);

  // Materialien des E-Markers bekommen eine eigene Kopie, damit nur er leuchtet
  const highlights = useRef<THREE.MeshStandardMaterial[]>([]);
  useLayoutEffect(() => {
    const glow: THREE.MeshStandardMaterial[] = [];
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      m.receiveShadow = true;
      if (!/emarker/i.test(m.name) && !/emarker/i.test(m.parent?.name ?? "")) return;
      const swap = (mat: THREE.Material) => {
        if (!/chip/i.test(mat.name)) return mat;
        const c = (mat.userData.tasGlow ? mat : mat.clone()) as THREE.MeshStandardMaterial;
        c.userData.tasGlow = true;
        c.emissive = HIGHLIGHT.clone();
        glow.push(c);
        return c;
      };
      m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material);
    });
    highlights.current = glow;
  }, [model]);

  const target = useMemo(() => new THREE.Vector3(), []);
  const custom = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const { turn, explode, parts: perPart, tilt = 0, frame, offsets, progress = 0 } = motion.current ?? { turn: 0, explode: 0 };
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, turn * Math.PI * 2, 6, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tilt * Math.PI * 2, 6, dt);
    const s = THREE.MathUtils.lerp(scaleAssembled, scaleExploded, explode) * (frame?.zoom ?? 1);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 6, dt));
    if (frame) {
      g.position.x = THREE.MathUtils.damp(g.position.x, frame.x, 6, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, (frame.y ?? 0) - (frame.focus - centerY) * g.scale.x, 6, dt);
    }
    if (mixer) {
      shown.current = THREE.MathUtils.damp(shown.current, progress, 10, dt);
      mixer.setTime(shown.current * duration);
    }
    const k = 1 - Math.exp(-8 * dt);
    for (const p of parts) {
      const o = offsets?.[p.name];
      const off = o ? custom.set(o[0], o[1], o[2]) : p.offset;
      target.copy(p.base).addScaledVector(off, perPart?.[p.name] ?? explode);
      p.obj.position.lerp(target, k);
    }
    // E-Marker glüht in Bordeaux, sobald das Kabel offen ist
    const glow = THREE.MathUtils.smoothstep(perPart?.EMarker_Chip ?? explode, 0.55, 0.95) * 2.5;
    for (const m of highlights.current) m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, glow, 6, dt);
  });

  return (
    <group ref={group} scale={scaleAssembled}>
      {animated ? (
        <group position={[-center.x, -center.y, -center.z]}>
          <primitive object={model} />
        </group>
      ) : (
        <Center>
          <primitive object={model} />
        </Center>
      )}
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
  shadow = true,
}: {
  src: string;
  motion: RefObject<ModelMotion>;
  explodeDistance?: number;
  className?: string;
  shadow?: boolean;
}) {
  return (
    <div className={className}>
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0.4, 5.2], fov: 30 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
        <Suspense fallback={null}>
          <Model src={src} motion={motion} explodeDistance={explodeDistance} />
          {/* Studio-Licht ohne externe HDRI-Datei: Softbox oben, zwei Lichtstreifen für lange Reflexe auf Gehäuse und Gold */}
          <Environment resolution={512}>
            <Lightformer form="rect" intensity={2.4} position={[0, 4, 1]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
            <Lightformer form="rect" intensity={4} position={[-3.2, 0.5, 1.5]} rotation-y={Math.PI / 2.4} scale={[0.7, 7, 1]} />
            <Lightformer form="rect" intensity={3} position={[3.2, 0.5, 0.5]} rotation-y={-Math.PI / 2.4} scale={[0.7, 7, 1]} />
            <Lightformer form="rect" intensity={1.2} position={[0, 1, -4]} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={0.7} position={[1.5, 1.2, 5]} rotation-y={Math.PI} scale={[3, 2, 1]} />
            <Lightformer form="rect" intensity={0.6} position={[0, -3, 3]} rotation-x={-Math.PI / 3} scale={[6, 3, 1]} />
          </Environment>
        </Suspense>
        {shadow && <ContactShadows position={[0, -1.35, 0]} opacity={0.35} blur={2.6} scale={6} far={2} />}
      </Canvas>
    </div>
  );
}
