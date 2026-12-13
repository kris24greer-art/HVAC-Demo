import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Play,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import type { ServiceCategory } from '../types';
import { buildHvacAssembly, type BuiltHvacRig } from '../utils/hvacSceneBuilder';
import {
  DIAGNOSTIC_SCENARIOS,
  HVAC_TEARDOWN_PARTS,
  clampExplodeAmount,
  computePartTeardownPosition,
  getPartById,
  type HvacPartId,
} from '../utils/hvacTeardownData';

interface HvacTeardown3DProps {
  onBookPartRepair: (params: {
    category: ServiceCategory;
    systemType: string;
    notes: string;
  }) => void;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(4.65, 3.05, 5.45);
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 1.72, 0);

// Reusable scratch objects outside any render loop (zero GC)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _emberEmissive = new THREE.Color('#C44B27');
const _alpineEmissive = new THREE.Color('#2B6A8E');
const _zeroEmissive = new THREE.Color('#000000');

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function HvacTeardown3D({ onBookPartRepair }: HvacTeardown3DProps) {
  const [explodeAmount, setExplodeAmount] = useState(0.75);
  const [selectedPartId, setSelectedPartId] = useState<HvacPartId>('burner');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>('cold-air');
  const [isTouring, setIsTouring] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const targetExplodeRef = useRef(explodeAmount);
  const currentExplodeRef = useRef(explodeAmount);
  const selectedPartRef = useRef<HvacPartId>(selectedPartId);
  const cameraTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: DEFAULT_CAMERA_POS.clone(),
    target: DEFAULT_CAMERA_TARGET.clone(),
  });
  const requestRenderRef = useRef<() => void>(() => {});
  const onSelectPartFrom3DRef = useRef<(id: HvacPartId) => void>(() => {});

  const activePart = getPartById(selectedPartId);

  onSelectPartFrom3DRef.current = (partId: HvacPartId) => {
    setSelectedPartId(partId);
    setActiveScenarioId(null);
  };

  useEffect(() => {
    targetExplodeRef.current = explodeAmount;
    requestRenderRef.current();
  }, [explodeAmount]);

  useEffect(() => {
    selectedPartRef.current = selectedPartId;
    requestRenderRef.current();
  }, [selectedPartId]);

  // Playful Auto Tear-Down & Rebuild tour button
  useEffect(() => {
    if (!isTouring) return;

    const keyframes = [0, 0.35, 0.7, 1.0, 0.5, 0];
    let idx = 0;
    setExplodeAmount(keyframes[0]);

    const interval = window.setInterval(() => {
      idx += 1;
      if (idx >= keyframes.length) {
        setIsTouring(false);
        window.clearInterval(interval);
        return;
      }
      setExplodeAmount(keyframes[idx]);
    }, 1050);

    return () => window.clearInterval(interval);
  }, [isTouring]);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialWidth = Math.max(300, mount.clientWidth || 800);
    const initialHeight = Math.max(340, mount.clientHeight || 480);
    renderer.setSize(initialWidth, initialHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x181c21;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.042);

    // Mandatory studio environment map on every device (keeps metallic PBR crisp)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      initialWidth / initialHeight,
      0.1,
      60
    );
    camera.position.copy(DEFAULT_CAMERA_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_CAMERA_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Balanced 3-Point Warm/Cool Studio Rig (1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xc9d9eb, 0x2a2623, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(5.5, 8.0, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 5.0;
      keyLight.shadow.camera.bottom = -1.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8ec1e6, 1.15);
    rimLight.position.set(-5.0, 4.2, -4.5);
    scene.add(rimLight);

    // Subtle Studio Floor Plane & Architectural Grid Lines
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x1f242a,
      roughness: 0.9,
      metalness: 0.06,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const gridHelper = new THREE.GridHelper(12, 24, 0x38414a, 0x262c33);
    gridHelper.position.y = 0.006;
    scene.add(gridHelper);

    // Build Composite 7-Part HVAC Unit
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const rig: BuiltHvacRig = buildHvacAssembly(maxAniso, !isSoftwareGl);
    scene.add(rig.root);

    // Apply initial poses
    const applyPartPoses = (amount: number) => {
      for (const spec of HVAC_TEARDOWN_PARTS) {
        const pos = computePartTeardownPosition(spec, amount);
        rig.partGroups[spec.id].position.set(pos[0], pos[1], pos[2]);
      }
    };

    const applyHighlight = (partId: HvacPartId) => {
      const selectedSpec = getPartById(partId);
      const targetColor =
        selectedSpec.accent === 'ember' ? _emberEmissive : _alpineEmissive;

      for (const spec of HVAC_TEARDOWN_PARTS) {
        const isSel = spec.id === partId;
        const mats = rig.partMaterials[spec.id];
        for (const m of mats) {
          if (m === rig.igniterGlowMat) {
            m.emissive.copy(_emberEmissive);
            m.emissiveIntensity = isSel ? 1.35 : 0.7;
          } else if (isSel) {
            m.emissive.copy(targetColor);
            m.emissiveIntensity = 0.38;
          } else {
            m.emissive.copy(_zeroEmissive);
            m.emissiveIntensity = 0;
          }
        }
      }
    };

    applyPartPoses(currentExplodeRef.current);
    applyHighlight(selectedPartRef.current);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Software-WebGL-Safe Coalesced On-Demand Render Loop with afterDraw()
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        let needsMoreFrames = false;

        // Smoothly damp tear-down / rebuild position
        const targetExp = targetExplodeRef.current;
        if (Math.abs(currentExplodeRef.current - targetExp) > 0.002) {
          if (isSoftwareGl) {
            currentExplodeRef.current = THREE.MathUtils.lerp(
              currentExplodeRef.current,
              targetExp,
              0.55
            );
            if (Math.abs(currentExplodeRef.current - targetExp) < 0.015) {
              currentExplodeRef.current = targetExp;
            }
          } else {
            currentExplodeRef.current = THREE.MathUtils.damp(
              currentExplodeRef.current,
              targetExp,
              7.5,
              dt
            );
          }
          needsMoreFrames = true;
        } else {
          currentExplodeRef.current = targetExp;
        }

        applyPartPoses(currentExplodeRef.current);
        applyHighlight(selectedPartRef.current);

        // Rotate blower squirrel cage smoothly during interaction
        if (needsMoreFrames) {
          rig.blowerWheel.rotation.x += dt * 4.5;
        }

        // Smoothly damp camera focus transitions
        const camTrans = cameraTransitionRef.current;
        if (camTrans.active) {
          _camGoalPos.copy(camTrans.pos);
          _camGoalTarget.copy(camTrans.target);
          if (isSoftwareGl) {
            camera.position.lerp(_camGoalPos, 0.55);
            controls.target.lerp(_camGoalTarget, 0.55);
          } else {
            camera.position.lerp(_camGoalPos, 1 - Math.exp(-6.5 * dt));
            controls.target.lerp(_camGoalTarget, 1 - Math.exp(-6.5 * dt));
          }
          if (
            camera.position.distanceTo(_camGoalPos) < 0.05 &&
            controls.target.distanceTo(_camGoalTarget) < 0.05
          ) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            camTrans.active = false;
          } else {
            needsMoreFrames = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMoreFrames)) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    requestRenderRef.current = requestRender;

    // Cancel camera autopilot immediately if user manually orbits
    const handleControlsStart = () => {
      cameraTransitionRef.current.active = false;
    };
    const handleControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);

    // Direct 3D Raycasting on Click (distinguishing click vs orbit drag)
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(rig.clickableMeshes, false);
      if (hits.length > 0) {
        const hitPart = hits[0].object.userData.partId as HvacPartId | undefined;
        if (hitPart) {
          onSelectPartFrom3DRef.current(hitPart);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // WebGL Context Loss Safety
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // ResizeObserver for crisp container fitting
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(280, Math.floor(entry.contentRect.width));
      const h = Math.max(320, Math.floor(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(mount);

    setWebglReady(true);
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      floorGeo.dispose();
      floorMat.dispose();
      envTarget.dispose();
      rig.disposables.geometries.forEach((g) => g.dispose());
      rig.disposables.materials.forEach((m) => m.dispose());
      rig.disposables.textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  const focusPart = (partId: HvacPartId, targetExplode?: number) => {
    setIsTouring(false);
    setSelectedPartId(partId);
    if (typeof targetExplode === 'number') {
      setExplodeAmount(clampExplodeAmount(targetExplode));
    }
    const spec = getPartById(partId);
    cameraTransitionRef.current = {
      active: true,
      pos: new THREE.Vector3(...spec.cameraPos),
      target: new THREE.Vector3(...spec.focusTarget),
    };
    requestRenderRef.current();
  };

  const handleResetView = () => {
    setIsTouring(false);
    setActiveScenarioId(null);
    setExplodeAmount(0);
    cameraTransitionRef.current = {
      active: true,
      pos: DEFAULT_CAMERA_POS.clone(),
      target: DEFAULT_CAMERA_TARGET.clone(),
    };
    requestRenderRef.current();
  };

  const handleScenarioClick = (scenarioId: string) => {
    const scenario = DIAGNOSTIC_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    setActiveScenarioId(scenario.id);
    focusPart(scenario.targetPartId, scenario.recommendedExplode);
  };

  return (
    <section
      id="hvac-3d-teardown"
      aria-labelledby="teardown-3d-heading"
      data-webgl-ready={webglReady ? 'true' : 'false'}
      data-exploded={Math.round(explodeAmount * 100)}
      data-selected-part={selectedPartId}
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20"
    >
      {/* Header & Fun Symptom Scenarios */}
      <div className="space-y-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <p className="font-mono text-[13px] font-medium text-[#C44B27]">
              Interactive 3D Tear-Down &amp; Rebuild Lab
            </p>
            <h2
              id="teardown-3d-heading"
              className="font-display text-[32px] sm:text-[40px] font-bold tracking-[-0.025em] leading-[1.12] text-[#1A1D20]"
              style={{ textWrap: 'balance' }}
            >
              Take an HVAC unit apart to see where real problems start.
            </h2>
          </div>
          <p className="text-[16px] leading-relaxed text-[#5F666E] max-w-md">
            Drag to orbit, slide to tear down or rebuild, or tap a common Southern Oregon question
            below to zoom directly onto the culprit part.
          </p>
        </div>

        {/* Fun One-Click Symptom Explorers */}
        <div className="flex flex-wrap items-center gap-2.5">
          {DIAGNOSTIC_SCENARIOS.map((scenario) => {
            const isActive = activeScenarioId === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleScenarioClick(scenario.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-[14px] font-medium border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1D20] text-[#FAF9F6] border-[#1A1D20]'
                    : 'bg-[#FAF9F6] text-[#1A1D20] border-[#1A1D20]/14 hover:border-[#C44B27] hover:text-[#C44B27]'
                }`}
              >
                {scenario.question}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 3D Viewport Card (100% Unobstructed Center + Collapsible Bottom Dock) */}
      <div className="rounded-2xl overflow-hidden border border-[#1A1D20]/15 bg-[#181C21] shadow-[0_24px_56px_-28px_rgba(26,29,32,0.45)]">
        <div className="relative h-[420px] sm:h-[490px] lg:h-[540px] w-full">
          {/* Isolated WebGL Canvas Mount */}
          {webglFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#FAF9F6] space-y-3">
              <Layers className="w-8 h-8 text-[#C44B27]" aria-hidden="true" />
              <p className="font-display text-[20px] font-semibold">
                3D Mechanical Viewport Unavailable
              </p>
              <p className="text-[15px] text-[#FAF9F6]/70 max-w-md">
                Use the interactive component tabs below to inspect every internal HVAC failure
                point and Rogue Valley service recommendation.
              </p>
            </div>
          ) : (
            <div
              ref={canvasMountRef}
              data-testid="hvac-3d-canvas"
              className="w-full h-full cursor-grab active:cursor-grabbing"
            />
          )}

          {/* Minimal Top-Left Static Orientation Label (No Backdrop Blur Over WebGL) */}
          <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-lg bg-[#181C21]/90 border border-[#FAF9F6]/12 px-3.5 py-2 text-[#FAF9F6]">
            <p className="font-mono text-[12px] text-[#FAF9F6]/85">
              {Math.round(explodeAmount * 100)}% Exploded · Click any part or drag to rotate
            </p>
          </div>

          {/* Unified Collapsible Bottom Control Dock (Zero Side-Panel Occlusion, No Backdrop Blur) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[min(780px,94%)] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockOpen((prev) => !prev)}
              aria-expanded={dockOpen}
              className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#181C21]/92 border border-[#FAF9F6]/16 text-[#FAF9F6]/85 hover:text-white text-[12px] font-medium cursor-pointer"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Tear-Down Controls</span>
                </>
              )}
            </button>

            {dockOpen && (
              <div className="w-full rounded-xl bg-[#181C21]/94 border border-[#FAF9F6]/16 px-4 py-3 text-[#FAF9F6] flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 shadow-xl">
                {/* Tear Down / Rebuild Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsTouring(false);
                      setExplodeAmount((prev) => (prev > 0.5 ? 0 : 1));
                    }}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    {explodeAmount > 0.5 ? 'Rebuild Unit' : 'Tear Down'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsTouring((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#272D34] hover:bg-[#323942] border border-[#FAF9F6]/14 text-[#FAF9F6] text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-[#C44B27]" aria-hidden="true" />
                    <span>{isTouring ? 'Stop Tour' : 'Play Tour'}</span>
                  </button>
                </div>

                {/* Continuous Tear-Down Slider */}
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <label
                    htmlFor="teardown-slider"
                    className="font-mono text-[12px] text-[#FAF9F6]/75 whitespace-nowrap"
                  >
                    Tear-Down
                  </label>
                  <input
                    id="teardown-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(explodeAmount * 100)}
                    aria-label="3D HVAC tear-down and rebuild slider"
                    onChange={(e) => {
                      setIsTouring(false);
                      setExplodeAmount(clampExplodeAmount(Number(e.target.value) / 100));
                    }}
                    className="w-full h-2 accent-[#C44B27] cursor-pointer"
                  />
                  <span className="font-mono text-[12px] text-[#FAF9F6] w-10 text-right tabular-nums">
                    {Math.round(explodeAmount * 100)}%
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset 3D camera and rebuild unit"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#FAF9F6]/16 hover:border-[#FAF9F6]/40 text-[#FAF9F6]/85 hover:text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 7-Part Interactive Selector Bar (Cleanly Below Canvas) */}
        <div className="bg-[#20252B] border-t border-[#FAF9F6]/10 px-4 py-3.5">
          <div
            role="tablist"
            aria-label="Inspectable 3D HVAC parts"
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap"
          >
            {HVAC_TEARDOWN_PARTS.map((part) => {
              const isSelected = part.id === selectedPartId;
              return (
                <button
                  key={part.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveScenarioId(null);
                    focusPart(part.id, Math.max(explodeAmount, 0.7));
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? part.accent === 'ember'
                        ? 'bg-[#C44B27] text-[#FAF9F6] font-semibold'
                        : 'bg-[#2B6A8E] text-[#FAF9F6] font-semibold'
                      : 'bg-[#181C21] text-[#FAF9F6]/80 hover:text-white border border-[#FAF9F6]/10'
                  }`}
                >
                  0{part.stepOrder}. {part.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Plain-English Diagnostic & Problem Breakdown Panel */}
        <div
          role="tabpanel"
          aria-label={activePart.name}
          className="bg-[#FDFCFA] text-[#1A1D20] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#5F666E]">
              <span
                className={
                  activePart.accent === 'ember'
                    ? 'text-[#C44B27] font-semibold'
                    : 'text-[#2B6A8E] font-semibold'
                }
              >
                Component 0{activePart.stepOrder} of 07
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePart.diyOrPro}</span>
            </div>

            <h3 className="font-display text-[24px] sm:text-[26px] font-bold text-[#1A1D20] leading-snug">
              {activePart.name}
            </h3>

            <p className="text-[16px] leading-relaxed text-[#5F666E]">
              <strong className="text-[#1A1D20] font-semibold">What it does:</strong>{' '}
              {activePart.role}
            </p>

            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F4F2EE] border border-[#1A1D20]/8 space-y-1.5">
                <p className="text-[13px] font-semibold text-[#C44B27]">
                  Most Common Failure
                </p>
                <p className="text-[15px] leading-relaxed text-[#1A1D20]">
                  {activePart.commonProblem}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F2EE] border border-[#1A1D20]/8 space-y-1.5">
                <p className="text-[13px] font-semibold text-[#2B6A8E]">
                  How Homeowners Spot It
                </p>
                <p className="text-[15px] leading-relaxed text-[#1A1D20]">
                  {activePart.howToSpot}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-5 lg:border-l lg:border-[#1A1D20]/10 lg:pl-8">
            <div className="p-5 rounded-xl bg-[#F4F2EE] border border-[#1A1D20]/10 space-y-2">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1A1D20]">
                <Wrench className="w-4 h-4 text-[#C44B27]" aria-hidden="true" />
                <span>Southern Oregon Technician Note</span>
              </div>
              <p className="text-[15px] leading-relaxed text-[#5F666E]">
                {activePart.rogueValleyTip}
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  onBookPartRepair({
                    category: activePart.prefillCategory,
                    systemType: activePart.prefillSystemType,
                    notes: activePart.prefillNotes,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-lg bg-[#C44B27] hover:bg-[#A63C1D] text-[#FAF9F6] text-[15px] font-semibold transition-colors cursor-pointer"
              >
                <span>Book Inspection for {activePart.shortLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <p className="text-[13px] text-[#5F666E] text-center">
                Pre-fills {activePart.prefillSystemType} in Dispatch &amp; Quote
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
