import * as THREE from "three";
import { buildStudioEnvironment, CrtScreenRenderer } from "./textures";
import { buildOfficeWorld } from "./cubicle";

export interface DigitAnchor {
  id: number;
  pos: THREE.Vector3;
  phase: number;
  speed: number;
}

export interface StageFrameState {
  portfolioAlpha: number;
  scrollProgress: number;
  isGliding: boolean;
  showEnterButton: boolean;
  showScrollCue: boolean;
  hideBottomHud: boolean;
  digitFade: number;
}

export interface OfficeSceneCallbacks {
  onOpenPortfolio: () => void;
  onFrameState: (state: StageFrameState) => void;
  onProjectDigits: (
    camera: THREE.PerspectiveCamera,
    width: number,
    height: number,
    timeSec: number,
    fade: number,
    scaleFactor: number
  ) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export class OfficeSceneController {
  readonly scaleFactor: number;

  private container: HTMLElement;
  private callbacks: OfficeSceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private crt: CrtScreenRenderer;
  private envTexture: THREE.Texture;
  private screens: THREE.Mesh[];
  private spotLight: THREE.SpotLight;
  private clockTimer: number;

  private width: number;
  private height: number;
  private reducedMotion = false;

  // Camera rig
  private readonly dist = 24;
  private readonly introDuration = 3.2;
  private readonly glideDuration = 3400;
  private baseFov = 40;
  private lookTarget = new THREE.Vector3(0.95, 1.35, 0.85);
  private basePos: THREE.Vector3;
  private rightVec: THREE.Vector3;
  private startPos: THREE.Vector3;
  private startLook: THREE.Vector3;
  private monitorPos: THREE.Vector3;
  private az0 = Math.PI / 4;
  private el0 = Math.asin(1 / Math.sqrt(3));
  private dAz = 0;
  private el1 = 0.1;

  private jp = new THREE.Vector3();
  private jl = new THREE.Vector3();
  private jFov = 40;
  private tmpVec = new THREE.Vector3();

  // Interactive states
  private tx = 0;
  private ty = 0;
  private mx = 0;
  private my = 0;
  private sTarget = 0;
  private sSmooth = 0;
  private pfTarget = 0;
  private pfSmooth = 0;
  private glide: { t0: number; from: number } | null = null;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private lastHoverCheck = 0;

  private startTime = performance.now();
  private lastFrameTime = performance.now();
  private lastScreenTick = 0;
  private rafId = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: OfficeSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.scaleFactor = this.dist / 8.5;
    this.width = container.clientWidth || window.innerWidth || 360;
    this.height = container.clientHeight || window.innerHeight || 640;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.width, this.height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.domElement.className = "stage-canvas absolute inset-0 block h-full w-full";
    container.prepend(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x040705);
    this.scene.fog = new THREE.Fog(0x040705, 10 * this.scaleFactor, 26 * this.scaleFactor);

    this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 0.1, 150);

    this.envTexture = buildStudioEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    this.crt = new CrtScreenRenderer();
    const built = buildOfficeWorld(this.scene, this.renderer, this.crt);
    this.screens = built.screens;
    this.spotLight = built.spotLight;
    this.clockTimer = window.setInterval(built.syncClock, 15000);

    // Static shadow map bake — furniture never moves
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    // Camera overview & intro framing
    this.basePos = this.lookTarget
      .clone()
      .add(new THREE.Vector3(1, 1, 1).normalize().multiplyScalar(this.dist));
    const bx = this.basePos.x - this.lookTarget.x;
    const bz = this.basePos.z - this.lookTarget.z;
    const bl = Math.hypot(bx, bz);
    this.rightVec = new THREE.Vector3(bz / bl, 0, -bx / bl);

    this.startPos = this.basePos
      .clone()
      .add(
        new THREE.Vector3(
          ((bx / bl) * 3.4 - 1.6) * this.scaleFactor,
          1.3 * this.scaleFactor,
          (bz / bl) * 3.4 * this.scaleFactor
        )
      )
      .add(this.rightVec.clone().multiplyScalar(-1.2 * this.scaleFactor));
    this.startLook = this.lookTarget.clone().add(new THREE.Vector3(-0.7, 0.35, -0.4));

