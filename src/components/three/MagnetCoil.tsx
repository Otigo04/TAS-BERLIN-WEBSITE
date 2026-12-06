"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ARC, COIL, COUNT, LINE_COUNT, coilShape, createState, fieldLines, restBounds } from "@/lib/magnetCoil";
import type { ModelMotion } from "./ProductModel";

/** Segmente um den Kabelumfang */
const RAD = 22;
const BLUE = new THREE.Color("#1f7cf0");
const UP = new THREE.Vector3(0, 1, 0);

/** Unterkante der Spule im Bild (für den Kontaktschatten) */
export const COIL_FLOOR = -0.85;

function tubeGeometry() {
  const n = COUNT * (RAD + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute("glow", new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
  const uv = new Float32Array(n * 2);
  const circ = 2 * Math.PI * COIL.radius;
  for (let i = 0; i < COUNT; i++) {
    for (let j = 0; j <= RAD; j++) {
      const k = i * (RAD + 1) + j;
      uv[k * 2] = j / RAD;
      uv[k * 2 + 1] = ARC[i] / circ;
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

/** Feldlinien: dünne Röhrchen, Striche wandern langsam von Windung zu Windung */
function fieldMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: BLUE } },
    vertexShader: /* glsl */ `
      attribute float aLen;
      attribute float aStrength;
      varying float vY;
      varying float vLen;
      varying float vStrength;
      void main() {
        vY = position.y;
        vLen = aLen;
        vStrength = aStrength;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      varying float vY;
      varying float vLen;
      varying float vStrength;
      void main() {
        float ends = smoothstep(0.0, 0.18, vY) * smoothstep(1.0, 0.82, vY);
        float d = fract(vY * max(vLen, 0.3) * 2.2 - uTime * 0.9);
        float dash = smoothstep(0.0, 0.12, d) * smoothstep(0.75, 0.55, d);
        float a = min(1.0, vStrength * 1.6) * ends * (0.3 + 0.7 * dash);
        if (a < 0.003) discard;
        vec3 c = mix(uColor, vec3(0.55, 0.8, 1.0), 0.3 * dash * ends);
        gl_FragColor = vec4(c, a);
      }
    `,
  });
}

