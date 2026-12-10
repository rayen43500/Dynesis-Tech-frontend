import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree, type ThreeEvent } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import gsap from 'gsap';

import { drawFace, loadFaceAssets, type FaceAssets, type FaceWords } from './draw';
import { PARTS, TIMELINE_LENGTH, restOf, type PartId, type PartSpec } from './parts';
import { clamp01, damp, type AssemblyStore } from './store';

/**
 * THE DIGITAL ASSEMBLY, built on the web3d integration pattern "Three.js + GSAP + React UI":
 *   3D layer        React Three Fiber: glass widgets, studio light, soft shadows, drawn on demand;
 *   animation layer GSAP: one timeline (components → assembly → finished page), played as the
 *                   opening and on every click, scrubbed back by ScrollTrigger while the stage is
 *                   pinned (DigitalAssembly);
 *   UI layer        React, outside the canvas: the pointer drag turns the page.
 * GSAP owns each widget's place; the pointer only lifts an inner group (one owner per property).
 */

const RADIUS: Record<PartId, number> = { window: 0.18, nav: 0.12, hero: 0.14, board: 0.14, services: 0.14, quote: 0.14, video: 0.14, stat: 0.14 };
/** the finished page faces the visitor, turned just enough to show its depth */
const WORLD_TURN = { x: 0.05, y: -0.17 };
/** how far the drag may turn it (radians) */
const DRAG_LIMIT = { yaw: 0.7, pitch: 0.32 };
const FOV = 26;

function roundedRect(path: THREE.Shape, w: number, h: number, r: number) {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const q = Math.PI / 2;
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.absarc(x1 - r, y0 + r, r, -q, 0, false);
  path.lineTo(x1, y1 - r);
  path.absarc(x1 - r, y1 - r, r, 0, q, false);
  path.lineTo(x0 + r, y1);
  path.absarc(x0 + r, y1 - r, r, q, Math.PI, false);
  path.lineTo(x0, y0 + r);
  path.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI + q, false);
  return path;
}

/** A glass slab: a rounded rectangle with depth and polished, eased edges. */
function slabGeometry(w: number, h: number, depth: number, radius: number) {
  const bevel = Math.min(0.014, depth / 4);
  const shape = roundedRect(new THREE.Shape(), w - bevel * 2, h - bevel * 2, Math.max(0.002, radius - bevel));
  const raw = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 12
  });
  raw.translate(0, 0, -(depth - bevel * 2) / 2);
  // smooth the bevel and corners, but keep the two big faces perfectly flat
  const geometry = toCreasedNormals(raw, Math.PI / 3);
  raw.dispose();
  const pos = geometry.getAttribute('position');
  const nor = geometry.getAttribute('normal');
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    const n = b.sub(a).cross(c.sub(a)).normalize();
    if (Math.abs(n.z) > 0.999) for (let k = 0; k < 3; k++) nor.setXYZ(i + k, 0, 0, Math.sign(n.z));
  }
  nor.needsUpdate = true;
  return geometry;
}

function gradientTexture(paint: (ctx: CanvasRenderingContext2D, size: number) => void) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  paint(canvas.getContext('2d') as CanvasRenderingContext2D, size);
  return new THREE.CanvasTexture(canvas);
}