    // Pick the right-hand CRT monitor for the close-up scroll destination
    let bestScore = -Infinity;
    let bestMonitor = {
      pos: new THREE.Vector3(1.3, 1.105, 0.678),
      fx: 0,
      fz: 1,
    };
    for (let k = 0; k < 4; k++) {
      const th = (-k * Math.PI) / 2;
      const lx = 1.3;
      const lz = 0.52 + 0.158;
      const wx = lx * Math.cos(th) + lz * Math.sin(th);
      const wz = -lx * Math.sin(th) + lz * Math.cos(th);
      const score = wx - wz;
      if (score > bestScore) {
        bestScore = score;
        bestMonitor = {
          pos: new THREE.Vector3(wx, 0.765 + 0.34, wz),
          fx: Math.sin(th),
          fz: Math.cos(th),
        };
      }
    }
    this.monitorPos = bestMonitor.pos;
    const az1 = Math.atan2(bestMonitor.fz, bestMonitor.fx);
    let dAz = az1 - this.az0;
    while (dAz > Math.PI) dAz -= Math.PI * 2;
    while (dAz < -Math.PI) dAz += Math.PI * 2;
    this.dAz = dAz;

    this.applyAspect();
    this.bindEvents();
    this.start();
  }

  setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
  }

  setPortfolioOpen(open: boolean) {
    this.pfTarget = open ? 1 : 0;
    if (!open) {
      this.sTarget = 0;
      this.glide = null;
    }
  }

  walkIntoMonitor() {
    if (this.reducedMotion) {
      this.sTarget = 1;
      this.callbacks.onOpenPortfolio();
      return;
    }
    if (!this.glide && this.pfTarget === 0) {
      this.glide = { t0: performance.now(), from: this.sSmooth };
    }
  }

  nudgeScroll(delta: number) {
    this.glide = null;
    this.sTarget = clamp01(this.sTarget + delta);
  }

  isReadyToEnter(): boolean {
    return this.sTarget >= 0.999 && this.sSmooth > 0.96;
  }

  jumpMonitorCluster() {
    this.crt.jumpCluster();
  }

  placeRandomDigit(anchor: DigitAnchor) {
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.basePos);
    this.camera.lookAt(this.lookTarget);
    this.camera.updateMatrixWorld();

    const isPortrait = this.width / this.height < 0.85;
    const xSpread = isPortrait ? 0.66 : 0.76;
    const ySpread = isPortrait ? 0.44 : 0.54;
    const nx = (Math.random() * 2 - 1) * xSpread;
    const ny = (Math.random() * 2 - 1) * ySpread;
    const d = (4.6 + Math.random() * 3.8) * this.scaleFactor;

    this.tmpVec.set(nx, ny, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
    anchor.pos.copy(this.camera.position).addScaledVector(this.tmpVec, d);
  }

  resize() {
    if (this.disposed) return;
    this.width = this.container.clientWidth || window.innerWidth || this.width;
    this.height = this.container.clientHeight || window.innerHeight || this.height;
    this.renderer.setSize(this.width, this.height);
    this.applyAspect();
  }

  private applyAspect() {
    const aspect = this.width / this.height;
    this.camera.aspect = aspect;
    // Narrow telephoto FOV keeps the office reading almost isometric
    const rawFov = 26 + clamp01((1 - aspect) / 0.52) * 23;
    this.baseFov =
      (2 * Math.atan(Math.tan((rawFov * Math.PI) / 360) / this.scaleFactor) * 180) / Math.PI;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
  }

  private smooth(current: number, target: number, speed: number, dt: number): number {
    if (this.reducedMotion) return target;
    return current + (target - current) * (1 - Math.exp(-speed * dt));
  }

  private computeJourney(u: number): number {
    const e = u * u * (3 - 2 * u);
    const h0 = 2 * this.dist * Math.tan((this.baseFov * Math.PI) / 360);
    this.jl.lerpVectors(this.lookTarget, this.monitorPos, e);
    const az = this.az0 + this.dAz * e;
    const el = this.el0 + (this.el1 - this.el0) * e;
    const d =
      this.dist * Math.pow(1.25 / this.dist, e) * Math.pow(0.75 / 1.25, this.pfSmooth);
    const h = h0 * Math.pow(0.62 / h0, e) * Math.pow(0.34 / 0.62, this.pfSmooth);

    this.jp
      .set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el))
      .multiplyScalar(d)
      .add(this.jl);
    this.jFov = (2 * Math.atan(h / (2 * d)) * 180) / Math.PI;
    return e;
  }

  private isOverMonitor = (e: PointerEvent | MouseEvent): boolean => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    return this.raycaster.intersectObjects(this.screens, false).length > 0;
  };

  private handleWindowPointerMove = (e: PointerEvent) => {
    if (this.pfTarget === 1 || e.pointerType !== "mouse") return;
    const rc = this.container.getBoundingClientRect();
    this.tx = ((e.clientX - rc.left) / rc.width - 0.5) * 2;
    this.ty = ((e.clientY - rc.top) / rc.height - 0.5) * 2;
  };

  private handleCanvasPointerMove = (e: PointerEvent) => {
    if (this.pfTarget !== 0 || e.timeStamp - this.lastHoverCheck < 75) return;
    this.lastHoverCheck = e.timeStamp;
    this.renderer.domElement.style.cursor = this.isOverMonitor(e) ? "pointer" : "";
  };

  private handleCanvasClick = (e: MouseEvent) => {
    if (this.pfTarget === 0 && this.isOverMonitor(e)) {
      this.walkIntoMonitor();
    }
  };

  private handleVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.rafId);
    } else if (!this.disposed) {
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  private bindEvents() {
    window.addEventListener("pointermove", this.handleWindowPointerMove, { passive: true });
    this.renderer.domElement.addEventListener("pointermove", this.handleCanvasPointerMove, {
      passive: true,
    });
    this.renderer.domElement.addEventListener("click", this.handleCanvasClick);
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
  }

  private start() {
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.tick);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;
    const t = (now - this.startTime) / 1000;

    this.pfSmooth = this.smooth(this.pfSmooth, this.pfTarget, 2.8, dt);
    const portfolioAlpha = clamp01((this.pfSmooth - 0.55) / 0.4);

    if (this.glide) {
      const gk = (now - this.glide.t0) / this.glideDuration;
      const eased = gk >= 1 ? 1 : 1 - Math.pow(1 - gk, 2.4);
      this.sSmooth = this.sTarget = this.glide.from + (1 - this.glide.from) * eased;
      if (gk >= 1.04) {
        this.glide = null;
        this.callbacks.onOpenPortfolio();
      }
    } else {
      this.sSmooth = this.smooth(this.sSmooth, this.sTarget, 3.2, dt);
    }

    const introP = this.reducedMotion ? 1 : clamp01(t / this.introDuration);
    const digitFade = Math.max(0, 1 - this.sSmooth * 3.5);

    this.callbacks.onFrameState({
      portfolioAlpha,
      scrollProgress: this.sSmooth,
      isGliding: !!this.glide,
      showEnterButton: this.sSmooth > 0.96 && this.pfTarget === 0 && !this.glide,
      showScrollCue: introP >= 1 && this.sSmooth < 0.02 && !this.glide,
      hideBottomHud: this.sSmooth > 0.25 || !!this.glide,
      digitFade,
    });

    // Skip WebGL rendering while the portfolio fully covers the viewport
    if (portfolioAlpha >= 0.999) return;

    this.mx = this.smooth(this.mx, this.tx, 2.5, dt);
    this.my = this.smooth(this.my, this.ty, 2.5, dt);

    const introE = 1 - Math.pow(1 - introP, 3);
    const sway = this.reducedMotion ? 0 : Math.sin(t * 0.15) * 0.38;
    const shake = this.reducedMotion
      ? 0
      : (Math.sin(t * 1.3) + Math.sin(t * 2.7 + 1)) * 0.004;
    const lateral = (this.mx * 0.7 + sway + shake) * this.scaleFactor;

    const je = this.computeJourney(this.sSmooth);
    const calm = 1 - je;

    this.camera.position.lerpVectors(this.startPos, this.jp, introE);
    this.camera.position.x += this.rightVec.x * lateral * calm;
    this.camera.position.z += this.rightVec.z * lateral * calm;
    this.camera.position.y +=
      (-this.my * 0.3 + (this.reducedMotion ? 0 : Math.sin(t * 0.23) * 0.05 + shake)) *
      this.scaleFactor *
      calm;

    this.tmpVec.lerpVectors(this.startLook, this.jl, introE);
    this.camera.lookAt(this.tmpVec);
    this.camera.rotateZ(
      (0.02 + (this.reducedMotion ? 0 : Math.sin(t * 0.2) * 0.006)) * calm
    );

    const fov = this.jFov + ((1 - introE) * 7) / this.scaleFactor;
    if (Math.abs(this.camera.fov - fov) > 0.001) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.updateMatrixWorld();

    if (!this.reducedMotion) {
      this.spotLight.intensity = (0.06 + Math.sin(t * 23) * 0.002) * Math.PI;
    }

    if (now - this.lastScreenTick > 140) {
      this.lastScreenTick = now;
      this.crt.tick();
    }

    this.callbacks.onProjectDigits(
      this.camera,
      this.width,
      this.height,
      t,
      digitFade,
      this.scaleFactor
    );

    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.clearInterval(this.clockTimer);

    window.removeEventListener("pointermove", this.handleWindowPointerMove);
    this.renderer.domElement.removeEventListener("pointermove", this.handleCanvasPointerMove);
    this.renderer.domElement.removeEventListener("click", this.handleCanvasClick);
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);

    this.crt.dispose();
    this.envTexture.dispose();

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && !disposedMats.has(m)) {
            disposedMats.add(m);
            m.dispose();
          }
        });
      }
    });

    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
