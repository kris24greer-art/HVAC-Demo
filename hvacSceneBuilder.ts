import * as THREE from 'three';
import { HVAC_TEARDOWN_PARTS, type HvacPartId } from './hvacTeardownData';

export interface BuiltHvacRig {
  root: THREE.Group;
  partGroups: Record<HvacPartId, THREE.Group>;
  partMaterials: Record<HvacPartId, THREE.MeshStandardMaterial[]>;
  clickableMeshes: THREE.Object3D[];
  blowerWheel: THREE.Group;
  igniterGlowMat: THREE.MeshStandardMaterial;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createBrushedMetalTexture(
  baseHex: string,
  streakAlpha: number,
  maxAniso: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = (y * 37) % 255;
      ctx.fillStyle =
        shade > 128
          ? `rgba(255,255,255,${streakAlpha})`
          : `rgba(0,0,0,${streakAlpha * 0.9})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createPleatedFilterTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EAE6DF';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 12) {
      const grad = ctx.createLinearGradient(x, 0, x + 12, 0);
      grad.addColorStop(0, '#F5F3EE');
      grad.addColorStop(0.5, '#C8C2B8');
      grad.addColorStop(1, '#F5F3EE');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 12, 256);
    }
    // Subtle wire support diamond lines
    ctx.strokeStyle = 'rgba(70,76,84,0.22)';
    ctx.lineWidth = 1.5;
    for (let i = -256; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCoilFinTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#B8C2CC';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? '#9AA6B2' : '#D5DDE6';
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
    grad.addColorStop(0, 'rgba(8, 10, 14, 0.72)');
    grad.addColorStop(0.55, 'rgba(8, 10, 14, 0.28)');
    grad.addColorStop(1, 'rgba(8, 10, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildHvacAssembly(
  maxAnisotropy: number,
  enableShadows: boolean
): BuiltHvacRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const brushedSteelTex = createBrushedMetalTexture('#C8CFD6', 0.08, maxAnisotropy);
  const darkCabinetTex = createBrushedMetalTexture('#343A42', 0.05, maxAnisotropy);
  const filterTex = createPleatedFilterTexture(maxAnisotropy);
  const coilFinTex = createCoilFinTexture(maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  textures.push(brushedSteelTex, darkCabinetTex, filterTex, coilFinTex, shadowTex);

  // Shared Architectural Chassis Materials
  const chassisDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262b31,
      roughness: 0.62,
      metalness: 0.35,
    })
  );
  const concretePadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b4046,
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  const plenumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: brushedSteelTex,
      roughness: 0.34,
      metalness: 0.82,
    })
  );

  // Per-part highlightable material arrays
  const partMaterials: Record<HvacPartId, THREE.MeshStandardMaterial[]> = {
    cabinet: [],
    filter: [],
    blower: [],
    burner: [],
    exchanger: [],
    coil: [],
    drain: [],
  };

  const makePartMat = (
    partId: HvacPartId,
    params: THREE.MeshStandardMaterialParameters
  ) => {
    const mat = trackMat(new THREE.MeshStandardMaterial(params));
    partMaterials[partId].push(mat);
    return mat;
  };

  const clickableMeshes: THREE.Object3D[] = [];
  const tagClickable = (mesh: THREE.Mesh, partId: HvacPartId) => {
    mesh.userData.partId = partId;
    mesh.castShadow = enableShadows;
    mesh.receiveShadow = enableShadows;
    clickableMeshes.push(mesh);
    return mesh;
  };

  const root = new THREE.Group();

  // Grounding Concrete Pad & Soft Radial Contact Shadow (Y = 0 floor)
  const padGeo = trackGeo(new THREE.BoxGeometry(2.35, 0.14, 1.95));
  const padMesh = new THREE.Mesh(padGeo, concretePadMat);
  padMesh.position.set(0, 0.07, 0);
  padMesh.receiveShadow = enableShadows;
  root.add(padMesh);

  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.4, 4.4)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.015;
  root.add(shadowPlane);

  // Fixed Rear & Side Structural Cabinet Shell (Stays grounded on concrete pad)
  const frameGroup = new THREE.Group();
  const backWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.52, 2.75, 0.07)),
    chassisDarkMat
  );
  backWall.position.set(0, 1.515, -0.68);
  backWall.receiveShadow = enableShadows;
  frameGroup.add(backWall);

  const rightWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.07, 2.75, 1.38)),
    chassisDarkMat
  );
  rightWall.position.set(0.74, 1.515, 0);
  rightWall.castShadow = enableShadows;
  frameGroup.add(rightWall);

  // Left wall has a recessed return air opening at the bottom for the filter rack
  const leftUpperWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.07, 1.78, 1.38)),
    chassisDarkMat
  );
  leftUpperWall.position.set(-0.74, 2.0, 0);
  leftUpperWall.castShadow = enableShadows;
  frameGroup.add(leftUpperWall);

  // Internal deck divider separating blower compartment from burner/exchanger compartment
  const midShelf = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.44, 0.05, 1.32)),
    plenumMat
  );
  midShelf.position.set(0, 1.0, 0);
  frameGroup.add(midShelf);

  // Top Galvanized Supply Plenum Cap
  const supplyPlenum = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.48, 0.44, 1.36)),
    plenumMat
  );
  supplyPlenum.position.set(0, 3.1, 0);
  supplyPlenum.castShadow = enableShadows;
  frameGroup.add(supplyPlenum);

  // Exhaust Flue PVC Vent Pipe exiting top right
  const fluePipe = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.9, 16)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9dee3,
        roughness: 0.45,
        metalness: 0.05,
      })
    )
  );
  fluePipe.position.set(0.45, 3.25, -0.35);
  frameGroup.add(fluePipe);

  root.add(frameGroup);

  // Helper to register each of the 7 interactive sub-assemblies
  const partGroups = {} as Record<HvacPartId, THREE.Group>;
  for (const spec of HVAC_TEARDOWN_PARTS) {
    const group = new THREE.Group();
    group.position.set(...spec.assembledPos);
    group.userData.partId = spec.id;
    partGroups[spec.id] = group;
    root.add(group);
  }

  // ---------------------------------------------------------------------------
  // PART 1: INSULATED SERVICE CABINET & ACCESS DOORS (Multi-part composite)
  // ---------------------------------------------------------------------------
  const doorMat = makePartMat('cabinet', {
    color: 0xffffff,
    map: darkCabinetTex,
    roughness: 0.48,
    metalness: 0.52,
  });
  const handleMat = makePartMat('cabinet', {
    color: 0xd6dce2,
    roughness: 0.24,
    metalness: 0.88,
  });
  const badgeMat = makePartMat('cabinet', {
    color: 0xc44b27,
    roughness: 0.35,
    metalness: 0.25,
  });

  const upperDoor = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.48, 1.38, 0.06)), doorMat),
    'cabinet'
  );
  upperDoor.position.set(0, 0.62, 0);
  partGroups.cabinet.add(upperDoor);

  const lowerDoor = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.48, 1.06, 0.06)), doorMat),
    'cabinet'
  );
  lowerDoor.position.set(0, -0.66, 0);
  partGroups.cabinet.add(lowerDoor);

  // Louvered intake ribs on upper service door
  for (let i = 0; i < 5; i++) {
    const louver = tagClickable(
      new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.035, 0.03)), handleMat),
      'cabinet'
    );
    louver.position.set(0, 0.92 - i * 0.09, 0.035);
    partGroups.cabinet.add(louver);
  }

  // Brushed steel recessed latch handles + Ember terracotta studio stripe
  const upperHandle = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.05, 0.05)), handleMat),
    'cabinet'
  );
  upperHandle.position.set(0, 0.14, 0.045);
  partGroups.cabinet.add(upperHandle);

  const lowerHandle = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.05, 0.05)), handleMat),
    'cabinet'
  );
  lowerHandle.position.set(0, -0.26, 0.045);
  partGroups.cabinet.add(lowerHandle);

  const accentBar = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.48, 0.045, 0.07)), badgeMat),
    'cabinet'
  );
  accentBar.position.set(0, -0.09, 0.005);
  partGroups.cabinet.add(accentBar);

  // ---------------------------------------------------------------------------
  // PART 2: RETURN AIR FILTER RACK (MERV-13 Wildfire Smoke Filter)
  // ---------------------------------------------------------------------------
  const filterFrameMat = makePartMat('filter', {
    color: 0xd5ccc0,
    roughness: 0.78,
    metalness: 0.05,
  });
  const filterMediaMat = makePartMat('filter', {
    color: 0xffffff,
    map: filterTex,
    roughness: 0.88,
    metalness: 0.0,
  });
  const filterRackSteelMat = makePartMat('filter', {
    color: 0x9aa4ae,
    roughness: 0.35,
    metalness: 0.8,
  });

  const filterMedia = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.78, 1.12)), filterMediaMat),
    'filter'
  );
  partGroups.filter.add(filterMedia);

  const filterOuterTop = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.05, 1.18)), filterFrameMat),
    'filter'
  );
  filterOuterTop.position.set(0, 0.4, 0);
  partGroups.filter.add(filterOuterTop);

  const filterOuterBottom = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.05, 1.18)), filterFrameMat),
    'filter'
  );
  filterOuterBottom.position.set(0, -0.4, 0);
  partGroups.filter.add(filterOuterBottom);

  const filterHandle = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.24, 0.05)), filterRackSteelMat),
    'filter'
  );
  filterHandle.position.set(0, 0, 0.6);
  partGroups.filter.add(filterHandle);

  // ---------------------------------------------------------------------------
  // PART 3: VARIABLE-SPEED BLOWER WHEEL & ECM MOTOR
  // ---------------------------------------------------------------------------
  const housingMat = makePartMat('blower', {
    color: 0xffffff,
    map: brushedSteelTex,
    roughness: 0.32,
    metalness: 0.84,
  });
  const motorMat = makePartMat('blower', {
    color: 0x2b6a8e,
    roughness: 0.42,
    metalness: 0.48,
  });
  const wheelMat = makePartMat('blower', {
    color: 0xd0d7de,
    roughness: 0.28,
    metalness: 0.86,
  });

  // Scrolled steel blower housing
  const blowerShell = tagClickable(
    new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 0.54, 24, 1, true)),
      housingMat
    ),
    'blower'
  );
  blowerShell.rotation.z = Math.PI / 2;
  partGroups.blower.add(blowerShell);

  const blowerDischarge = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.34, 0.38)), housingMat),
    'blower'
  );
  blowerDischarge.position.set(0, 0.24, -0.14);
  partGroups.blower.add(blowerDischarge);

  // Rotating Squirrel-Cage Impeller Wheel
  const blowerWheel = new THREE.Group();
  const hub = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.56, 16)), motorMat),
    'blower'
  );
  hub.rotation.z = Math.PI / 2;
  blowerWheel.add(hub);

  const bladeGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.025, 0.09));
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const blade = tagClickable(new THREE.Mesh(bladeGeo, wheelMat), 'blower');
    blade.position.set(0, Math.cos(angle) * 0.27, Math.sin(angle) * 0.27);
    blade.rotation.x = -angle;
    blowerWheel.add(blade);
  }
  partGroups.blower.add(blowerWheel);

  // Side ECM Electric Motor Canister
  const ecmMotor = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 20)), motorMat),
    'blower'
  );
  ecmMotor.rotation.z = Math.PI / 2;
  ecmMotor.position.set(0.39, 0, 0);
  partGroups.blower.add(ecmMotor);

  // ---------------------------------------------------------------------------
  // PART 4: FLAME SENSOR, IGNITER & GAS BURNER MANIFOLD
  // ---------------------------------------------------------------------------
  const brassMat = makePartMat('burner', {
    color: 0xc99c4e,
    roughness: 0.26,
    metalness: 0.88,
  });
  const burnerSteelMat = makePartMat('burner', {
    color: 0x8c959f,
    roughness: 0.38,
    metalness: 0.78,
  });
  const igniterGlowMat = makePartMat('burner', {
    color: 0xd9582e,
    emissive: 0xc44b27,
    emissiveIntensity: 0.75,
    roughness: 0.45,
    metalness: 0.1,
  });

  // Gas Manifold Header Pipe
  const manifoldBar = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.96, 16)), brassMat),
    'burner'
  );
  manifoldBar.rotation.z = Math.PI / 2;
  manifoldBar.position.set(0, 0, 0.14);
  partGroups.burner.add(manifoldBar);

  // Gas Control Valve Box
  const gasValve = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.2)), burnerSteelMat),
    'burner'
  );
  gasValve.position.set(-0.46, -0.02, 0.14);
  partGroups.burner.add(gasValve);

  // 4 Stainless In-Shot Burner Tubes
  const burnerTubeGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.052, 0.36, 14));
  for (let i = 0; i < 4; i++) {
    const x = -0.24 + i * 0.18;
    const tube = tagClickable(new THREE.Mesh(burnerTubeGeo, burnerSteelMat), 'burner');
    tube.rotation.x = Math.PI / 2;
    tube.position.set(x, 0, -0.04);
    partGroups.burner.add(tube);
  }

  // Silicon-Nitride Igniter Tip (glowing amber-terracotta) + Flame Sensor Rod
  const igniterProbe = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.14, 0.045)), igniterGlowMat),
    'burner'
  );
  igniterProbe.position.set(-0.24, 0.1, -0.06);
  partGroups.burner.add(igniterProbe);

  const flameSensorRod = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 10)), brassMat),
    'burner'
  );
  flameSensorRod.position.set(0.3, 0.1, -0.06);
  partGroups.burner.add(flameSensorRod);

  // ---------------------------------------------------------------------------
  // PART 5: PRIMARY & SECONDARY HEAT EXCHANGER S-TUBES
  // ---------------------------------------------------------------------------
  const exchangerMat = makePartMat('exchanger', {
    color: 0x9aa3ad,
    roughness: 0.42,
    metalness: 0.76,
  });
  const exchangerBaffleMat = makePartMat('exchanger', {
    color: 0x626b74,
    roughness: 0.58,
    metalness: 0.62,
  });

  // Front Vestibule Plate
  const vestibulePlate = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.12, 0.84, 0.04)), exchangerBaffleMat),
    'exchanger'
  );
  vestibulePlate.position.set(0, 0, 0.28);
  partGroups.exchanger.add(vestibulePlate);

  // 4 Curved Tubular Heat Exchanger Cells via TubeGeometry
  for (let i = 0; i < 4; i++) {
    const x = -0.33 + i * 0.22;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.26, 0.24),
      new THREE.Vector3(x, -0.22, -0.28),
      new THREE.Vector3(x, 0.04, -0.34),
      new THREE.Vector3(x, 0.12, 0.18),
      new THREE.Vector3(x, 0.34, 0.12),
      new THREE.Vector3(x, 0.34, -0.26),
    ]);
    const tubeMesh = tagClickable(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 24, 0.046, 10, false)), exchangerMat),
      'exchanger'
    );
    partGroups.exchanger.add(tubeMesh);
  }

  // ---------------------------------------------------------------------------
  // PART 6: A-FRAME EVAPORATOR COIL & COPPER REFRIGERANT HEADER
  // ---------------------------------------------------------------------------
  const finSlabMat = makePartMat('coil', {
    color: 0xffffff,
    map: coilFinTex,
    roughness: 0.38,
    metalness: 0.72,
  });
  const copperMat = makePartMat('coil', {
    color: 0xc87446,
    roughness: 0.22,
    metalness: 0.92,
  });
  const txvBrassMat = makePartMat('coil', {
    color: 0xd4a855,
    roughness: 0.26,
    metalness: 0.88,
  });

  // Left & Right Angled A-Frame Aluminum Fin Slabs
  const slabGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.82, 1.06));
  const leftSlab = tagClickable(new THREE.Mesh(slabGeo, finSlabMat), 'coil');
  leftSlab.position.set(-0.24, 0.12, 0);
  leftSlab.rotation.z = -0.34;
  partGroups.coil.add(leftSlab);

  const rightSlab = tagClickable(new THREE.Mesh(slabGeo, finSlabMat), 'coil');
  rightSlab.position.set(0.24, 0.12, 0);
  rightSlab.rotation.z = 0.34;
  partGroups.coil.add(rightSlab);

  // Top Apex Cap
  const apexCap = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.06, 1.08)), plenumMat),
    'coil'
  );
  apexCap.position.set(0, 0.5, 0);
  partGroups.coil.add(apexCap);

  // Gleaming Copper Hairpin Return Bends along front of A-coil
  const bendGeo = trackGeo(new THREE.TorusGeometry(0.055, 0.016, 10, 16, Math.PI));
  for (let row = 0; row < 4; row++) {
    const y = -0.14 + row * 0.17;
    const xOffset = 0.33 - row * 0.055;
    const leftBend = tagClickable(new THREE.Mesh(bendGeo, copperMat), 'coil');
    leftBend.position.set(-xOffset, y, 0.53);
    leftBend.rotation.x = Math.PI / 2;
    partGroups.coil.add(leftBend);

    const rightBend = tagClickable(new THREE.Mesh(bendGeo, copperMat), 'coil');
    rightBend.position.set(xOffset, y, 0.53);
    rightBend.rotation.x = Math.PI / 2;
    partGroups.coil.add(rightBend);
  }

  // Brass TXV Metering Valve + Copper Suction Line
  const txvBody = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.045, 0.18, 14)), txvBrassMat),
    'coil'
  );
  txvBody.position.set(0, -0.02, 0.58);
  partGroups.coil.add(txvBody);

  const suctionLine = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.55, 12)), copperMat),
    'coil'
  );
  suctionLine.rotation.z = Math.PI / 2;
  suctionLine.position.set(0.32, -0.06, 0.58);
  partGroups.coil.add(suctionLine);

  // ---------------------------------------------------------------------------
  // PART 7: CONDENSATE DRAIN PAN, PVC P-TRAP & FLOAT SWITCH
  // ---------------------------------------------------------------------------
  const panMat = makePartMat('drain', {
    color: 0x3b424b,
    roughness: 0.65,
    metalness: 0.25,
  });
  const pvcMat = makePartMat('drain', {
    color: 0xe6e9ed,
    roughness: 0.42,
    metalness: 0.04,
  });
  const floatSwitchMat = makePartMat('drain', {
    color: 0x2b6a8e,
    roughness: 0.35,
    metalness: 0.2,
  });

  // Drain Pan Tray Lip
  const drainPan = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.09, 1.12)), panMat),
    'drain'
  );
  partGroups.drain.add(drainPan);

  // PVC Condensate P-Trap Curve via TubeGeometry
  const trapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.1, 0, 0.35),
    new THREE.Vector3(0.32, 0, 0.35),
    new THREE.Vector3(0.36, -0.26, 0.35),
    new THREE.Vector3(0.52, -0.26, 0.35),
    new THREE.Vector3(0.56, -0.06, 0.35),
    new THREE.Vector3(0.76, -0.06, 0.35),
  ]);
  const pvcTrap = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.TubeGeometry(trapCurve, 24, 0.032, 10, false)), pvcMat),
    'drain'
  );
  partGroups.drain.add(pvcTrap);

  // Safety Float Switch Cap (Alpine Ice Blue)
  const floatSwitch = tagClickable(
    new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14)), floatSwitchMat),
    'drain'
  );
  floatSwitch.position.set(0.26, 0.09, 0.35);
  partGroups.drain.add(floatSwitch);

  return {
    root,
    partGroups,
    partMaterials,
    clickableMeshes,
    blowerWheel,
    igniterGlowMat,
    disposables: { geometries, materials, textures },
  };
}
