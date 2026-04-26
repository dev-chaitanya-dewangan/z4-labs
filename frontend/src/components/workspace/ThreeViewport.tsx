"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";

// ── Types ─────────────────────────────────────────────────────────────
interface Joint {
  name: string;
  type: string;
  lower: number;
  upper: number;
}

export interface RobotModel {
  model_id: string;
  name: string;
  format: string;          // "stl" | "urdf" | "step" | "robot"
  robot_type: string;
  dof: number;
  joints: Joint[];
  links: { name: string }[];
}

interface ThreeViewportProps {
  model: RobotModel | null;
  selectedName?: string | null;
  authToken?: string | null;          // bearer token — passed to STLLoader URL
  onSelectComponent?: (name: string, type: string) => void;
  trainingMode?: boolean;
}

// ── Helper: fit camera to a bounding box ─────────────────────────────
function fitCamera(
  camera: THREE.PerspectiveCamera,
  controls: OrbitControls,
  object: THREE.Object3D
) {
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const fov = camera.fov * (Math.PI / 180);
  const camDist = Math.abs(maxDim / Math.sin(fov / 2)) * 0.7;

  controls.target.copy(center);
  camera.position.set(
    center.x + camDist * 0.8,
    center.y + camDist * 0.6,
    center.z + camDist * 0.8
  );
  camera.near = camDist / 100;
  camera.far = camDist * 100;
  camera.updateProjectionMatrix();
  controls.update();
}

// ── Studio Lighting ───────────────────────────────────────────────────
function setupStudioLights(scene: THREE.Scene) {
  // Strong ambient so nothing is ever pitch black
  scene.add(new THREE.AmbientLight(0xffffff, 1.5));

  // Key light — warm white, front-right-top
  const key = new THREE.DirectionalLight(0xfff5e0, 2.0);
  key.position.set(8, 15, 10);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(2048);
  scene.add(key);

  // Fill light — cool, left
  const fill = new THREE.DirectionalLight(0xe8f4ff, 0.8);
  fill.position.set(-10, 8, -5);
  scene.add(fill);

  // Rim / back light — slight blue rim
  const rim = new THREE.DirectionalLight(0xd0e8ff, 0.6);
  rim.position.set(0, 5, -12);
  scene.add(rim);

  // Ground hemisphere
  scene.add(new THREE.HemisphereLight(0xffffff, 0x444455, 0.6));
}

// ── Studio Environment Geometry ───────────────────────────────────────
function buildEnvironment(scene: THREE.Scene) {
  // Infinite-looking floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({ color: 0x2c2c3a, roughness: 0.9, metalness: 0.0 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Grid
  const grid = new THREE.GridHelper(40, 80, 0x505068, 0x383848);
  grid.position.y = 0.001;
  scene.add(grid);

  // Subtle axes at origin
  const axes = new THREE.AxesHelper(0.5);
  axes.position.y = 0.002;
  scene.add(axes);
}

// ── Procedural robot geometry (URDF / STEP / .robot) ─────────────────
const JOINT_COLOR   = 0x4fc3f7;   // sky-blue   — clearly visible
const LINK_COLOR    = 0xe0e0f0;   // near-white — clearly visible
const SEL_COLOR     = 0xd5ff5f;   // lime       — selection highlight

function buildProceduralRobot(
  model: RobotModel,
  selectedName: string | null | undefined
): THREE.Group {
  const group = new THREE.Group();

  // Base disc
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.28, 0.12, 32),
    new THREE.MeshStandardMaterial({ color: 0x607d8b, metalness: 0.8, roughness: 0.15 })
  );
  base.position.y = 0.06;
  base.castShadow = true;
  base.userData = { name: "base_link", type: "link" };
  group.add(base);

  let currentY = 0.12;
  const linkCount = Math.min(Math.max(model.dof, 1), 7);

  for (let i = 0; i < linkCount; i++) {
    const jointName = model.joints[i]?.name ?? `joint_${i + 1}`;
    const isSelected = selectedName === jointName;

    // Joint sphere
    const jointMat = new THREE.MeshStandardMaterial({
      color: isSelected ? SEL_COLOR : JOINT_COLOR,
      metalness: 0.9,
      roughness: 0.05,
      emissive: isSelected ? SEL_COLOR : 0x000000,
      emissiveIntensity: isSelected ? 0.4 : 0,
    });
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 20), jointMat);
    joint.position.y = currentY;
    joint.castShadow = true;
    joint.userData = { name: jointName, type: "joint" };
    group.add(joint);

    // Link cylinder
    const segLen = 0.38 - i * 0.02; // taper each segment slightly
    const linkMat = new THREE.MeshStandardMaterial({
      color: LINK_COLOR,
      metalness: 0.4,
      roughness: 0.3,
    });
    const link = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055 - i * 0.004, 0.055 - i * 0.004, segLen, 20),
      linkMat
    );
    link.position.y = currentY + segLen / 2;
    link.castShadow = true;
    link.userData = { name: `link_${i}`, type: "link" };
    group.add(link);

    currentY += segLen;
  }

  // End-effector / gripper
  if (model.robot_type === "arm") {
    const grip = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.06, 0.18),
      new THREE.MeshStandardMaterial({ color: SEL_COLOR, metalness: 0.6, roughness: 0.2 })
    );
    grip.position.y = currentY + 0.03;
    grip.castShadow = true;
    grip.userData = { name: "gripper", type: "link" };
    group.add(grip);
  }

  return group;
}

