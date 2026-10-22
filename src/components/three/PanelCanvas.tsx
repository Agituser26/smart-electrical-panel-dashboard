import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PanelComponent, ComponentHealth } from '../../types/digitalTwin';
import { useSensor } from '../../context/SensorContext';
import { 
  RotateCcw, 
  Eye, 
  DoorClosed, 
  DoorOpen, 
  Flame, 
  Layers
} from 'lucide-react';

interface PanelCanvasProps {
  onSelectComponent?: (component: PanelComponent) => void;
  selectedComponentId?: string | null;
  className?: string;
}

export const PanelCanvas: React.FC<PanelCanvasProps> = ({
  onSelectComponent,
  selectedComponentId,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { components, setSelectedComponent, telemetry } = useSensor();

  const [doorOpen, setDoorOpen] = useState<boolean>(true);
  const [thermalMode, setThermalMode] = useState<boolean>(false);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [hoveredComponent, setHoveredComponent] = useState<PanelComponent | null>(null);

  // References to Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const doorPivotRef = useRef<THREE.Group | null>(null);
  const interactiveMeshesRef = useRef<Map<string, THREE.Mesh | THREE.Group>>(new Map());

  const componentsRef = useRef<PanelComponent[]>(components);
  useEffect(() => {
    componentsRef.current = components;
  }, [components]);

  const onSelectComponentRef = useRef(onSelectComponent);
  useEffect(() => {
    onSelectComponentRef.current = onSelectComponent;
  }, [onSelectComponent]);

  // Helper to get status color
  const getStatusColor = (status: ComponentHealth, isThermal: boolean, temp?: number): number => {
    if (isThermal && temp !== undefined) {
      // Thermal heat map color gradient: 25°C (blue-cyan) -> 50°C (yellow-orange) -> 80°C (red-white)
      if (temp > 65) return 0xff2222;
      if (temp > 50) return 0xff8800;
      if (temp > 40) return 0xffdd00;
      if (temp > 30) return 0x00d2ff;
      return 0x0077ff;
    }

    switch (status) {
      case 'critical': return 0xef4444; // Bright red
      case 'warning': return 0xf59e0b;  // Amber
      case 'normal': return 0x10b981;   // Emerald
      default: return 0x64748b;
    }
  };

  // Reset Camera View
  const handleResetCamera = useCallback(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0, 0.4, 4.2);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  }, []);

  // Set Front View
  const handleFrontView = useCallback(() => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(0, 0, 3.8);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  }, []);

  // Build the 3D Procedural Industrial Electrical Distribution Panel
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x080e1a); // Dark navy SCADA background

    // Subtle background grid
    const grid = new THREE.GridHelper(10, 20, 0x1e293b, 0x0f172a);
    grid.position.y = -2.2;
    scene.add(grid);

    // 2. Camera setup
    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 100);
    camera.position.set(0, 0.3, 4.2);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 10;
    controls.minDistance = 1.2;
    controls.maxPolarAngle = Math.PI / 2 + 0.15; // Don't go below floor
    controlsRef.current = controls;

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xe2e8f0, 1.8);
    dirLight1.position.set(3, 4, 4);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.6); // Cyan rim light
    dirLight2.position.set(-4, -2, 2);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 0.8, 5);
    pointLight.position.set(0, 0.5, 1.5);
    scene.add(pointLight);

    // 6. Materials
    const metalCabinetMaterial = new THREE.MeshStandardMaterial({
      color: 0x242e3e, // Industrial RAL 7035 enclosure slate
      metalness: 0.7,
      roughness: 0.35,
    });

    const backplateMaterial = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, // Galvanized steel mounting plate
      metalness: 0.85,
      roughness: 0.25,
    });

    const dinRailMaterial = new THREE.MeshStandardMaterial({
      color: 0xcfd8dc,
      metalness: 0.9,
      roughness: 0.2,
    });

    const ductMaterial = new THREE.MeshStandardMaterial({
      color: 0x334155, // Grey slotted wire duct
      roughness: 0.6,
    });

    // 7. Cabinet Enclosure Construction
    const cabinetGroup = new THREE.Group();
    scene.add(cabinetGroup);

    const cabinetWidth = 3.2;
    const cabinetHeight = 3.8;
    const cabinetDepth = 0.7;
    const wallThick = 0.05;

    // Back wall
    const backWallGeo = new THREE.BoxGeometry(cabinetWidth, cabinetHeight, wallThick);
    const backWall = new THREE.Mesh(backWallGeo, metalCabinetMaterial);
    backWall.position.set(0, 0, -cabinetDepth / 2);
    backWall.receiveShadow = true;
    cabinetGroup.add(backWall);

    // Galvanized internal backplate
    const backplateGeo = new THREE.BoxGeometry(cabinetWidth - 0.2, cabinetHeight - 0.2, 0.02);
    const backplate = new THREE.Mesh(backplateGeo, backplateMaterial);
    backplate.position.set(0, 0, -cabinetDepth / 2 + 0.03);
    cabinetGroup.add(backplate);

    // Top, bottom, left, right enclosure walls
    const topWallGeo = new THREE.BoxGeometry(cabinetWidth, wallThick, cabinetDepth);
    const topWall = new THREE.Mesh(topWallGeo, metalCabinetMaterial);
    topWall.position.set(0, cabinetHeight / 2 - wallThick / 2, 0);
    cabinetGroup.add(topWall);

    const btmWall = topWall.clone();
    btmWall.position.set(0, -cabinetHeight / 2 + wallThick / 2, 0);
    cabinetGroup.add(btmWall);

    const sideWallGeo = new THREE.BoxGeometry(wallThick, cabinetHeight, cabinetDepth);
    const leftWall = new THREE.Mesh(sideWallGeo, metalCabinetMaterial);
    leftWall.position.set(-cabinetWidth / 2 + wallThick / 2, 0, 0);
    cabinetGroup.add(leftWall);

    const rightWall = leftWall.clone();
    rightWall.position.set(cabinetWidth / 2 - wallThick / 2, 0, 0);
    cabinetGroup.add(rightWall);

    // DIN Rails (Horizontal TS35 standard rails)
    const dinRailYPositions = [1.2, 0.1, -0.9];
    dinRailYPositions.forEach((yPos) => {
      const railGeo = new THREE.BoxGeometry(cabinetWidth - 0.6, 0.08, 0.02);
      const railMesh = new THREE.Mesh(railGeo, dinRailMaterial);
      railMesh.position.set(0, yPos, -cabinetDepth / 2 + 0.08);
      cabinetGroup.add(railMesh);
    });

    // Wire Duct channels (vertical and horizontal cable routing)
    const vDuctLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, cabinetHeight - 0.6, 0.14), ductMaterial);
    vDuctLeft.position.set(-1.35, 0, -cabinetDepth / 2 + 0.12);
    cabinetGroup.add(vDuctLeft);

    const vDuctRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, cabinetHeight - 0.6, 0.14), ductMaterial);
    vDuctRight.position.set(1.35, 0, -cabinetDepth / 2 + 0.12);
    cabinetGroup.add(vDuctRight);

    // Slotted horizontal ducts
    const hDuctTop = new THREE.Mesh(new THREE.BoxGeometry(cabinetWidth - 0.7, 0.1, 0.12), ductMaterial);
    hDuctTop.position.set(0, 0.65, -cabinetDepth / 2 + 0.12);
    cabinetGroup.add(hDuctTop);

    const hDuctBtm = new THREE.Mesh(new THREE.BoxGeometry(cabinetWidth - 0.7, 0.1, 0.12), ductMaterial);
    hDuctBtm.position.set(0, -0.45, -cabinetDepth / 2 + 0.12);
    cabinetGroup.add(hDuctBtm);

    // 8. Hinged Front Door Assembly
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-cabinetWidth / 2, 0, cabinetDepth / 2);
    cabinetGroup.add(doorPivot);
    doorPivotRef.current = doorPivot;

    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(cabinetWidth, cabinetHeight, 0.04),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.6,
        roughness: 0.4,
        transparent: true,
        opacity: 0.85,
      })
    );
    doorMesh.position.set(cabinetWidth / 2, 0, 0);
    doorPivot.add(doorMesh);

    // Acrylic Inspection Window on Door
    const windowMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.8, 0.05),
      new THREE.MeshPhysicalMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.9,
      })
    );
    windowMesh.position.set(cabinetWidth / 2, 0.3, 0);
    doorPivot.add(windowMesh);

    // Door Handle & Lock
    const handleMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.25, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 })
    );
    handleMesh.rotation.z = Math.PI / 2;
    handleMesh.position.set(cabinetWidth - 0.15, 0, 0.05);
    doorPivot.add(handleMesh);

    // 9. Component Registry for Interactive Raycasting
    const interactiveMap = new Map<string, THREE.Mesh | THREE.Group>();

    // A. Main Incomer MCCB (Molded Case Circuit Breaker)
    const mccbGroup = new THREE.Group();
    mccbGroup.position.set(0, 1.25, -cabinetDepth / 2 + 0.22);

    const mccbBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.65, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x1e2638, roughness: 0.4 })
    );
    mccbBody.castShadow = true;
    mccbGroup.add(mccbBody);

    // Red trip handle
    const handleBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.22, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
    );
    handleBar.position.set(0, 0, 0.18);
    mccbGroup.add(handleBar);

    // Line terminal lugs (top and bottom)
    [-0.2, 0, 0.2].forEach((xOffset) => {
      const lug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12),
        new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.9, roughness: 0.3 })
      );
      lug.position.set(xOffset, 0.36, 0);
      mccbGroup.add(lug);
    });

    cabinetGroup.add(mccbGroup);
    interactiveMap.set('mccb_main', mccbBody);
    (mccbBody as any).componentId = 'mccb_main';

    // B. Copper Busbar System (Top rear assembly)
    const busbarGroup = new THREE.Group();
    busbarGroup.position.set(0, 1.68, -cabinetDepth / 2 + 0.12);

    const busbarColors = [0xef4444, 0xeab308, 0x3b82f6, 0x0f172a, 0x22c55e]; // Red, Yellow, Blue, Neutral, Earth
    busbarColors.forEach((color, idx) => {
      const y = (idx - 2) * 0.07;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.035, 0.04),
        new THREE.MeshStandardMaterial({ color, metalness: 0.8, roughness: 0.3 })
      );
      bar.position.set(0, y, 0);
      busbarGroup.add(bar);
    });
    cabinetGroup.add(busbarGroup);
    interactiveMap.set('busbar_system', busbarGroup);
    (busbarGroup as any).componentId = 'busbar_system';

    // C. Sub-circuit Branch MCBs (on Rail 2)
    const mcbIds = ['mcb_branch_1', 'mcb_branch_2', 'mcb_branch_3', 'mcb_branch_4'];
    const mcbXPositions = [-0.9, -0.35, 0.2, 0.75];
    mcbIds.forEach((mcbId, index) => {
      const xPos = mcbXPositions[index];
      const mcbMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.42, 0.24),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
      );
      mcbMesh.position.set(xPos, 0.1, -cabinetDepth / 2 + 0.2);
      mcbMesh.castShadow = true;

      // Small toggle switch
      const toggle = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.1, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x0284c7 })
      );
      toggle.position.set(0, 0.02, 0.14);
      mcbMesh.add(toggle);

      cabinetGroup.add(mcbMesh);
      interactiveMap.set(mcbId, mcbMesh);
      (mcbMesh as any).componentId = mcbId;
    });

    // D. Magnetic Contactor (Right side of Rail 2)
    const contactorGroup = new THREE.Group();
    contactorGroup.position.set(1.15, 0.1, -cabinetDepth / 2 + 0.22);
    const contactorBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.48, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    contactorGroup.add(contactorBody);
    cabinetGroup.add(contactorGroup);
    interactiveMap.set('contactor_main', contactorBody);
    (contactorBody as any).componentId = 'contactor_main';

    // E. SENSORS!
    // 1. PZEM-004T V4.0 Power Telemetry Unit (Rail 1 Left)
    const pzemGroup = new THREE.Group();
    pzemGroup.position.set(-1.0, 1.25, -cabinetDepth / 2 + 0.2);
    const pzemBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.38, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.4 }) // Blue module
    );
    pzemGroup.add(pzemBody);

    // Pulse LED on PZEM
    const ledMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    ledMesh.position.set(0.08, 0.1, 0.1);
    pzemGroup.add(ledMesh);

    // Split-core CT Toroid Coil Ring around Phase wire
    const ctRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.03, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.7 })
    );
    ctRing.position.set(0.32, 0.2, 0.02);
    pzemGroup.add(ctRing);

    cabinetGroup.add(pzemGroup);
    interactiveMap.set('sensor_pzem', pzemBody);
    (pzemBody as any).componentId = 'sensor_pzem';

    // 2. DS18B20 Digital Thermal Hotspot Probe (Stainless steel cylinder on MCCB lug)
    const ds18Group = new THREE.Group();
    ds18Group.position.set(0.2, 1.58, -cabinetDepth / 2 + 0.22);
    const ds18Probe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 })
    );
    ds18Group.add(ds18Probe);

    // Probe heat-shrink cable (yellow/black)
    const cableCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, -0.08, 0),
      new THREE.Vector3(0.2, -0.2, 0.05),
      new THREE.Vector3(0.8, -0.3, 0)
    );
    const cableGeo = new THREE.TubeGeometry(cableCurve, 16, 0.012, 8, false);
    const cableMesh = new THREE.Mesh(cableGeo, new THREE.MeshStandardMaterial({ color: 0x111827 }));
    ds18Group.add(cableMesh);

    cabinetGroup.add(ds18Group);
    interactiveMap.set('sensor_ds18b20', ds18Probe);
    (ds18Probe as any).componentId = 'sensor_ds18b20';

    // 3. MS8607 PHT Sensor Module (Top enclosure wall)
    const ms8607Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.5 }) // Green PCB
    );
    ms8607Mesh.position.set(1.0, 1.6, -cabinetDepth / 2 + 0.1);
    cabinetGroup.add(ms8607Mesh);
    interactiveMap.set('sensor_ms8607', ms8607Mesh);
    (ms8607Mesh as any).componentId = 'sensor_ms8607';

    // 4. MPU6050 Vibration Sensor (Door Flange)
    const mpuMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.16, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.4 }) // Indigo PCB
    );
    mpuMesh.position.set(cabinetWidth / 2 - 0.4, 0.3, 0.04);
    doorPivot.add(mpuMesh);
    interactiveMap.set('sensor_mpu6050', mpuMesh);
    (mpuMesh as any).componentId = 'sensor_mpu6050';

    // 5. ESP32-WROOM-32 IoT Gateway (Top Right on DIN Rail 1)
    const espGroup = new THREE.Group();
    espGroup.position.set(1.0, 1.25, -cabinetDepth / 2 + 0.2);
    const espBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.38, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x152238, roughness: 0.5 })
    );
    espGroup.add(espBody);

    // Antenna & Metal RF Shield
    const rfShield = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.18, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 })
    );
    rfShield.position.set(0, 0.05, 0.08);
    espGroup.add(rfShield);

    // Blue Wi-Fi LED
    const wifiLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    wifiLed.position.set(0.08, -0.1, 0.08);
    espGroup.add(wifiLed);

    cabinetGroup.add(espGroup);
    interactiveMap.set('esp32_gateway', espBody);
    (espBody as any).componentId = 'esp32_gateway';

    // Terminal Block Strip (Rail 3 - Bottom)
    for (let t = -1.0; t <= 1.0; t += 0.12) {
      const term = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.25, 0.15),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 })
      );
      term.position.set(t, -0.9, -cabinetDepth / 2 + 0.18);
      cabinetGroup.add(term);
    }

    interactiveMeshesRef.current = interactiveMap;

    // Build flattened list of raycast target meshes with associated componentId
    const raycastTargets: THREE.Mesh[] = [];
    interactiveMap.forEach((obj, compId) => {
      if (obj instanceof THREE.Mesh) {
        (obj as any).componentId = compId;
        raycastTargets.push(obj);
      } else if (obj instanceof THREE.Group) {
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            (child as any).componentId = compId;
            raycastTargets.push(child);
          }
        });
      }
    });

    // 10. Pointer raycasting for hover and click selection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (event: MouseEvent) => {
      pointerDownPos = { x: event.clientX, y: event.clientY };
    };

    const handlePointerMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(raycastTargets, false);

      if (intersects.length > 0) {
        const hit = intersects[0].object as any;
        const compId = hit.componentId;
        const currentComps = componentsRef.current;
        const found = currentComps.find(c => c.id === compId) || null;
        setHoveredComponent(found);
        container.style.cursor = 'pointer';
      } else {
        setHoveredComponent(null);
        container.style.cursor = 'grab';
      }
    };

    const handleClick = (event: MouseEvent) => {
      // Disambiguate click from camera orbit drag: if dragged > 6px, ignore
      const dragDist = Math.hypot(event.clientX - pointerDownPos.x, event.clientY - pointerDownPos.y);
      if (dragDist > 6) return;

      const rect = container.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(raycastTargets, false);

      if (intersects.length > 0) {
        const hit = intersects[0].object as any;
        const compId = hit.componentId;
        const currentComps = componentsRef.current;
        const found = currentComps.find(c => c.id === compId);
        if (found) {
          setSelectedComponent(found);
          if (onSelectComponentRef.current) onSelectComponentRef.current(found);
        }
      }
    };

    container.addEventListener('pointerdown', handlePointerDown);
    container.addEventListener('mousemove', handlePointerMove);
    container.addEventListener('click', handleClick);

    // 11. Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth door rotation transition
      if (doorPivotRef.current) {
        const targetRotation = doorOpen ? -Math.PI * 0.55 : 0;
        doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
          doorPivotRef.current.rotation.y,
          targetRotation,
          0.08
        );
      }

      // Blink simulated PZEM pulse LED and ESP32 Wi-Fi LED
      if (pzemGroup && pzemGroup.children[1]) {
        const pzemLed = pzemGroup.children[1] as THREE.Mesh;
        const intensity = Math.sin(elapsedTime * 6) > 0.3 ? 1 : 0.1;
        (pzemLed.material as THREE.MeshBasicMaterial).opacity = intensity;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // 12. Resize handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointerdown', handlePointerDown);
      container.removeEventListener('mousemove', handlePointerMove);
      container.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameId);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update component colors and thermal mode dynamically
  useEffect(() => {
    if (!interactiveMeshesRef.current) return;

    components.forEach((comp) => {
      const meshOrGroup = interactiveMeshesRef.current.get(comp.id);
      if (!meshOrGroup) return;

      const isSelected = selectedComponentId === comp.id;
      const colorHex = getStatusColor(comp.status, thermalMode, comp.temperature_c);

      const applyToMesh = (m: THREE.Mesh) => {
        if (m.material instanceof THREE.MeshStandardMaterial) {
          // Record initial pristine color if not already stored
          if ((m as any).baseColor === undefined) {
            (m as any).baseColor = m.material.color.getHex();
          }

          m.material.wireframe = wireframeMode;

          if (thermalMode) {
            m.material.color.setHex(colorHex);
            m.material.emissive.setHex(colorHex);
            m.material.emissiveIntensity = 0.55;
          } else if (comp.status === 'critical') {
            m.material.color.setHex(0xef4444);
            m.material.emissive.setHex(0x7f1d1d);
            m.material.emissiveIntensity = 0.6;
          } else if (comp.status === 'warning') {
            m.material.color.setHex(0xf59e0b);
            m.material.emissive.setHex(0x78350f);
            m.material.emissiveIntensity = 0.4;
          } else if (isSelected) {
            m.material.color.setHex(0x00f0ff);
            m.material.emissive.setHex(0x0e7490);
            m.material.emissiveIntensity = 0.35;
          } else {
            // Restore pristine default industrial material tone
            m.material.color.setHex((m as any).baseColor);
            m.material.emissive.setHex(0x000000);
            m.material.emissiveIntensity = 0.0;
          }
        }
      };

      if (meshOrGroup instanceof THREE.Mesh) {
        applyToMesh(meshOrGroup);
      } else if (meshOrGroup instanceof THREE.Group) {
        meshOrGroup.traverse((child) => {
          if (child instanceof THREE.Mesh) applyToMesh(child);
        });
      }
    });
  }, [components, selectedComponentId, thermalMode, wireframeMode]);

  return (
    <div className={`relative w-full h-full min-h-[420px] rounded-xl overflow-hidden bg-panel-900 border border-panel-750 shadow-panel select-none ${className}`}>
      {/* 3D Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Left Title & Status Indicator */}
      <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
        <div className="flex items-center gap-2 bg-panel-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-panel-750 shadow">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
            Digital Twin 3D View
          </span>
          <span className="text-[10px] bg-cyan-950 text-cyan-300 font-mono px-1.5 py-0.5 rounded border border-cyan-800">
            Three.js WebGL
          </span>
        </div>

        {/* Live Thermal Hotspot Tag */}
        <div className="flex items-center gap-2 bg-panel-950/70 backdrop-blur-md px-2.5 py-1 rounded border border-panel-750 text-[11px] text-slate-300 font-mono">
          <span className="text-slate-400">Lug Hotspot:</span>
          <span className={telemetry.hotspot_temperature_c > 55 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-medium'}>
            {telemetry.hotspot_temperature_c.toFixed(1)} °C
          </span>
          <span className="text-slate-400">| Incomer:</span>
          <span className="text-cyan-400">{telemetry.current.toFixed(2)} A</span>
        </div>
      </div>

      {/* Top Right 3D Controls Toolbar */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-panel-950/85 backdrop-blur-md p-1.5 rounded-lg border border-panel-750 shadow">
        {/* Toggle Door */}
        <button
          onClick={() => setDoorOpen(!doorOpen)}
          title={doorOpen ? 'Close Enclosure Door' : 'Open Enclosure Door'}
          className={`p-2 rounded-md text-xs font-medium transition-all ${
            doorOpen ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200 hover:bg-panel-800'
          }`}
        >
          {doorOpen ? <DoorOpen className="w-4 h-4" /> : <DoorClosed className="w-4 h-4" />}
        </button>

        {/* Toggle Thermal Inspection Mode */}
        <button
          onClick={() => setThermalMode(!thermalMode)}
          title="Toggle Thermal Gradient Mode"
          className={`p-2 rounded-md text-xs font-medium transition-all ${
            thermalMode ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-slate-200 hover:bg-panel-800'
          }`}
        >
          <Flame className="w-4 h-4" />
        </button>

        {/* Wireframe Mode */}
        <button
          onClick={() => setWireframeMode(!wireframeMode)}
          title="Toggle Wireframe CAD Mode"
          className={`p-2 rounded-md text-xs font-medium transition-all ${
            wireframeMode ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40' : 'text-slate-400 hover:text-slate-200 hover:bg-panel-800'
          }`}
        >
          <Layers className="w-4 h-4" />
        </button>

        {/* Front View */}
        <button
          onClick={handleFrontView}
          title="Orthogonal Front View"
          className="p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-panel-800 transition-all"
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* Reset Camera */}
        <button
          onClick={handleResetCamera}
          title="Reset Camera View"
          className="p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-panel-800 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Hovered Component Floating Tooltip Badge */}
      {hoveredComponent && (
        <div className="absolute bottom-14 left-4 bg-panel-950/90 backdrop-blur-md px-3 py-2 rounded-lg border border-cyan-500/50 shadow-glow-cyan pointer-events-none transition-all">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              hoveredComponent.status === 'critical' ? 'bg-rose-500' :
              hoveredComponent.status === 'warning' ? 'bg-amber-500' : 'bg-emerald-400'
            }`} />
            <span className="text-xs font-bold text-slate-100">{hoveredComponent.name}</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Rating: <span className="text-slate-300">{hoveredComponent.rating}</span>
          </div>
          <div className="text-[10px] text-cyan-400 mt-1 font-mono">
            Click to inspect telemetry & diagnostic details
          </div>
        </div>
      )}

      {/* Thermal Gradient Legend when Thermal mode is active */}
      {thermalMode && (
        <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-panel-950/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-panel-750 text-xs">
          <span className="text-[11px] text-slate-400 font-mono">25°C</span>
          <div className="w-28 h-2.5 rounded bg-gradient-to-r from-blue-600 via-amber-400 to-red-600" />
          <span className="text-[11px] text-slate-400 font-mono">80°C</span>
        </div>
      )}

      {/* Bottom Right Interaction Hint */}
      <div className="absolute bottom-3 right-3 text-[11px] text-slate-400 bg-panel-950/75 backdrop-blur-sm px-2.5 py-1 rounded border border-panel-750/60 pointer-events-none font-mono">
        Orbit: Left Click Drag | Pan: Right Click | Zoom: Scroll
      </div>
    </div>
  );
};
