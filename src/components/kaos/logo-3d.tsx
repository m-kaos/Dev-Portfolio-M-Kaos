import React, { useEffect, useRef } from 'react';
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  Group,
  Mesh,
  ExtrudeGeometry,
  MeshMatcapMaterial,
  TextureLoader,
  SRGBColorSpace,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { LOGO_HEIGHT, LOGO_PATH, LOGO_WIDTH, logoSvg } from '../../lib/logo';
import { clamp, lerp } from '../../lib/motion';

export interface Stamp {
  id: number;
  x: number;
  y: number;
  angle: number;
  height: number;
}

export interface HomeSlot {
  x: number;
  y: number;
  height: number;
}

export interface Logo3DApi {
  /** 0..1. Scroll pulls the K to the centre of the screen, upright, at home size. */
  setPull(progress: number): void;
  /** The entrance: the K slams into its slot. */
  slam(): void;
}

interface Logo3DProps {
  /** Element that receives pointer input (the hero stage). */
  surfaceRef: React.RefObject<HTMLElement | null>;
  getHome: () => HomeSlot;
  apiRef: React.MutableRefObject<Logo3DApi | null>;
  onStamp: (stamp: Stamp) => void;
  onLeaveHome: () => void;
  onHover: (hovering: boolean) => void;
  onReady: () => void;
  reduced: boolean;
}

const GRAVITY = 2600;
const WALL_BOUNCE = 0.62;
const FLOOR_BOUNCE = 0.5;
const STAMP_SPEED = 850;
/** Released this close to its slot, without a throw, the K drops back in. */
const SNAP_RADIUS = 0.75;
const SNAP_SPEED = 520;
/** Seconds the K stands still on the floor before it walks itself home. */
const REST_BEFORE_RETURN = 5;
const MAX_THROW = 5200;
const CX = LOGO_WIDTH / 2;
const CY = LOGO_HEIGHT / 2;

/**
 * The K as a physical object. Rendered with three.js (extruded mark, red
 * lacquer matcap), simulated in screen pixels with a small hand-written
 * integrator: gravity, wall bounces, spin, squash, and a stamp on every hard hit.
 */