// ── Training: 4×4 grid of instances + staircase ───────────────────────
function buildTrainingScene(
  model: RobotModel,
  selectedName: string | null | undefined
): THREE.Group {
  const group = new THREE.Group();

  // Staircase (terrain obstacle)
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x455a64, roughness: 0.85 });
  for (let i = 0; i < 10; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3, 0.15, 0.45), stepMat);
    step.position.set(0, i * 0.15, i * 0.45 + 3);
    step.receiveShadow = true;
    step.castShadow = true;
    group.add(step);
  }

  // 16 robot instances
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const inst = buildProceduralRobot(model, selectedName);
      inst.position.set((i - 1.5) * 2.2, 0, (j - 1.5) * 2.2);
      group.add(inst);
    }
  }

  return group;
}

// ─────────────────────────────────────────────────────────────────────
export default function ThreeViewport({
  model,
  selectedName,
  authToken,
  onSelectComponent,
  trainingMode,
}: ThreeViewportProps) {
  const containerRef   = useRef<HTMLDivElement>(null);
  const rendererRef    = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef       = useRef<THREE.Scene | null>(null);
  const cameraRef      = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef    = useRef<OrbitControls | null>(null);
  const modelGroupRef  = useRef<THREE.Group | null>(null);
  const animFrameRef   = useRef<number>(0);

  // ── One-time scene setup ──────────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const w = el.clientWidth  || 800;
    const h = el.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1e1e2a);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.01, 5000);
    camera.position.set(3, 3, 5);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    el.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.1;
    controls.maxDistance = 500;
    controlsRef.current = controls;

    setupStudioLights(scene);
    buildEnvironment(scene);

    // Raycasting
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / el.clientWidth)  * 2 - 1;
      mouse.y = -((e.clientY - rect.top)  / el.clientHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      if (hits.length > 0 && hits[0].object.userData.name) {
        onSelectComponent?.(hits[0].object.userData.name, hits[0].object.userData.type ?? "link");
      } else {
        onSelectComponent?.("", "");
      }
    };
    el.addEventListener("click", onClick);

    // Resize
    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener("resize", onResize);

    // Render loop
    const tick = () => {
      animFrameRef.current = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("resize", onResize);
      el.removeEventListener("click", onClick);
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Model swap logic ──────────────────────────────────────────────
  useEffect(() => {
    const scene    = sceneRef.current;
    const camera   = cameraRef.current;
    const controls = controlsRef.current;
    if (!scene || !camera || !controls) return;

    // Remove old model
    if (modelGroupRef.current) {
      scene.remove(modelGroupRef.current);
      modelGroupRef.current = null;
    }
    if (!model) return;

    // ── STL: load real geometry ──────────────────────────────────
    if (model.format === "stl") {
      const group = new THREE.Group();
      modelGroupRef.current = group;
      scene.add(group);

      const loader = new STLLoader();
      const url = authToken
        ? `http://localhost:8000/v1/models/${model.model_id}/file?token=${encodeURIComponent(authToken)}`
        : `http://localhost:8000/v1/models/${model.model_id}/file`;

      loader.load(
        url,
        (geometry) => {
          // Compute normals if missing
          if (!geometry.attributes.normal) geometry.computeVertexNormals();
          geometry.center();

          // GitHub-style silver-blue material — high visibility
          const mat = new THREE.MeshStandardMaterial({
            color: 0x90caf9,       // light blue
            metalness: 0.45,
            roughness: 0.25,
          });
          const mesh = new THREE.Mesh(geometry, mat);
          mesh.rotation.x = -Math.PI / 2;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          group.add(mesh);
          fitCamera(camera, controls, mesh);
        },
        undefined,
        (err) => console.error("[Z4] STL load error:", err)
      );
      return;
    }

    // ── URDF / STEP / .robot: procedural kinematic chain ─────────
    const group = trainingMode
      ? buildTrainingScene(model, selectedName)
      : buildProceduralRobot(model, selectedName);

    modelGroupRef.current = group;
    scene.add(group);

    if (trainingMode) {
      camera.position.set(8, 8, 10);
      controls.target.set(0, 1, 0);
      controls.update();
    } else {
      fitCamera(camera, controls, group);
    }

  }, [model, selectedName, trainingMode, authToken]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Training animation loop (separate from render loop) ───────────
  useEffect(() => {
    if (!trainingMode || !modelGroupRef.current) return;
    let af = 0;
    const animate = () => {
      af = requestAnimationFrame(animate);
      const t = performance.now() * 0.001;
      modelGroupRef.current?.children.forEach((inst, idx) => {
        if (!(inst instanceof THREE.Group)) return;
        const phase = t * 3 + idx * 0.7;
        inst.position.y = Math.max(0, Math.sin(phase) * 0.08);
        inst.children.forEach((part, pIdx) => {
          if (part.userData.type === "joint") {
            part.rotation.z = Math.sin(phase + pIdx * 0.6) * 0.4;
          }
        });
      });
    };
    animate();
    return () => cancelAnimationFrame(af);
  }, [trainingMode, model]);

  return (
    <div className="relative w-full h-full bg-[#1e1e2a]">
      <div ref={containerRef} className="w-full h-full" />

      {/* Selected component badge */}
      {selectedName && (
        <div className="absolute top-3 right-3 bg-[#060608]/85 backdrop-blur border border-[#d5ff5f]/40 px-3 py-2 rounded-lg text-xs font-mono shadow-xl">
          <p className="text-[#6b6b7e] text-[9px] uppercase tracking-widest mb-0.5">Selected</p>
          <p className="text-[#d5ff5f] font-bold">{selectedName}</p>
        </div>
      )}

      {/* Controls hint */}
      <div className="absolute bottom-3 left-3 pointer-events-none">
        <p className="text-[9px] font-mono text-[#505068]">
          LMB Rotate · RMB Pan · Scroll Zoom · Click Select
        </p>
      </div>
    </div>
  );
}
