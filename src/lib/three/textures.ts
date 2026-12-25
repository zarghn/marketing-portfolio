import * as THREE from "three";

export interface CanvasTextureBundle {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

export function createCanvasTexture(
  width: number,
  height: number,
  draw?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): CanvasTextureBundle {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  if (draw) draw(ctx, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, texture };
}

export function createFiberNoiseTexture(
  renderer: THREE.WebGLRenderer,
  size: number,
  base: string,
  palette: string[],
  strokes: number,
  length: number,
  repeat: number
): THREE.CanvasTexture {
  const { texture } = createCanvasTexture(size, size, (ctx) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    ctx.lineWidth = 1.25;
    for (let i = 0; i < strokes; i++) {
      ctx.strokeStyle = palette[i % palette.length];
      const x = Math.random() * size;
      const y = Math.random() * size;
      const angle = Math.random() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      ctx.stroke();
    }
  });

  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

export function createRadialGlowTexture(): THREE.CanvasTexture {
  return createCanvasTexture(128, 128, (ctx) => {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 63);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.45)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }).texture;
}

export function createScreenShineTexture(): THREE.CanvasTexture {
  return createCanvasTexture(128, 96, (ctx) => {
    const grad = ctx.createLinearGradient(0, 0, 128, 96);
    grad.addColorStop(0, "rgba(255,255,255,0.2)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.04)");
    grad.addColorStop(0.36, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 96);
  }).texture;
}

export function buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const envScene = new THREE.Scene();
  const hdr = (v: number) => new THREE.Color(v, v, v);

  envScene.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(24, 12, 24),
      new THREE.MeshBasicMaterial({ color: 0x26322c, side: THREE.BackSide })
    )
  );

  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 9),
    new THREE.MeshBasicMaterial({ color: hdr(1.3), side: THREE.DoubleSide })
  );
  overhead.rotation.x = Math.PI / 2;
  overhead.position.set(0, 5.5, 0);
  envScene.add(overhead);

  const panelGeo = new THREE.PlaneGeometry(1.8, 1.1);
  const panelMat = new THREE.MeshBasicMaterial({ color: hdr(2.6), side: THREE.DoubleSide });
  for (let ix = -1; ix <= 1; ix++) {
    for (let iz = -1; iz <= 1; iz++) {
      const panel = new THREE.Mesh(panelGeo, panelMat);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(ix * 3.4, 5.4, iz * 3);
      envScene.add(panel);
    }
  }

  const sideFill = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4),
    new THREE.MeshBasicMaterial({ color: hdr(0.6), side: THREE.DoubleSide })
  );
  sideFill.position.set(-9, 3, 4);
  sideFill.rotation.y = Math.PI / 2.4;
  envScene.add(sideFill);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const renderTarget = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();

  return renderTarget.texture;
}

export class CrtScreenRenderer {
  readonly cols = 18;
  readonly rows = 13;
  readonly texture: THREE.CanvasTexture;

  private ctx: CanvasRenderingContext2D;
  private overlay: HTMLCanvasElement;
  private grid: number[][];
  private highlight = { c: 6, r: 4, w: 5, h: 4 };

  constructor() {
    this.grid = Array.from({ length: this.rows }, () =>
      Array.from({ length: this.cols }, () => Math.floor(Math.random() * 10))
    );

    // Pre-render scanlines + CRT vignette once
    this.overlay = document.createElement("canvas");
    this.overlay.width = 256;
    this.overlay.height = 192;
    const og = this.overlay.getContext("2d")!;
    og.fillStyle = "rgba(0,0,0,0.18)";
    for (let y = 0; y < 192; y += 2) og.fillRect(0, y, 256, 0.7);
    const vig = og.createRadialGradient(128, 96, 40, 128, 96, 170);
    vig.addColorStop(0, "rgba(90,150,255,0.08)");
    vig.addColorStop(1, "rgba(0,0,0,0.55)");
    og.fillStyle = vig;
    og.fillRect(0, 0, 256, 192);

    const bundle = createCanvasTexture(512, 384);
    this.ctx = bundle.ctx;
    this.texture = bundle.texture;
    this.texture.anisotropy = 8;
    this.render();
  }

  jumpCluster() {
    this.highlight.c = Math.floor(Math.random() * (this.cols - this.highlight.w));
    this.highlight.r = Math.floor(Math.random() * (this.rows - this.highlight.h));
    this.render();
  }

  tick() {
    for (let k = 0; k < 5; k++) {
      const r = Math.floor(Math.random() * this.rows);
      const c = Math.floor(Math.random() * this.cols);
      this.grid[r][c] = Math.floor(Math.random() * 10);
    }
    if (Math.random() < 0.08) {
      this.highlight.c = Math.max(
        0,
        Math.min(this.cols - this.highlight.w, this.highlight.c + Math.round(Math.random() * 2 - 1))
      );
      this.highlight.r = Math.max(
        0,
        Math.min(this.rows - this.highlight.h, this.highlight.r + Math.round(Math.random() * 2 - 1))
      );
    }
    this.render();
  }

  render() {
    const g = this.ctx;
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = "#06173d";
    g.fillRect(0, 0, 256, 192);
    g.fillStyle = "#8fb4ff";
    g.fillRect(0, 0, 256, 9);
    g.fillStyle = "#06173d";
    g.fillRect(6, 2, 40, 5);
    g.fillRect(206, 2, 44, 5);

    g.font = 'bold 9px "IBM Plex Mono", monospace';
    g.textAlign = "center";
    g.textBaseline = "middle";

    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const inside =
          x >= this.highlight.c &&
          x < this.highlight.c + this.highlight.w &&
          y >= this.highlight.r &&
          y < this.highlight.r + this.highlight.h;
        g.fillStyle = inside ? "#ffffff" : "rgba(140,178,255,0.78)";
        g.fillText(String(this.grid[y][x]), 11 + x * 13.4, 24 + y * 10.7);
      }
    }

    g.strokeStyle = "#8fb4ff";
    g.lineWidth = 1;
    for (let k = 0; k < 5; k++) g.strokeRect(14.5 + k * 46, 176.5, 38, 9);
    g.fillStyle = "#8fb4ff";
    g.fillRect(16, 178, 24, 5);
    g.drawImage(this.overlay, 0, 0);
    this.texture.needsUpdate = true;
  }

  dispose() {
    this.texture.dispose();
  }
}
