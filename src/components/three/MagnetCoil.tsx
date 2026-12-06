"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { COIL, COUNT, FINAL, TOP, coilShape } from "@/lib/magnetCoil";
import type { ModelMotion } from "./ProductModel";

/** Segmente um den Kabelumfang */
const RAD = 20;
const GLOW = new THREE.Color("#4AA8FF");
const UP = new THREE.Vector3(0, 1, 0);

/** Wo die Spule am Ende stehen soll (Unterkante, für den Kontaktschatten) */
export const COIL_FLOOR = -0.8;

function tubeGeometry() {
  const n = COUNT * (RAD + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const uv = new Float32Array(n * 2);
  const circ = 2 * Math.PI * COIL.radius;
  for (let i = 0; i < COUNT; i++) {
    for (let j = 0; j <= RAD; j++) {
      const k = i * (RAD + 1) + j;
      uv[k * 2] = j / RAD;
      uv[k * 2 + 1] = (i * COIL.ds) / circ;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const idx: number[] = [];
  for (let i = 0; i < COUNT - 1; i++) {
    for (let j = 0; j < RAD; j++) {
      const a = i * (RAD + 1) + j;
      const b = a + RAD + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  g.setIndex(idx);
  return g;
}

/**
 * Magnetkabel TAS-C10, das sich beim Scrollen von oben nach unten aufrollt.
 * Kabelschlauch wird jedes Bild neu aus der Kurve gebaut (keine Knochen, also
 * keine Knicke), Stecker, Geflecht und Materialien kommen aus dem Blender-GLB.
 */
export default function MagnetCoil({ src, motion }: { src: string; motion: RefObject<ModelMotion> }) {
  const { scene } = useGLTF(src);
  const group = useRef<THREE.Group>(null);

  const parts = useMemo(() => {
    const plug = scene.getObjectByName("C10_Plug");
    const sample = scene.getObjectByName("C10_Braid_Sample") as THREE.Mesh | undefined;
    if (!plug || !sample) throw new Error("C10-GLB unvollständig");
    const top = plug.clone(true);
    const bottom = plug.clone(true);
    for (const p of [top, bottom]) {
      p.position.set(0, 0, 0);
      p.rotation.set(0, 0, 0);
      p.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) {
          m.castShadow = true;
          m.frustumCulled = false;
        }
      });
    }

    const braid = (sample.material as THREE.MeshPhysicalMaterial).clone();
    // Nylon: matt, nur ein leichter Faserschimmer statt Kunststoffglanz
    braid.roughness = 1;
    braid.metalness = 0;
    braid.envMapIntensity = 0.8;
    if ("sheen" in braid) {
      braid.sheen = 0.35;
      braid.sheenRoughness = 0.55;
      braid.sheenColor = new THREE.Color("#9a9a9e");
    }
    if ("specularIntensity" in braid) braid.specularIntensity = 0.35;
    braid.normalScale.set(0.9, 0.9);
    // feines Geflecht unter flachem Winkel: Anisotropie gegen Flimmern
    for (const tex of [braid.map, braid.normalMap, braid.roughnessMap]) if (tex) tex.anisotropy = 8;
    braid.onBeforeCompile = (shader) => {
      shader.uniforms.glowColor = { value: GLOW };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float glow;\nvarying float vGlow;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = glow;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 glowColor;\nvarying float vGlow;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += glowColor * vGlow * 1.6;");
    };

    const tube = tubeGeometry();
    tube.setAttribute("glow", new THREE.BufferAttribute(new Float32Array(COUNT * (RAD + 1)), 1).setUsage(THREE.DynamicDrawUsage));
    const cable = new THREE.Mesh(tube, braid);
    cable.castShadow = true;
    cable.frustumCulled = false;

    // weicher blauer Feldschimmer um frisch eingerastete Windungen
    const haloGeo = tubeGeometry();
    haloGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(COUNT * (RAD + 1) * 4), 4).setUsage(THREE.DynamicDrawUsage));
    const halo = new THREE.Mesh(
      haloGeo,
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false }),
    );
    halo.frustumCulled = false;
    halo.renderOrder = 2;

    // Bildausschnitt: am Anfang die obersten ~40 cm, am Ende die ganze Spule
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    for (let i = 0; i < COUNT; i++) box.expandByPoint(v.fromArray(FINAL, i * 3));
    const floor = box.min.y;
    box.expandByScalar(2.6); // Stecker an den Enden
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    // Tiefe (Ende zeigt zur Kamera) zählt kaum fürs Bild, nur Breite und Höhe
    const scaleEnd = 2.05 / Math.max(size.x, size.y);
    const scaleStart = 2.6 / 42;
    return {
      top,
      bottom,
      cable,
      halo,
      frameStart: { scale: scaleStart, center: new THREE.Vector3(TOP[0], TOP[1] - 15, TOP[2]) },
      frameEnd: { scale: scaleEnd, center: center.clone().setY(floor - COIL_FLOOR / scaleEnd) },
    };
  }, [scene]);

  useLayoutEffect(
    () => () => {
      parts.cable.geometry.dispose();
      parts.halo.geometry.dispose();
      (parts.cable.material as THREE.Material).dispose();
      (parts.halo.material as THREE.Material).dispose();
    },
    [parts],
  );

  const work = useMemo(
    () => ({
      pts: new Float32Array(COUNT * 3),
      glow: new Float32Array(COUNT),
      tan: new THREE.Vector3(),
      nrm: new THREE.Vector3(),
      bin: new THREE.Vector3(),
      prev: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      m: new THREE.Matrix4(),
      shown: -1,
      t: 0,
      center: new THREE.Vector3(),
    }),
    [],
  );

  const build = (t: number) => {
    const { pts, glow, tan, nrm, bin, prev, a, b } = work;
    coilShape(t, pts, glow);
    const pos = parts.cable.geometry.attributes.position as THREE.BufferAttribute;
    const nor = parts.cable.geometry.attributes.normal as THREE.BufferAttribute;
    const gl = parts.cable.geometry.attributes.glow as THREE.BufferAttribute;
    const hpos = parts.halo.geometry.attributes.position as THREE.BufferAttribute;
    const hcol = parts.halo.geometry.attributes.color as THREE.BufferAttribute;
    const P = pos.array as Float32Array;
    const N = nor.array as Float32Array;
    const G = gl.array as Float32Array;
    const HP = hpos.array as Float32Array;
    const HC = hcol.array as Float32Array;
    const r = COIL.radius;
    const rh = r * 1.7;

    for (let i = 0; i < COUNT; i++) {
      const i0 = Math.max(0, i - 1);
      const i1 = Math.min(COUNT - 1, i + 1);
      a.fromArray(pts, i0 * 3);
      b.fromArray(pts, i1 * 3);
      tan.subVectors(b, a).normalize();
      if (i === 0) {
        nrm.crossVectors(tan, UP);
        if (nrm.lengthSq() < 1e-6) nrm.set(1, 0, 0);
        nrm.normalize();
      } else {
        // Parallel-Transport: Normale möglichst wenig verdrehen
        nrm.addScaledVector(tan, -nrm.dot(tan)).normalize();
      }
      bin.crossVectors(tan, nrm);
      prev.fromArray(pts, i * 3);
      const g = glow[i];
      for (let j = 0; j <= RAD; j++) {
        const ang = (j / RAD) * Math.PI * 2;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const nx = nrm.x * c + bin.x * s;
        const ny = nrm.y * c + bin.y * s;
        const nz = nrm.z * c + bin.z * s;
        const k = i * (RAD + 1) + j;
        P[k * 3] = prev.x + nx * r;
        P[k * 3 + 1] = prev.y + ny * r;
        P[k * 3 + 2] = prev.z + nz * r;
        N[k * 3] = nx;
        N[k * 3 + 1] = ny;
        N[k * 3 + 2] = nz;
        G[k] = g;
        HP[k * 3] = prev.x + nx * rh;
        HP[k * 3 + 1] = prev.y + ny * rh;
        HP[k * 3 + 2] = prev.z + nz * rh;
        HC[k * 4] = GLOW.r;
        HC[k * 4 + 1] = GLOW.g;
        HC[k * 4 + 2] = GLOW.b;
        HC[k * 4 + 3] = g * 0.32;
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
    gl.needsUpdate = true;
    hpos.needsUpdate = true;
    hcol.needsUpdate = true;
    parts.halo.visible = glow.some((x) => x > 0.01);

    // Stecker sitzen fest auf den Kabelenden, Breitseite waagerecht
    const place = (obj: THREE.Object3D, at: number, outward: number) => {
      const i0 = at === 0 ? 0 : COUNT - 2;
      a.fromArray(pts, i0 * 3);
      b.fromArray(pts, (i0 + 1) * 3);
      const y = tan.subVectors(b, a).normalize().multiplyScalar(outward);
      const x = nrm.crossVectors(UP, y);
      if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
      x.normalize();
      const z = bin.crossVectors(x, y).normalize();
      work.m.makeBasis(x, y, z).setPosition(prev.fromArray(pts, at * 3));
      obj.matrix.copy(work.m);
      obj.matrix.decompose(obj.position, obj.quaternion, obj.scale);
    };
    place(parts.top, 0, -1);
    place(parts.bottom, COUNT - 1, 1);
  };

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const { turn = 0, tilt = 0, progress = 0 } = motion.current ?? {};
    work.t = THREE.MathUtils.damp(work.t, progress, 8, dt);
    if (Math.abs(work.t - progress) < 1e-4) work.t = progress;
    if (work.t !== work.shown) {
      build(work.t);
      work.shown = work.t;
    }
    // Kamera fährt vom hängenden Kabel auf die fertige Spule
    const k = THREE.MathUtils.smoothstep(work.t, 0.02, 0.55);
    const { frameStart: A, frameEnd: B } = parts;
    const s = THREE.MathUtils.lerp(A.scale, B.scale, k);
    work.center.lerpVectors(A.center, B.center, k);
    g.scale.setScalar(s);
    g.position.set(-work.center.x * s, -work.center.y * s, -work.center.z * s);
    g.parent!.rotation.y = THREE.MathUtils.damp(g.parent!.rotation.y, turn * Math.PI * 2, 6, dt);
    g.parent!.rotation.x = THREE.MathUtils.damp(g.parent!.rotation.x, tilt * Math.PI * 2, 6, dt);
  });

  return (
    <group>
      <group ref={group}>
        <primitive object={parts.cable} />
        <primitive object={parts.halo} />
        <primitive object={parts.top} />
        <primitive object={parts.bottom} />
      </group>
    </group>
  );
}