/**
 * Magnetkabel TAS-C10: Spule geht beim Scrollen smooth auseinander und schnappt
 * wieder zusammen. Kabelschlauch wird jedes Bild aus der Kurve gebaut, Stecker,
 * Geflecht und Materialien kommen aus dem Blender-GLB.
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
      p.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.castShadow = true;
        m.frustumCulled = false;
        const mat = m.material as THREE.MeshPhysicalMaterial;
        if (/Alu/.test(mat.name)) {
          // eloxiertes, fein gestrahltes Aluminium: satiniert mit weichem Glanz
          mat.roughness = 0.32;
          mat.metalness = 1;
          mat.envMapIntensity = 1.25;
        } else if (/Steel/.test(mat.name)) {
          mat.roughness = 0.14;
          mat.envMapIntensity = 1.4;
        }
      });
    }

    const braid = (sample.material as THREE.MeshPhysicalMaterial).clone();
    braid.metalness = 0;
    braid.envMapIntensity = 0.9;
    braid.sheen = 0.6;
    braid.sheenRoughness = 0.45;
    braid.sheenColor = new THREE.Color("#c9ccd2");
    braid.specularIntensity = 0.45;
    braid.normalScale.set(1.15, 1.15);
    for (const tex of [braid.map, braid.normalMap, braid.roughnessMap]) if (tex) tex.anisotropy = 8;
    braid.onBeforeCompile = (shader) => {
      shader.uniforms.glowColor = { value: BLUE };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float glow;\nvarying float vGlow;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = glow;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 glowColor;\nvarying float vGlow;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += glowColor * vGlow * 1.2;");
    };

    const cable = new THREE.Mesh(tubeGeometry(), braid);
    cable.castShadow = true;
    cable.receiveShadow = true;
    cable.frustumCulled = false;

    const lineGeo = new THREE.CylinderGeometry(0.042, 0.042, 1, 6, 1, true).translate(0, 0.5, 0);
    lineGeo.setAttribute("aLen", new THREE.InstancedBufferAttribute(new Float32Array(LINE_COUNT), 1).setUsage(THREE.DynamicDrawUsage));
    lineGeo.setAttribute("aStrength", new THREE.InstancedBufferAttribute(new Float32Array(LINE_COUNT), 1).setUsage(THREE.DynamicDrawUsage));
    const lines = new THREE.InstancedMesh(lineGeo, fieldMaterial(), LINE_COUNT);
    lines.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    lines.frustumCulled = false;
    lines.renderOrder = 2;

    // fester Bildausschnitt: zu und ganz offen passen beide hinein, unterste Windung steht auf dem Boden
    const b = restBounds();
    const w = b.max[0] - b.min[0] + 3;
    const h = b.openTop - b.min[1] + 2.5;
    const scale = Math.min(2.3 / w, 1.95 / h);
    const center = new THREE.Vector3((b.min[0] + b.max[0]) / 2, b.min[1] - COIL_FLOOR / scale, (b.min[2] + b.max[2]) / 2);
    return { top, bottom, cable, lines, scale, center };
  }, [scene]);

  useLayoutEffect(
    () => () => {
      parts.cable.geometry.dispose();
      parts.lines.geometry.dispose();
      (parts.cable.material as THREE.Material).dispose();
      (parts.lines.material as THREE.Material).dispose();
    },
    [parts],
  );

  const work = useMemo(
    () => ({
      state: createState(),
      pts: new Float32Array(COUNT * 3),
      glow: new Float32Array(COUNT),
      base: new Float32Array(LINE_COUNT * 3),
      length: new Float32Array(LINE_COUNT),
      strength: new Float32Array(LINE_COUNT),
      tan: new THREE.Vector3(),
      nrm: new THREE.Vector3(),
      bin: new THREE.Vector3(),
      p: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      m: new THREE.Matrix4(),
      t: 0,
    }),
    [],
  );

  const build = (t: number, time: number) => {
    const { pts, glow, tan, nrm, bin, p, a, b, state } = work;
    coilShape(t, time, state, pts, glow);
    const geo = parts.cable.geometry;
    const P = geo.attributes.position.array as Float32Array;
    const N = geo.attributes.normal.array as Float32Array;
    const G = geo.attributes.glow.array as Float32Array;
    const r = COIL.radius;

    for (let i = 0; i < COUNT; i++) {
      a.fromArray(pts, Math.max(0, i - 1) * 3);
      b.fromArray(pts, Math.min(COUNT - 1, i + 1) * 3);
      tan.subVectors(b, a).normalize();
      if (i === 0) nrm.crossVectors(tan, UP).normalize();
      else nrm.addScaledVector(tan, -nrm.dot(tan)).normalize(); // Parallel-Transport
      bin.crossVectors(tan, nrm);
      p.fromArray(pts, i * 3);
      for (let j = 0; j <= RAD; j++) {
        const ang = (j / RAD) * Math.PI * 2;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const nx = nrm.x * c + bin.x * s;
        const ny = nrm.y * c + bin.y * s;
        const nz = nrm.z * c + bin.z * s;
        const k = i * (RAD + 1) + j;
        P[k * 3] = p.x + nx * r;
        P[k * 3 + 1] = p.y + ny * r;
        P[k * 3 + 2] = p.z + nz * r;
        N[k * 3] = nx;
        N[k * 3 + 1] = ny;
        N[k * 3 + 2] = nz;
        G[k] = glow[i];
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
    geo.attributes.glow.needsUpdate = true;

    // Feldlinien
    fieldLines(state, work.base, work.length, work.strength);
    const L = parts.lines;
    const aLen = L.geometry.attributes.aLen as THREE.InstancedBufferAttribute;
    const aStr = L.geometry.attributes.aStrength as THREE.InstancedBufferAttribute;
    for (let n = 0; n < LINE_COUNT; n++) {
      const h = Math.max(1e-4, work.length[n]);
      work.m.makeScale(1, h, 1).setPosition(work.base[n * 3], work.base[n * 3 + 1], work.base[n * 3 + 2]);
      L.setMatrixAt(n, work.m);
      aLen.array[n] = work.length[n];
      aStr.array[n] = work.strength[n];
    }
    L.instanceMatrix.needsUpdate = true;
    aLen.needsUpdate = true;
    aStr.needsUpdate = true;
    L.visible = state.gaps.some((g) => g > 0.04);

    // Stecker sitzen fest auf den Kabelenden, Breitseite waagerecht
    const place = (obj: THREE.Object3D, at: number, outward: number) => {
      const i0 = at === 0 ? 0 : COUNT - 3;
      a.fromArray(pts, i0 * 3);
      b.fromArray(pts, (i0 + 2) * 3);
      const y = tan.subVectors(b, a).normalize().multiplyScalar(outward);
      const x = nrm.crossVectors(UP, y);
      if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
      x.normalize();
      const z = bin.crossVectors(x, y).normalize();
      work.m.makeBasis(x, y, z).setPosition(p.fromArray(pts, at * 3));
      work.m.decompose(obj.position, obj.quaternion, obj.scale);
    };
    place(parts.top, 0, -1);
    place(parts.bottom, COUNT - 1, 1);
  };

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const { turn = 0, tilt = 0, progress = 0 } = motion.current ?? {};
    work.t = THREE.MathUtils.damp(work.t, progress, 6, dt);
    const time = state.clock.elapsedTime;
    build(work.t, time);
    (parts.lines.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
    g.scale.setScalar(parts.scale);
    g.position.copy(parts.center).multiplyScalar(-parts.scale);
    const outer = g.parent!;
    outer.rotation.y = THREE.MathUtils.damp(outer.rotation.y, turn * Math.PI * 2, 5, dt);
    outer.rotation.x = THREE.MathUtils.damp(outer.rotation.x, tilt * Math.PI * 2, 5, dt);
  });

  return (
    <group>
      <group ref={group}>
        <primitive object={parts.cable} />
        <primitive object={parts.lines} />
        <primitive object={parts.top} />
        <primitive object={parts.bottom} />
      </group>
    </group>
  );
}