export default function Logo3D({
  surfaceRef,
  getHome,
  apiRef,
  onStamp,
  onLeaveHome,
  onHover,
  onReady,
  reduced,
}: Logo3DProps): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const surface = surfaceRef.current;
    if (!canvas || !surface) return undefined;

    // ---- three -----------------------------------------------------------
    let renderer: any;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = SRGBColorSpace;

    const scene = new Scene();
    const camera = new PerspectiveCamera(28, 1, 1, 6000);
    const group = new Group();
    scene.add(group);

    const svg = new SVGLoader().parse(logoSvg());
    const shapes = svg.paths.flatMap((p: any) => SVGLoader.createShapes(p));
    const depth = 9;
    const geometry = new ExtrudeGeometry(shapes, {
      depth,
      bevelEnabled: true,
      bevelThickness: 2.2,
      bevelSize: 1.1,
      bevelSegments: 6,
      curveSegments: 28,
    });
    geometry.translate(-CX, -CY, -depth / 2);
    geometry.computeVertexNormals();

    const material = new MeshMatcapMaterial({ color: 0xffffff });
    const mesh = new Mesh(geometry, material);
    group.add(mesh);

    let disposed = false;
    new TextureLoader().load('/kaos/matcap.webp', (texture: any) => {
      if (disposed) return;
      texture.colorSpace = SRGBColorSpace;
      material.matcap = texture;
      material.needsUpdate = true;
      onReady();
    });

    // ---- hit testing in logo space ----------------------------------------
    const hitPath = new Path2D(LOGO_PATH);
    const hitCtx = document.createElement('canvas').getContext('2d');
    if (hitCtx) hitCtx.lineWidth = 7;

    // ---- state -------------------------------------------------------------
    let width = 1;
    let height = 1;
    const body = {
      mode: 'home' as 'home' | 'free' | 'drag' | 'return',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      av: 0,
      yaw: 0,
      yawV: 0,
      squash: 0,
      squashV: 0,
      size: 200,
      restTime: 0,
    };
    const drag = { ox: 0, oy: 0, tx: 0, ty: 0, history: [] as Array<{ x: number; y: number; t: number }> };
    const ret = { fromX: 0, fromY: 0, fromAngle: 0, fromYaw: 0, start: 0, dur: 0.8, arc: 0 };
    let pull = 0;
    let pulledFar = false;
    let entrance = reduced ? 1 : 0;
    let entranceStart = 0;
    let hovering = false;
    let stampId = 0;
    let lastStampAt = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const dist = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(width / 2, -height / 2, dist);
      camera.near = dist / 10;
      camera.far = dist * 4;
      camera.updateProjectionMatrix();
      const home = getHome();
      body.size = home.height;
      if (body.mode === 'home') {
        body.x = home.x;
        body.y = home.y;
      } else {
        body.x = clamp(body.x, 0, width);
        body.y = clamp(body.y, 0, height);
      }
    };
    resize();

    const half = () => {
      // Rotated bounding box of the mark, in pixels.
      const s = body.size / LOGO_HEIGHT;
      const hw = (LOGO_WIDTH / 2) * s;
      const hh = (LOGO_HEIGHT / 2) * s;
      const c = Math.abs(Math.cos(body.angle));
      const n = Math.abs(Math.sin(body.angle));
      return { ex: c * hw + n * hh, ey: n * hw + c * hh };
    };

    const hitTest = (px: number, py: number): boolean => {
      if (!hitCtx || pull > 0.02) return false;
      const s = body.size / LOGO_HEIGHT;
      const dx = px - body.x;
      const dy = py - body.y;
      const cos = Math.cos(-body.angle);
      const sin = Math.sin(-body.angle);
      const lx = (dx * cos - dy * sin) / s + CX;
      const ly = (dx * sin + dy * cos) / s + CY;
      return hitCtx.isPointInPath(hitPath, lx, ly) || hitCtx.isPointInStroke(hitPath, lx, ly);
    };

    const stamp = (impact: number) => {
      const now = performance.now();
      if (impact < STAMP_SPEED || now - lastStampAt < 90) return;
      lastStampAt = now;
      stampId += 1;
      onStamp({ id: stampId, x: body.x, y: body.y, angle: body.angle, height: body.size });
      body.squash = -clamp(impact / 9000, 0.05, 0.28);
    };

    /** Fly the K back into its slot: a short hop, one spin, a soft landing. */
    const startReturn = (snap: boolean) => {
      const home = getHome();
      const dist = Math.hypot(home.x - body.x, home.y - body.y);
      const turn = Math.PI * 2;
      // Shortest way back to upright.
      ret.fromAngle = body.angle - Math.round(body.angle / turn) * turn;
      ret.fromX = body.x;
      ret.fromY = body.y;
      ret.fromYaw = body.yaw - Math.round(body.yaw / turn) * turn;
      ret.start = performance.now();
      ret.dur = snap ? 0.42 : clamp(0.55 + dist / 1800, 0.6, 1.05);
      ret.arc = snap ? 0 : Math.min(dist * 0.35, 240);
      body.vx = body.vy = body.av = body.yawV = 0;
      body.restTime = 0;
      body.mode = 'return';
    };

    // ---- input -------------------------------------------------------------
    const local = (e: { clientX: number; clientY: number }) => ({ x: e.clientX, y: e.clientY });

    const startDrag = (x: number, y: number) => {
      if (body.mode === 'home') onLeaveHome();
      body.mode = 'drag';
      drag.ox = x - body.x;
      drag.oy = y - body.y;
      drag.tx = x;
      drag.ty = y;
      drag.history = [{ x, y, t: performance.now() }];
      body.vx = 0;
      body.vy = 0;
      document.documentElement.classList.add('k-dragging');
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const p = local(e);
      if (!hitTest(p.x, p.y)) return;
      e.preventDefault();
      surface.setPointerCapture?.(e.pointerId);
      startDrag(p.x, p.y);
    };

    const onPointerMove = (e: PointerEvent) => {
      const p = local(e);
      if (body.mode === 'drag') {
        drag.tx = p.x;
        drag.ty = p.y;
        drag.history.push({ x: p.x, y: p.y, t: performance.now() });
        if (drag.history.length > 6) drag.history.shift();
        return;
      }
      if (e.pointerType === 'mouse') {
        const over = hitTest(p.x, p.y);
        if (over !== hovering) {
          hovering = over;
          onHover(over);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (body.mode !== 'drag') return;
      surface.releasePointerCapture?.(e.pointerId);
      const h = drag.history;
      const now = performance.now();
      const first = h.find((pt) => now - pt.t < 110) ?? h[0];
      const last = h[h.length - 1];
      const dt = Math.max(16, last.t - first.t) / 1000;
      body.vx = clamp((last.x - first.x) / dt, -MAX_THROW, MAX_THROW);
      body.vy = clamp((last.y - first.y) / dt, -MAX_THROW, MAX_THROW);
      if (now - last.t > 120) {
        body.vx *= 0.2;
        body.vy *= 0.2;
      }
      document.documentElement.classList.remove('k-dragging');
      const home = getHome();
      const near = Math.hypot(home.x - body.x, home.y - body.y) < home.height * SNAP_RADIUS;
      if (near && Math.hypot(body.vx, body.vy) < SNAP_SPEED) {
        startReturn(true);
        return;
      }
      body.av = clamp(body.vx * 0.0022, -14, 14);
      body.yawV += body.vx * 0.004;
      body.mode = 'free';
      body.restTime = 0;
    };

    // Touch: claim the gesture only when it starts on the K, so the page still scrolls.
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t && hitTest(t.clientX, t.clientY)) e.preventDefault();
    };
    const onTouchMove = (e: TouchEvent) => {
      if (body.mode === 'drag') e.preventDefault();
    };

    surface.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    surface.addEventListener('touchstart', onTouchStart, { passive: false });
    surface.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('resize', resize);

    // ---- api ---------------------------------------------------------------
    apiRef.current = {
      setPull(progress: number) {
        pull = clamp(progress, 0, 1);
        if (pull > 0.6) pulledFar = true;
        if (pull === 0 && pulledFar) {
          // Scrolled all the way back: the K goes home.
          pulledFar = false;
          const home = getHome();
          body.mode = 'home';
          body.x = home.x;
          body.y = home.y;
          body.vx = body.vy = body.av = 0;
          body.angle = 0;
        }
      },
      slam() {
        entrance = 0;
        entranceStart = performance.now();
      },
    };

    // ---- loop --------------------------------------------------------------
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(surface);

    const step = (dt: number, t: number) => {
      const home = getHome();
      body.size = lerp(body.size, home.height, 0.2);
      if (canvas.dataset.mode !== body.mode) canvas.dataset.mode = body.mode;

      if (body.mode === 'home') {
        body.x = home.x;
        body.y = home.y;
        body.angle = lerp(body.angle, 0, 0.1);
        body.yaw = Math.sin(t * 0.0009) * 0.42;
      } else if (body.mode === 'drag') {
        const nx = drag.tx - drag.ox;
        const ny = drag.ty - drag.oy;
        const vx = (nx - body.x) / Math.max(dt, 0.001);
        body.x = lerp(body.x, nx, 0.45);
        body.y = lerp(body.y, ny, 0.45);
        // Hanging from the grab point: it swings against the motion.
        const swing = clamp(-vx * 0.00018, -0.8, 0.8);
        body.angle = lerp(body.angle, swing, 0.12);
        body.yaw = lerp(body.yaw, clamp(vx * 0.0004, -0.7, 0.7), 0.1);
      } else if (body.mode === 'return') {
        const k = clamp((t - ret.start) / (ret.dur * 1000), 0, 1);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        const homeYaw = Math.sin(t * 0.0009) * 0.42;
        body.x = lerp(ret.fromX, home.x, e);
        body.y = lerp(ret.fromY, home.y, e) - Math.sin(Math.PI * k) * ret.arc;
        body.angle = lerp(ret.fromAngle, 0, e);
        body.yaw = lerp(ret.fromYaw, (ret.arc > 0 ? Math.PI * 2 : 0) + homeYaw, e);
        if (k >= 1) {
          body.mode = 'home';
          body.angle = 0;
          body.squash = -0.16;
        }
      } else {
        body.vy += GRAVITY * dt;
        body.vx *= 0.9985;
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        body.angle += body.av * dt;
        body.av *= 0.993;

        const { ex, ey } = half();
        if (body.x - ex < 0) {
          stamp(Math.abs(body.vx));
          body.x = ex;
          body.vx = Math.abs(body.vx) * WALL_BOUNCE;
          body.av += body.vy * 0.002;
        } else if (body.x + ex > width) {
          stamp(Math.abs(body.vx));
          body.x = width - ex;
          body.vx = -Math.abs(body.vx) * WALL_BOUNCE;
          body.av -= body.vy * 0.002;
        }
        if (body.y - ey < 0) {
          stamp(Math.abs(body.vy));
          body.y = ey;
          body.vy = Math.abs(body.vy) * WALL_BOUNCE;
        } else if (body.y + ey > height) {
          stamp(Math.abs(body.vy));
          body.y = height - ey;
          body.av += body.vx * 0.0016;
          body.vy = -Math.abs(body.vy) * FLOOR_BOUNCE;
          if (Math.abs(body.vy) < 120) body.vy = 0;
          body.vx *= 0.9;
          // A weeble: on the floor it rights itself.
          const upright = Math.round(body.angle / (Math.PI * 2)) * Math.PI * 2;
          body.av += (upright - body.angle) * 9 * dt;
          body.av *= 0.9;
        }
        // Standing still on the floor long enough: go home.
        const turn = Math.PI * 2;
        const tilt = Math.abs(body.angle - Math.round(body.angle / turn) * turn);
        const grounded = body.y + ey >= height - 1;
        const still = grounded && body.vy === 0 && Math.abs(body.vx) < 45 && Math.abs(body.av) < 0.4 && tilt < 0.1;
        body.restTime = still ? body.restTime + dt : 0;
        if (body.restTime >= REST_BEFORE_RETURN) startReturn(false);

        body.yawV *= 0.985;
        body.yaw += body.yawV * dt;
        body.yaw = lerp(body.yaw, Math.sin(t * 0.0011) * 0.3, 0.01);
      }

      // Squash spring.
      body.squashV += (-body.squash * 420 - body.squashV * 18) * dt;
      body.squash += body.squashV * dt;
    };

    const render = (t: number) => {
      // Entrance slam: drops from above, oversized, then lands with a thud.
      let ex = 0;
      let es = 1;
      if (entrance < 1) {
        entrance = clamp((t - entranceStart) / 620, 0, 1);
        const k = 1 - Math.pow(1 - entrance, 4);
        ex = (1 - k) * -height * 0.9;
        es = 1 + (1 - k) * 1.8;
        if (entrance >= 1) {
          body.squash = -0.24;
          stamp(STAMP_SPEED + 1);
        }
      }

      const p = pull < 1 ? 1 - Math.pow(1 - pull, 3) : 1;
      const x = lerp(body.x, width / 2, p);
      const y = lerp(body.y + ex, height / 2, p);
      const angle = lerp(body.angle, Math.round(body.angle / (Math.PI * 2)) * Math.PI * 2, p);
      const yaw = lerp(body.yaw, 0, p);
      const s = (body.size / LOGO_HEIGHT) * es;

      group.position.set(x, -y, 0);
      group.rotation.set(0, yaw, -angle);
      mesh.scale.set(s * (1 - body.squash * 0.6), -s * (1 + body.squash), s);
      renderer.render(scene, camera);
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      if (!visible || pull >= 1) return;
      step(dt, t);
      render(t);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      surface.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      surface.removeEventListener('touchstart', onTouchStart);
      surface.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', resize);
      document.documentElement.classList.remove('k-dragging');
      apiRef.current = null;
      geometry.dispose();
      material.dispose();
      material.matcap?.dispose();
      renderer.dispose();
    };
    // Mount once; callbacks are read through stable refs by the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
