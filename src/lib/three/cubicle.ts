import * as THREE from "three";
import {
  createFiberNoiseTexture,
  createRadialGlowTexture,
  createScreenShineTexture,
  type CrtScreenRenderer,
} from "./textures";

export interface OfficeBuildResult {
  screens: THREE.Mesh[];
  spotLight: THREE.SpotLight;
  lampLight: THREE.PointLight;
  syncClock: () => void;
}

const rnd = (min: number, max: number) => min + Math.random() * (max - min);

export function buildOfficeWorld(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  crt: CrtScreenRenderer
): OfficeBuildResult {
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const glowTex = createRadialGlowTexture();
  const shineTex = createScreenShineTexture();

  // Three.js r152+ auto-converts sRGB hex inputs under ColorManagement
  const phys = (color: number, roughness: number, clearcoat: number) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: Math.min(1, roughness + 0.15),
      clearcoat: clearcoat * 0.3,
      clearcoatRoughness: 0.5,
    });

  const std = (color: number, roughness = 0.9, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
    shadow = true
  ) => {
    const mesh = new THREE.Mesh(unitBox, mat);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    parent.add(mesh);
    return mesh;
  };

  const addRoundedBox = (
    w: number,
    h: number,
    d: number,
    radius: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene
  ) => {
    const r = radius < 0.2 ? Math.min(radius, 0.04) : radius;
    const b = Math.min(r * 0.3, 0.006, w * 0.2, h * 0.2, d * 0.2);
    const W2 = w - 2 * b;
    const H2 = h - 2 * b;
    const rr = Math.max(0.0005, Math.min(r - b, W2 / 2 - 0.0005, H2 / 2 - 0.0005));
    const hw = W2 / 2 - rr;
    const hh = H2 / 2 - rr;

    const shape = new THREE.Shape();
    shape.moveTo(-hw, -H2 / 2);
    shape.lineTo(hw, -H2 / 2);
    shape.quadraticCurveTo(W2 / 2, -H2 / 2, W2 / 2, -hh);
    shape.lineTo(W2 / 2, hh);
    shape.quadraticCurveTo(W2 / 2, H2 / 2, hw, H2 / 2);
    shape.lineTo(-hw, H2 / 2);
    shape.quadraticCurveTo(-W2 / 2, H2 / 2, -W2 / 2, hh);
    shape.lineTo(-W2 / 2, -hh);
    shape.quadraticCurveTo(-W2 / 2, -H2 / 2, -hw, -H2 / 2);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.001, d - 2 * b),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 4,
    });
    geo.translate(0, 0, -(d - 2 * b) / 2);

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addDecal = (
    w: number,
    d: number,
    color: number,
    opacity: number,
    x: number,
    y: number,
    z: number,
    additive = false,
    parent: THREE.Object3D = scene
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        toneMapped: false,
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.renderOrder = additive ? 2 : 1;
    parent.add(mesh);
    return mesh;
  };

  const addCushion = (
    w: number,
    h: number,
    d: number,
    r: number,
    bend: number,
    mat: THREE.Material,
    parent: THREE.Object3D
  ) => {
    const geo = new THREE.BoxGeometry(w, h, d, 14, 14, 4);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const v3 = new THREE.Vector3();
    const c3 = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      c3.set(
        Math.max(-w / 2 + r, Math.min(w / 2 - r, v3.x)),
        Math.max(-h / 2 + r, Math.min(h / 2 - r, v3.y)),
        Math.max(-d / 2 + r, Math.min(d / 2 - r, v3.z))
      );
      v3.sub(c3).normalize();
      norm.setXYZ(i, v3.x, v3.y, v3.z);
      v3.multiplyScalar(r).add(c3);
      pos.setXYZ(i, v3.x, v3.y, v3.z + bend * Math.pow(v3.x / (w / 2), 2));
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const addCyl = (
    r1: number,
    r2: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D,
    seg = 20,
    shadow = true
  ) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    parent.add(mesh);
    return mesh;
  };

  const addCable = (
    pts: [number, number, number][],
    radius: number,
    mat: THREE.Material,
    parent: THREE.Object3D
  ) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], q[2])));
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.max(20, pts.length * 4), radius, 6),
      mat
    );
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Floor & cutaway room walls
  const carpetMap = createFiberNoiseTexture(
    renderer,
    512,
    "#1f4531",
    ["rgba(100,150,115,.25)", "rgba(6,28,18,.38)", "rgba(60,105,78,.28)"],
    9000,
    3.6,
    11
  );
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: carpetMap,
      bumpMap: carpetMap,
      bumpScale: 0.012,
      roughness: 1,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const WC = 3.4;
  const wallBase = std(0x0b0f0c, 1);
  addBox(10.5, 3.2, 0.1, wallBase, 1.75, 1.6, -WC - 0.08);
  addBox(0.1, 3.2, 10.5, wallBase, -WC - 0.08, 1.6, 1.75);

  for (let i = 0; i < 6; i++) {
    const c1 = new THREE.Color(0xc3c7c2).offsetHSL(0, 0, Math.sin(i * 12.9) * 0.012);
    addBox(1.69, 3.0, 0.12, new THREE.MeshStandardMaterial({ color: c1, roughness: 0.95 }), -WC + 0.85 + i * 1.72, 1.5, -WC);
    const c2 = new THREE.Color(0xc3c7c2).offsetHSL(0, 0, Math.cos(i * 7.3) * 0.012);
    addBox(0.12, 3.0, 1.69, new THREE.MeshStandardMaterial({ color: c2, roughness: 0.95 }), -WC, 1.5, -WC + 0.85 + i * 1.72);
  }

  const baseboardMat = std(0x030503, 1);
  const soffitMat = std(0x2d312e, 0.8);
  addBox(10.5, 0.02, 0.5, baseboardMat, 1.75, 0.011, -WC + 0.25, scene, false);
  addBox(0.5, 0.02, 10.5, baseboardMat, -WC + 0.25, 0.011, 1.75, scene, false);
  addBox(10.5, 0.2, 0.4, soffitMat, 1.75, 3.05, -WC + 0.2);
  addBox(0.4, 0.2, 10.5, soffitMat, -WC + 0.2, 3.05, 1.75);

  // Lighting (scaled for Three.js r155+ physical light units)
  const PI = Math.PI;
  scene.add(new THREE.AmbientLight(0xffffff, 0.05 * PI));
  scene.add(new THREE.HemisphereLight(0xd4e6dc, 0x2f4a3a, 0.28 * PI));

  const spotLight = new THREE.SpotLight(0xf4f1ea, 0.14 * PI, 0, 1.15, 1, 1);
  spotLight.position.set(1.3, 4.0, 1.7);
  spotLight.target.position.set(1.2, 0.7, 0.6);
  scene.add(spotLight, spotLight.target);

  const keyLight = new THREE.DirectionalLight(0xeef7f4, 0.62 * PI);
  keyLight.position.set(0.6, 9, 0.8);
  keyLight.target.position.set(0.9, 0, 0.9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.radius = 4;
  Object.assign(keyLight.shadow.camera, {
    left: -6,
    right: 6,
    top: 6,
    bottom: -6,
    near: 2,
    far: 18,
  });
  keyLight.shadow.bias = -0.0003;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight, keyLight.target);

  const addRoomSpot = (pos: [number, number, number], target: [number, number, number], intensity: number, angle: number) => {
    const l = new THREE.SpotLight(0xf0f0ec, intensity * PI, 0, angle, 1, 1);
    l.position.set(...pos);
    l.target.position.set(...target);
    scene.add(l, l.target);
  };
  addRoomSpot([0, 4.2, 0], [0, 0, 0], 0.12, 1.0);
  addRoomSpot([1.5, 3.4, -1.6], [1.5, 1.4, -WC], 0.08, 0.95);
  addRoomSpot([-1.6, 3.4, 1.5], [-WC, 1.4, 1.5], 0.05, 0.95);

  const fillLight = new THREE.DirectionalLight(0xbfd8ff, 0.12 * PI);
  fillLight.position.set(6, 4, -2);
  scene.add(fillLight);

  const lampLight = new THREE.PointLight(0xffd29a, 1.1 * PI, 2.4, 1.6);
  lampLight.position.set(0.5, 1.1, 0.4);
  scene.add(lampLight);

  const screenLight = new THREE.PointLight(0x6d94ff, 0.8 * PI, 2.6, 1.6);
  screenLight.position.set(1.2, 1.0, 1.05);
  scene.add(screenLight);

  // Shared materials
  const weave = createFiberNoiseTexture(renderer, 256, "#8d8d8d", ["#c4c4c4", "#5a5a5a"], 3200, 4, 3);
  const fabricM = std(0x244a37, 1);
  fabricM.bumpMap = weave;
  fabricM.bumpScale = 0.006;

  const trimM = phys(0xd2d4d0, 0.45, 0.5);
  const deskTopM = phys(0xd0d3cf, 0.4, 0.7);
  const deskSideM = phys(0xc8cbc7, 0.5, 0.5);
  const drawM = phys(0xcdd0cc, 0.45, 0.5);
  const slotM = std(0x6f7471, 0.6);
  const darkM = std(0x111317, 0.4);
  const whiteM = phys(0xd2d4d0, 0.42, 0.7);
  const navyM = std(0x1d4d6b, 0.4);
  const blackM = std(0x0c0d10, 0.35);
  const keyM = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.4,
    emissive: 0x0a3040,
    emissiveIntensity: 0.25,
  });
  const kbPlateM = std(0x1d4d6b, 0.45);
  const trackballM = std(0x0e1014, 0.3, 0.2);
  const cableM = std(0x8a8d90, 0.6);
  const blueM = std(0x1b4766, 0.35);
  const darkBlueM = std(0x10162f, 0.5);
  const cyanM = std(0x86cde0, 0.45);
  const cerM = phys(0xf0efe9, 0.2, 1);
  const coffeeM = std(0x2a160b, 0.15);
  const telM = phys(0xc9c8bd, 0.45, 0.4);
  const paperM = std(0xf3f1e8, 0.85);
  const binM = new THREE.MeshStandardMaterial({
    color: 0x2b3230,
    roughness: 0.45,
    metalness: 0.5,
    side: THREE.DoubleSide,
  });
  const tisM = std(0xe8e8e4, 0.9);
  const mugCupM = std(0xb9bcbf, 0.5);
  const lampM = std(0xdcddd8, 0.4);
  const shadeM = new THREE.MeshStandardMaterial({
    color: 0xdcddd8,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffe6b4 });
  const ledM = new THREE.MeshBasicMaterial({ color: 0x7dffb0 });
  const glassM = new THREE.MeshStandardMaterial({
    color: 0x3a403d,
    roughness: 0.35,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
  });
  const chairFabM = std(0x4f5459, 1);
  const chairMetM = std(0x44596a, 0.4, 0.5);
  const chromeM = new THREE.MeshStandardMaterial({ color: 0xb9c2c6, roughness: 0.18, metalness: 1 });
  const wheelM = std(0x07080a, 0.35);
  const penMats = [std(0x2fb7d6, 0.5), darkBlueM, std(0xeeeeee, 0.5)];

  const screenMat = new THREE.MeshBasicMaterial({ map: crt.texture, toneMapped: false });
  const shineMat = new THREE.MeshBasicMaterial({
    map: shineTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const screens: THREE.Mesh[] = [];
  const screenPlaneGeo = new THREE.PlaneGeometry(0.42, 0.3);
  const ledGeo = new THREE.SphereGeometry(0.007, 8, 8);
  const pvGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.035, 14);
  const dotGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.006, 10);
  const neckGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.1, 18);

  const buildCrt = (parent: THREE.Object3D, x: number, y: number, z: number, ry: number) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    addRoundedBox(0.62, 0.46, 0.07, 0.09, whiteM, 0, 0, 0.1, body);
    addRoundedBox(0.54, 0.38, 0.025, 0.07, navyM, 0, 0, 0.14, body);
    addRoundedBox(0.58, 0.44, 0.2, 0.08, whiteM, 0, 0, -0.04, body);
    addRoundedBox(0.46, 0.34, 0.2, 0.07, whiteM, 0, 0, -0.22, body);

    const sc = new THREE.Mesh(screenPlaneGeo, screenMat);
    sc.position.set(0, 0, 0.156);
    body.add(sc);
    screens.push(sc);

    const shine = new THREE.Mesh(screenPlaneGeo, shineMat);
    shine.position.set(0, 0, 0.1575);
    body.add(shine);

    const led = new THREE.Mesh(ledGeo, ledM);
    led.position.set(0.18, -0.17, 0.156);
    body.add(led);

    for (let vn = 0; vn < 6; vn++) {
      addBox(0.3, 0.006, 0.012, blackM, 0, 0.171, -0.17 - vn * 0.025, body, false);
    }

    [-1, 1].forEach((sd) => {
      const pv = new THREE.Mesh(pvGeo, blackM);
      pv.rotation.z = Math.PI / 2;
      pv.position.set(sd * 0.31, 0.02, 0.02);
      body.add(pv);
    });

    const dot = new THREE.Mesh(dotGeo, blackM);
    dot.rotation.x = Math.PI / 2;
    dot.position.set(0.22, -0.14, 0.155);
    body.add(dot);
    const cam = dot.clone();
    cam.position.set(0, 0.165, 0.155);
    body.add(cam);

    body.position.set(0, 0.34, 0);
    body.rotation.x = -0.05;
    g.add(body);

    const neck = new THREE.Mesh(neckGeo, whiteM);
    neck.position.y = 0.075;
    neck.castShadow = true;
    g.add(neck);

    const plate = addRoundedBox(0.46, 0.3, 0.025, 0.05, whiteM, 0, 0.0125, 0, g);
    plate.rotation.x = -Math.PI / 2;

    g.position.set(x, y, z);
    g.rotation.y = ry;
    parent.add(g);
  };

  const buildPartition = (parent: THREE.Object3D, cx: number, cz: number, len: number, h: number) => {
    const y0 = 0.45;
    const hh = h - y0;
    const yc = (h + y0) / 2;
    addBox(len, hh, 0.045, fabricM, cx, yc, cz, parent);
    addRoundedBox(len + 0.02, 0.04, 0.07, 0.015, trimM, cx, h - 0.01, cz, parent);
    addRoundedBox(len + 0.02, 0.04, 0.07, 0.015, trimM, cx, y0 + 0.01, cz, parent);
    addRoundedBox(0.04, hh, 0.07, 0.015, trimM, cx - len / 2, yc, cz, parent);
    addRoundedBox(0.04, hh, 0.07, 0.015, trimM, cx + len / 2, yc, cz, parent);
  };

  // Precompute keycap grid & coiled phone cord once
  const keyPositions: Array<[number, number, number, number, THREE.Color]> = [];
  const keyLightCol = new THREE.Color(0x4cc3e6);
  const keyDarkCol = new THREE.Color(0x2a86ad);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 12; c++) {
      keyPositions.push([-0.26 + c * 0.026 + (r === 1 ? 0.006 : r === 2 ? 0.013 : 0), -0.06 + r * 0.03, 0.022, 0.024, keyLightCol]);
    }
  }
  keyPositions.push([-0.12, 0.035, 0.2, 0.024, keyDarkCol]);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      keyPositions.push([0.11 + c * 0.026, -0.06 + r * 0.03, 0.022, 0.024, c === 0 ? keyDarkCol : keyLightCol]);
    }
  }

  const coilPts: [number, number, number][] = [];
  for (let ci = 0; ci <= 64; ci++) {
    const ct = ci / 64;
    coilPts.push([
      -0.05 + Math.cos(ci * 1.45) * 0.012 - 0.07 * Math.sin(ct * Math.PI),
      0.03 + Math.sin(ci * 1.45) * 0.012,
      0.105 + Math.sin(ct * Math.PI) * 0.05 - ct * 0.02,
    ]);
  }

  const HUB = 0.15;
  const PL = 1.8;

  // Build four pinwheel workstations
  for (let k = 0; k < 4; k++) {
    const g = new THREE.Group();
    buildPartition(g, HUB + PL / 2, HUB, PL, 1.45);

    const top = addRoundedBox(1.6, 0.75, 0.07, 0.05, deskTopM, 1.15, 0.73, 0.565, g);
    top.rotation.x = -Math.PI / 2;
    addBox(0.5, 0.565, 0.62, deskSideM, 0.62, 0.4325, 0.5, g);
    addBox(0.012, 0.5, 0.01, slotM, 0.62, 0.43, 0.812, g, false);
    addBox(0.55, 0.565, 0.72, deskSideM, 1.65, 0.4325, 0.565, g);

    [
      [0.62, 0.17],
      [0.33, 0.35],
    ].forEach(([yPos, h]) => {
      addRoundedBox(0.5, h, 0.025, 0.03, drawM, 1.65, yPos, 0.93, g);
      addBox(0.3, 0.012, 0.012, slotM, 1.65, yPos + h / 2 - 0.035, 0.945, g, false);
    });

    buildCrt(g, 1.3, 0.765, 0.52, 0);

    const kbGroup = new THREE.Group();
    const kbBase = addRoundedBox(0.62, 0.24, 0.035, 0.03, whiteM, 0, 0.0175, 0, kbGroup);
    kbBase.rotation.x = -Math.PI / 2;
    const kbPl = addRoundedBox(0.56, 0.19, 0.01, 0.02, kbPlateM, 0, 0.04, 0, kbGroup);
    kbPl.rotation.x = -Math.PI / 2;

    const instancedKeys = new THREE.InstancedMesh(unitBox, keyM, keyPositions.length);
    const mat4 = new THREE.Matrix4();
    keyPositions.forEach((kp, idx) => {
      mat4.makeScale(kp[2], 0.011, kp[3]);
      mat4.setPosition(kp[0], 0.051, kp[1]);
      instancedKeys.setMatrixAt(idx, mat4);
      instancedKeys.setColorAt(idx, kp[4]);
    });
    if (instancedKeys.instanceColor) instancedKeys.instanceColor.needsUpdate = true;
    instancedKeys.castShadow = true;
    kbGroup.add(instancedKeys);

    const trackball = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 14), trackballM);
    trackball.position.set(0.245, 0.062, -0.02);
    trackball.castShadow = true;
    kbGroup.add(trackball);

    kbGroup.position.set(1.3, 0.773, 0.815);
    kbGroup.rotation.x = 0.07;
    g.add(kbGroup);

    addCable(
      [
        [1.2, 0.775, 0.73],
        [1.16, 0.77, 0.68],
        [1.22, 0.772, 0.6],
        [1.28, 0.79, 0.52],
      ],
      0.005,
      cableM,
      g
    );

    // Desk accessories
    const stapler = new THREE.Group();
    addBox(0.15, 0.018, 0.04, blueM, 0, 0.009, 0, stapler);
    const stTop = addBox(0.15, 0.025, 0.045, blueM, 0, 0.03, 0, stapler);
    stTop.rotation.z = 0.08;
    addBox(0.03, 0.02, 0.04, darkBlueM, -0.06, 0.022, 0, stapler, false);
    stapler.position.set(1.78, 0.765, 0.7);
    stapler.rotation.y = 0.3;
    g.add(stapler);
    addBox(0.05, 0.06, 0.09, blueM, 1.6, 0.795, 0.45, g);

    addCyl(0.045, 0.038, 0.1, cerM, 0.74, 0.815, 0.82, g);
    addCyl(0.037, 0.037, 0.004, coffeeM, 0.74, 0.866, 0.82, g, 16, false);
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 16, Math.PI * 1.4), cerM);
    mugHandle.position.set(0.695, 0.815, 0.82);
    mugHandle.rotation.z = Math.PI * 0.3;
    mugHandle.castShadow = true;
    g.add(mugHandle);

    const phone = new THREE.Group();
    const pBase = addCushion(0.17, 0.05, 0.2, 0.018, 0, telM, phone);
    pBase.position.y = 0.025;
    const handset = addCushion(0.05, 0.035, 0.21, 0.017, 0, telM, phone);
    handset.position.set(-0.05, 0.066, 0);
    for (let kr = 0; kr < 4; kr++) {
      for (let kc = 0; kc < 3; kc++) {
        addBox(0.02, 0.008, 0.02, slotM, 0.005 + kc * 0.027, 0.054, -0.035 + kr * 0.029, phone, false);
      }
    }
    addCable(coilPts, 0.0035, telM, phone);
    phone.position.set(1.74, 0.765, 0.26);
    phone.rotation.y = -0.35;
    g.add(phone);

    for (let pg = 0; pg < 4; pg++) {
      const sheet = addBox(0.17, 0.004, 0.22, paperM, 0.68, 0.768 + pg * 0.0045, 0.62, g, false);
      sheet.rotation.y = rnd(-0.18, 0.18);
    }
    for (let ln = 0; ln < 6; ln++) {
      addBox(0.11, 0.001, 0.006, slotM, 0.68, 0.7845, 0.55 + ln * 0.026, g, false);
    }

    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.095, 0.28, 22, 1, true), binM);
    bin.position.set(0.13, 0.14, 0.62);
    bin.castShadow = true;
    g.add(bin);
    const crumpled = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), paperM);
    crumpled.position.set(0.13, 0.06, 0.62);
    g.add(crumpled);

    addBox(0.16, 0.07, 0.1, cyanM, 1.8, 0.8, 0.52, g);
    const tissue = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 10), tisM);
    tissue.position.set(1.8, 0.875, 0.52);
    tissue.rotation.z = 0.15;
    tissue.castShadow = true;
    g.add(tissue);

    addBox(0.08, 0.1, 0.08, mugCupM, 0.88, 0.815, 0.76, g);
    [
      [-0.15, 0.1],
      [0.05, -0.2],
      [0.2, 0.08],
    ].forEach(([rx, rz], n) => {
      const pen = addCyl(0.004, 0.004, 0.16, penMats[n], 0.88 + rz * 0.1, 0.9, 0.76 + rx * 0.1, g, 6, false);
      pen.rotation.z = rz;
      pen.rotation.x = rx;
    });

    const lamp = new THREE.Group();
    addCyl(0.07, 0.08, 0.02, lampM, 0, 0.01, 0, lamp, 20, false);
    addCyl(0.008, 0.008, 0.28, lampM, 0, 0.16, 0, lamp, 8, false);
    const shadeGroup = new THREE.Group();
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), shadeM);
    shade.castShadow = true;
    shadeGroup.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), bulbM);
    bulb.position.y = 0.03;
    shadeGroup.add(bulb);
    shadeGroup.position.set(0, 0.3, 0);
    shadeGroup.rotation.z = 0.35;
    lamp.add(shadeGroup);
    lamp.position.set(0.5, 0.765, 0.4);
    g.add(lamp);

    addDecal(0.62, 0.62, 0xffc27a, 0.34, 0.52, 0.772, 0.45, true, g);
    addDecal(0.7, 0.5, 0x5c8dff, 0.22, 1.3, 0.771, 0.84, true, g);
    addDecal(2.1, 1.25, 0x000000, 0.55, 1.15, 0.004, 0.56, false, g);

    const floorMat = addRoundedBox(1.3, 1.05, 0.012, 0.28, glassM, 0.9, 0.008, 1.55, g);
    floorMat.rotation.x = -Math.PI / 2;
    floorMat.castShadow = false;

    const chair = new THREE.Group();
    const addTube = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) => {
      const a = new THREE.Vector3(ax, ay, az);
      const b = new THREE.Vector3(bx, by, bz);
      const dir = b.clone().sub(a);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 8), chairMetM);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      m.castShadow = true;
      chair.add(m);
    };

    const seat = addCushion(0.5, 0.48, 0.1, 0.045, 0, chairFabM, chair);
    seat.rotation.x = -Math.PI / 2;
    seat.position.y = 0.47;
    addBox(0.44, 0.02, 0.42, chairMetM, 0, 0.415, 0, chair);

    const back = addCushion(0.47, 0.52, 0.085, 0.04, -0.06, chairFabM, chair);
    back.position.set(0, 0.84, 0.29);
    back.rotation.x = 0.1;

    addTube(-0.22, 0.5, 0.25, -0.22, 1.0, 0.32, 0.012);
    addTube(0.22, 0.5, 0.25, 0.22, 1.0, 0.32, 0.012);
    [-1, 1].forEach((sd) => {
      const ax = sd * 0.29;
      addTube(ax, 0.44, -0.2, ax, 0.68, -0.2, 0.012);
      addTube(ax, 0.44, 0.24, ax, 0.68, 0.24, 0.012);
      addTube(ax, 0.68, -0.2, ax, 0.68, 0.24, 0.014);
      const pad = addCushion(0.07, 0.04, 0.28, 0.018, 0, chairFabM, chair);
      pad.position.set(ax, 0.705, 0.02);
    });

    addCyl(0.022, 0.022, 0.2, chromeM, 0, 0.32, 0, chair, 14);
    addCyl(0.04, 0.045, 0.16, chairMetM, 0, 0.18, 0, chair, 14);

    for (let n = 0; n < 5; n++) {
      const a = (n * Math.PI * 2) / 5;
      const arm = addBox(0.36, 0.03, 0.05, chairMetM, Math.cos(a) * 0.18, 0.1, Math.sin(a) * 0.18, chair);
      arm.rotation.y = -a;
      [-1, 1].forEach((o) => {
        const wh = addCyl(
          0.032,
          0.032,
          0.018,
          wheelM,
          Math.cos(a) * 0.35 - Math.sin(a) * o * 0.014,
          0.034,
          Math.sin(a) * 0.35 + Math.cos(a) * o * 0.014,
          chair,
          12,
          false
        );
        wh.rotation.set(Math.PI / 2, 0, -a);
      });
    }

    addDecal(0.95, 0.95, 0x000000, 0.6, 0.9, 0.017, 1.5, false, g);
    chair.position.set(0.9, 0, 1.5);
    chair.rotation.y = -0.3 + k * 0.25;
    g.add(chair);

    g.rotation.y = (-k * Math.PI) / 2;
    scene.add(g);
  }

  // Side credenza & potted plant
  const cabinet = new THREE.Group();
  const cabM = std(0xcdd0cc, 0.45);
  const cabDoorM = std(0xbfc3bf, 0.5);
  const grayM = std(0xb8bcc0, 0.5);
  const navyBM = std(0x263d8f, 0.5);
  const leafA = std(0x4f9160, 0.6);
  const leafB = std(0x2f6b3e, 0.6);
  const leafGeo = new THREE.SphereGeometry(1, 10, 8);

  addBox(0.5, 0.78, 1.9, cabM, 0, 0.39, 0, cabinet);
  [-0.46, 0.46].forEach((cz) => {
    addBox(0.02, 0.7, 0.9, cabDoorM, 0.255, 0.4, cz, cabinet);
    addBox(0.02, 0.14, 0.015, slotM, 0.27, 0.4, cz > 0 ? cz - 0.4 : cz + 0.4, cabinet, false);
  });
  addBox(0.26, 0.22, 0.22, grayM, 0, 0.89, -0.62, cabinet);
  [-0.07, 0, 0.07].forEach((dz) => addBox(0.2, 0.34, 0.055, navyBM, 0, 0.95, -0.62 + dz, cabinet));
  addBox(0.19, 0.1, 0.12, std(0xf4f4f1, 0.4), 0, 0.83, 0.3, cabinet);

  addCyl(0.11, 0.085, 0.17, phys(0xe9e7de, 0.35, 0.6), 0, 0.865, 0.3, cabinet);
  addCyl(0.095, 0.095, 0.01, std(0x2b1c10, 1), 0, 0.952, 0.3, cabinet, 16, false);

  for (let i = 0; i < 14; i++) {
    const lf = new THREE.Mesh(leafGeo, i % 2 ? leafA : leafB);
    lf.scale.set(0.045, 0.13 + rnd(0, 0.07), 0.012);
    lf.position.y = lf.scale.y;
    lf.castShadow = true;
    const pivot = new THREE.Group();
    pivot.add(lf);
    pivot.rotation.set(0, i * 2.4, 0.18 + rnd(0, 0.75));
    pivot.position.set(0, 0.945, 0.3);
    cabinet.add(pivot);
  }
  cabinet.position.set(-3.1, 0, 0.8);
  scene.add(cabinet);
  addDecal(1, 2.4, 0x000000, 0.55, -3.05, 0.012, 0.8);

  // Live wall clock
  const clock = new THREE.Group();
  clock.add(new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), std(0xf2f1ea, 0.6)));
  clock.add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 10, 40), std(0x1d2220, 0.35, 0.4)));
  for (let i = 0; i < 12; i++) {
    const tick = addBox(
      0.012,
      i % 3 ? 0.03 : 0.055,
      0.006,
      darkM,
      Math.sin((i * Math.PI) / 6) * 0.245,
      Math.cos((i * Math.PI) / 6) * 0.245,
      0.008,
      clock,
      false
    );
    tick.rotation.z = (-i * Math.PI) / 6;
  }

  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.015;
  addBox(0.018, 0.15, 0.008, darkM, 0, 0.075, 0, hourPivot, false);
  clock.add(hourPivot);

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.018;
  addBox(0.012, 0.22, 0.008, darkM, 0, 0.11, 0, minPivot, false);
  clock.add(minPivot);

  const syncClock = () => {
    const now = new Date();
    const hFrac = ((now.getHours() % 12) + now.getMinutes() / 60) / 12;
    const mFrac = (now.getMinutes() + now.getSeconds() / 60) / 60;
    hourPivot.rotation.z = -hFrac * Math.PI * 2;
    minPivot.rotation.z = -mFrac * Math.PI * 2;
  };
  syncClock();

  clock.position.set(-WC + 0.09, 1.65, -1.35);
  clock.rotation.y = Math.PI / 2;
  scene.add(clock);

  // Soft overhead light pools & whiteboard
  [
    [-1.7, -1.7],
    [1.9, -1.7],
    [-1.7, 1.9],
    [2.4, 2.4],
    [4.8, 0.2],
    [0.2, 4.8],
  ].forEach(([x, z]) => addDecal(2.8, 2.8, 0xd6f5e6, 0.11, x, 0.02, z, true));

  addBox(1.56, 0.96, 0.025, std(0x9aa0a0, 0.5), 1.6, 1.7, -WC + 0.045, scene, false);
  addBox(1.5, 0.9, 0.03, std(0xe2e4e0, 0.35), 1.6, 1.7, -WC + 0.06, scene, false);

  return { screens, spotLight, lampLight, syncClock };
}