function useSceneMaterials() {
  const materials = useMemo(() => {
    const halo = gradientTexture((ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(58, 160, 255, 0.9)');
      g.addColorStop(0.4, 'rgba(58, 160, 255, 0.28)');
      g.addColorStop(1, 'rgba(58, 160, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
    const floor = gradientTexture((ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(16, 29, 54, 0.3)');
      g.addColorStop(0.55, 'rgba(16, 29, 54, 0.1)');
      g.addColorStop(1, 'rgba(16, 29, 54, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
    return {
      /** the widgets' bodies: polished glass, faintly blue at the edges */
      glass: new THREE.MeshPhysicalMaterial({ color: '#e8f1fc', roughness: 0.34, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.32 }),
      /** the browser window's body, faded in as the page forms */
      frame: new THREE.MeshPhysicalMaterial({ color: '#f1f6fc', roughness: 0.34, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.3, transparent: true }),
      /** the finished page's blue edge light */
      glow: new THREE.MeshBasicMaterial({ color: '#2f95ff', transparent: true, opacity: 0, depthWrite: false }),
      halo: new THREE.MeshBasicMaterial({ map: halo, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
      floor: new THREE.MeshBasicMaterial({ map: floor, transparent: true, opacity: 0, depthWrite: false }),
      textures: [halo, floor]
    };
  }, []);
  useEffect(
    () => () => {
      const { textures, ...rest } = materials;
      Object.values(rest).forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
    [materials]
  );
  return materials;
}

type SceneMaterials = ReturnType<typeof useSceneMaterials>;

/** Studio light: a soft room for the reflections (built here, nothing downloaded), a key light
 *  from high on the left whose shadows fall softly on the page, a cool fill from the right. */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.85;
    room.dispose();
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <hemisphereLight args={['#ffffff', '#dce5ef', 0.55]} />
      <directionalLight
        position={[-5, 7, 10]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={7}
        shadow-blurSamples={16}
        shadow-bias={-0.0004}
      >
        <orthographicCamera attach="shadow-camera" args={[-6.5, 6.5, 5, -5, 1, 30]} />
      </directionalLight>
      <directionalLight position={[6, 2, 6]} intensity={0.35} color="#e3eeff" />
    </>
  );
}

interface WidgetProps {
  part: PartSpec;
  texture: THREE.Texture;
  m: SceneMaterials;
  register: (id: PartId, outer: THREE.Group | null, face: THREE.MeshPhysicalMaterial | null) => void;
}

/** One widget: its glass body and its printed face; the outer group belongs to GSAP's timeline,
 *  the inner one rises a little under the pointer. */
function Widget({ part, texture, m, register }: WidgetProps) {
  const invalidate = useThree((s) => s.invalidate);
  const inner = useRef<THREE.Group>(null);
  const w = part.w / 100;
  const h = part.h / 100;
  const isWindow = part.id === 'window';
  const geometry = useMemo(() => slabGeometry(w, h, part.depth, RADIUS[part.id]), [w, h, part.depth, part.id]);
  const plane = useMemo(() => new THREE.PlaneGeometry(w, h), [w, h]);
  const face = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: texture,
        // the screen gives a little light of its own: whites stay white, as on a real display
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: texture,
        emissiveIntensity: 0.3,
        transparent: true,
        roughness: 0.42,
        metalness: 0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.25,
        envMapIntensity: 0.45
      }),
    [texture]
  );
  useEffect(
    () => () => {
      geometry.dispose();
      plane.dispose();
    },
    [geometry, plane]
  );
  useEffect(() => () => face.dispose(), [face]);

  const lift = (z: number) =>
    inner.current && gsap.to(inner.current.position, { z, duration: 0.45, ease: 'power3.out', overwrite: true, onUpdate: invalidate });

  return (
    <group ref={(g) => register(part.id, g, isWindow ? face : null)}>
      <group ref={inner}>
        <mesh geometry={geometry} material={isWindow ? m.frame : m.glass} castShadow={!isWindow} receiveShadow />
        <mesh
          geometry={plane}
          material={face}
          position={[0, 0, part.depth / 2 + 0.002]}
          receiveShadow
          onPointerOver={
            isWindow
              ? undefined
              : (e: ThreeEvent<PointerEvent>) => {
                  e.stopPropagation();
                  lift(0.16);
                }
          }
          onPointerOut={isWindow ? undefined : () => lift(0)}
        />
        {isWindow ? (
          <>
            {/* the finished page's edge light */}
            <mesh position={[0, -h / 2 + 0.01, part.depth / 2 + 0.004]} material={m.glow}>
              <planeGeometry args={[w - 0.5, 0.035]} />
            </mesh>
            <mesh position={[0, -h / 2 - 0.05, -0.02]} material={m.halo}>
              <planeGeometry args={[w + 1.4, 1.3]} />
            </mesh>
          </>
        ) : null}
      </group>
    </group>
  );
}

interface PageProps {
  store: AssemblyStore;
  words: FaceWords;
  onReady: () => void;
}

function Page({ store, words, onReady }: PageProps) {
  const { camera, size, invalidate, gl } = useThree();
  const m = useSceneMaterials();
  const [assets, setAssets] = useState<FaceAssets | null>(null);
  const [textures, setTextures] = useState<Partial<Record<PartId, THREE.CanvasTexture>>>({});
  const outers = useRef<Partial<Record<PartId, THREE.Group>>>({});
  const world = useRef<THREE.Group>(null);
  const windowFace = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const wordsKey = JSON.stringify(words);

  useEffect(() => {
    let cancelled = false;
    loadFaceAssets().then((a) => {
      if (!cancelled) setAssets(a);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // draw (and redraw, when the language changes) the faces
  useEffect(() => {
    if (!assets) return;
    const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    setTextures((current) => {
      const next: Partial<Record<PartId, THREE.CanvasTexture>> = {};
      for (const part of PARTS) {
        const canvas = drawFace(part, JSON.parse(wordsKey) as FaceWords, assets);
        const existing = current[part.id];
        if (existing) {
          existing.image = canvas;
          existing.needsUpdate = true;
          next[part.id] = existing;
        } else {
          const t = new THREE.CanvasTexture(canvas);
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = anisotropy;
          next[part.id] = t;
        }
      }
      return next;
    });
    invalidate();
  }, [assets, wordsKey, gl, invalidate]);

  // the textures are released with the scene
  const texturesRef = useRef(textures);
  texturesRef.current = textures;
  useEffect(
    () => () => {
      Object.values(texturesRef.current).forEach((t) => t?.dispose());
    },
    []
  );
  // the latest callback, without rebuilding the timeline when the parent re-renders
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  const ready = PARTS.every((p) => textures[p.id]);

  // the timeline, the opening, the scroll, the pointer: set up once the widgets exist
  useEffect(() => {
    if (!ready) return;
    const cam = { x: 0, y: 0 };
    const place = (p: number) => {
      // the finished page fills the stage (whichever of its width or height runs out first) and
      // the camera steps back while the parts are apart, so every one of them stays in the frame
      const { width, height } = sizeRef.current;
      const aspect = width / Math.max(1, height);
      const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      const fit = Math.max(6.2 / (2 * t), 11.2 / (2 * t * aspect));
      const distance = fit * (1 + 0.55 * (1 - p));
      camera.position.set(cam.x * 0.8, 0.25 - cam.y * 0.45, distance);
      camera.lookAt(0, 0, 0);
    };

    let tick: ((time: number, delta: number) => void) | null = null;
    const context = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.inOut' } });
      for (const part of PARTS) {
        const outer = outers.current[part.id];
        if (!outer) continue;
        const [x, y, z] = restOf(part);
        tl.fromTo(outer.position, { x: x + part.dx, y: y + part.dy, z: z + part.dz }, { x, y, z, duration: part.travel }, part.at);
        tl.fromTo(outer.rotation, { x: part.rx, y: part.ry, z: part.rz }, { x: 0, y: 0, z: 0, duration: part.travel }, part.at);
      }
      // stage 02: the window forms behind the widgets; stage 03: the finished page lights up
      const fades = [m.frame, windowFace.current].filter(Boolean) as THREE.Material[];
      tl.fromTo(fades, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out' }, 0.25);
      tl.fromTo(m.floor, { opacity: 0.2 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }, 1.1);
      tl.fromTo(m.glow, { opacity: 0 }, { opacity: 0.9, duration: 0.5, ease: 'power2.out' }, TIMELINE_LENGTH - 0.55);
      tl.fromTo(m.halo, { opacity: 0 }, { opacity: 0.55, duration: 0.6, ease: 'power2.out' }, TIMELINE_LENGTH - 0.6);
      tl.set({}, {}, TIMELINE_LENGTH);

      if (store.fixed === null && store.motion) {
        // stages 01 → 03, as the page opens (a click plays them again: DigitalAssembly)
        gsap.to(store, { intro: 1, duration: TIMELINE_LENGTH, ease: 'none', delay: 0.4 });
      } else {
        store.intro = 1;
      }

      let last = -1;
      tick = (_time: number, deltaMs: number) => {
        const dt = Math.min(0.05, deltaMs / 1000);
        const p = store.fixed ?? clamp01(store.intro * (1 - store.scatter));
        let dirty = false;
        if (Math.abs(p - last) > 1e-5) {
          tl.progress(p);
          last = p;
          dirty = true;
        }

        // the drag: the page follows the pointer; let go, it keeps a little momentum, then
        // settles back to its place
        if (!store.dragging) {
          if (Math.abs(store.velYaw) > 1e-4 || Math.abs(store.velPitch) > 1e-4) {
            store.yaw += store.velYaw * dt;
            store.pitch += store.velPitch * dt;
            const decay = Math.exp(-5 * dt);
            store.velYaw *= decay;
            store.velPitch *= decay;
          }
          if (performance.now() - store.releasedAt > 1300) {
            store.yaw = damp(store.yaw, 0, 2.2, dt);
            store.pitch = damp(store.pitch, 0, 2.2, dt);
          }
        }
        store.yaw = Math.max(-DRAG_LIMIT.yaw, Math.min(DRAG_LIMIT.yaw, store.yaw));
        store.pitch = Math.max(-DRAG_LIMIT.pitch, Math.min(DRAG_LIMIT.pitch, store.pitch));
        const group = world.current;
        if (group) {
          const ry = damp(group.rotation.y, WORLD_TURN.y + store.yaw, 14, dt);
          const rx = damp(group.rotation.x, WORLD_TURN.x + store.pitch, 14, dt);
          if (Math.abs(ry - group.rotation.y) > 1e-5 || Math.abs(rx - group.rotation.x) > 1e-5) {
            group.rotation.set(rx, ry, 0);
            dirty = true;
          }
        }

        const nx = damp(cam.x, store.parallax && !store.dragging ? store.px : cam.x, 3, dt);
        const ny = damp(cam.y, store.parallax && !store.dragging ? store.py : cam.y, 3, dt);
        if (Math.abs(nx - cam.x) > 1e-4 || Math.abs(ny - cam.y) > 1e-4) {
          cam.x = nx;
          cam.y = ny;
          dirty = true;
        }
        if (dirty) {
          place(p);
          invalidate();
        }
      };
      gsap.ticker.add(tick);
    });

    store.wake = invalidate;
    place(store.fixed ?? clamp01(store.intro * (1 - store.scatter)));
    invalidate();
    // after the first frame with the widgets has reached the screen
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => readyRef.current());
    });
    return () => {
      cancelAnimationFrame(frame);
      if (tick) gsap.ticker.remove(tick);
      context.revert();
    };
  }, [ready, camera, invalidate, m, store]);

  // the stage was resized: reframe
  useEffect(() => {
    invalidate();
  }, [size, invalidate]);

  if (!ready) return null;

  return (
    <group ref={world} rotation={[WORLD_TURN.x, WORLD_TURN.y, 0]}>
      {PARTS.map((part) => (
        <Widget
          key={part.id}
          part={part}
          texture={textures[part.id] as THREE.CanvasTexture}
          m={m}
          register={(id, outer, face) => {
            if (outer) outers.current[id] = outer;
            if (face) windowFace.current = face;
          }}
        />
      ))}
      {/* the soft shadow the page casts on the floor below it */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -3.35, 0.4]} material={m.floor}>
        <planeGeometry args={[11, 3.2]} />
      </mesh>
    </group>
  );
}

export interface AssemblySceneProps {
  store: AssemblyStore;
  words: FaceWords;
  onReady: () => void;
}

export default function AssemblyScene({ store, words, onReady }: AssemblySceneProps) {
  return (
    <Canvas
      className="dt-asm__canvas"
      frameloop="demand"
      // never under 1.5: on a standard screen the thin glass edges are supersampled, not stepped
      dpr={[1.5, 2]}
      // filtered (VSM) shadows: soft and even, without the stepped edges thin panels get otherwise
      shadows="variance"
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, near: 0.1, far: 80, position: [0, 0.3, 16] }}
      onCreated={({ gl }) => {
        // true-to-brand colour: the interface keeps its exact blues and navy
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.setClearColor(0x000000, 0);
      }}
    >
      <Studio />
      <Page store={store} words={words} onReady={onReady} />
    </Canvas>
  );
}
