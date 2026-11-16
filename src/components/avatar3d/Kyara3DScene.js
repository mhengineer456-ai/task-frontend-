import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import KyaraModelLoader from './KyaraModelLoader';
import KyaraAnimationController, { AVATAR_STATES } from './KyaraAnimationController';
import KyaraLipSyncEngine from './KyaraLipSyncEngine';

/**
 * Kyara3DScene
 * 
 * Complete Three.js 3D Virtual Human Stage & Rendering Engine.
 * Features:
 * - Real-time full-body 3D rendering with WebGLRenderer
 * - Studio cinematic lighting (Key, Fill, Cyber Rim backlight)
 * - Hologram pedestal with glowing concentric rings & floating cyber particles
 * - Responsive camera controls with Full-Body, Medium, and Close-Up presets
 * - Integration of Animation State Machine & Viseme Lip-Sync
 * - Resource cleanup and WebGL context-loss recovery
 */

export const CAMERA_PRESETS = {
  FULL_BODY: { x: 0, y: 0.95, z: 2.80, targetY: 0.88 },
  MEDIUM:    { x: 0, y: 1.35, z: 1.55, targetY: 1.25 },
  CLOSE_UP:  { x: 0, y: 1.50, z: 0.85, targetY: 1.45 }
};

/**
 * Foolproof WebGL support detection on an isolated dummy canvas
 */
export function checkWebGLSupport() {
  if (typeof window === 'undefined') return false;
  try {
    const dummy = document.createElement('canvas');
    const gl = dummy.getContext('webgl2') || dummy.getContext('webgl') || dummy.getContext('experimental-webgl');
    return !!(window.WebGLRenderingContext && gl);
  } catch {
    return false;
  }
}

export class Kyara3DScene {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.options = options;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;

    this.modelLoader = new KyaraModelLoader();
    this.lipSync = new KyaraLipSyncEngine();
    this.animController = null;

    this.characterGroup = null;
    this.characterRig = null;
    this.pedestalGroup = null;
    this.particles = null;

    this.cameraTarget = new THREE.Vector3(0, 0.88, 0);
    this.targetCameraPos = new THREE.Vector3(0, 0.95, 2.80);
    this.cameraMode = 'FULL_BODY'; // 'FULL_BODY' | 'MEDIUM' | 'CLOSE_UP'

    this.lastTime = performance.now() * 0.001;
    this.animationFrameId = null;
    this.isDisposed = false;
    this.isSpeaking = false;
    this.isWebGlAvailable = true;

    this.render = this.render.bind(this);
    this.handleResize = this.handleResize.bind(this);

    this.init();
  }

  init() {
    if (!this.canvas || !checkWebGLSupport()) {
      this.isWebGlAvailable = false;
      return;
    }

    try {
      const width = Math.max(this.canvas.clientWidth || 0, 320);
      const height = Math.max(this.canvas.clientHeight || 0, 240);

      // 1. Scene
      this.scene = new THREE.Scene();
      this.scene.background = null; // transparent canvas so UI background shines through

      // 2. Camera
      this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
      const preset = CAMERA_PRESETS[this.cameraMode] || CAMERA_PRESETS.FULL_BODY;
      this.camera.position.set(preset.x, preset.y, preset.z);
      this.targetCameraPos.set(preset.x, preset.y, preset.z);
      this.cameraTarget.set(0, preset.targetY, 0);
      this.camera.lookAt(this.cameraTarget);

      // 3. WebGLRenderer with resilient context acquisition
      let renderer = null;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'default'
        });
      } catch (e1) {
        try {
          renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: false,
            powerPreference: 'default'
          });
        } catch (e2) {
          console.info('[Kyara3DScene] WebGL renderer handled gracefully:', e2);
          this.isWebGlAvailable = false;
          return;
        }
      }

      if (!renderer || !renderer.capabilities) {
        this.isWebGlAvailable = false;
        return;
      }

      this.renderer = renderer;
      this.renderer.setSize(width, height, false);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;

      // 4. OrbitControls
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.target.copy(this.cameraTarget);
      this.controls.minDistance = 0.6;
      this.controls.maxDistance = 4.2;
      this.controls.maxPolarAngle = Math.PI / 2 + 0.05; // don't go below floor
      this.controls.minPolarAngle = Math.PI / 6;

      // 5. Lighting
      this.setupLighting();

      // 6. Hologram Pedestal & Cyber Particles
      this.setupPedestal();

      // 7. Load 3D Model
      this.loadCharacter();

      // 8. Event Listeners
      window.addEventListener('resize', this.handleResize);

      // 9. Start Render Loop
      this.render();
      this.isWebGlAvailable = true;
    } catch (globalInitErr) {
      console.warn('[Kyara3DScene] WebGL initialization handled gracefully:', globalInitErr);
      this.isWebGlAvailable = false;
    }
  }

  animate() {
    this.render();
  }

  setupLighting() {
    // Soft Ambient Light with cool tech tint
    const ambient = new THREE.AmbientLight(0x8AB4F8, 0.75);
    this.scene.add(ambient);

    // Key Directional Light (Warm White Sunlight angle)
    const keyLight = new THREE.DirectionalLight(0xFFFFFF, 1.85);
    keyLight.position.set(1.5, 3.0, 2.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 10;
    keyLight.shadow.bias = -0.001;
    this.scene.add(keyLight);

    // Fill Light (Soft Blue from left)
    const fillLight = new THREE.DirectionalLight(0xA0C4FF, 0.65);
    fillLight.position.set(-2.0, 1.5, 1.5);
    this.scene.add(fillLight);

    // Signature Cyber Rim Backlight (Cyan Neon from behind)
    const rimLight = new THREE.DirectionalLight(0x00E5FF, 2.8);
    rimLight.position.set(0, 2.2, -2.0);
    this.scene.add(rimLight);

    // Subtle Ground Upward Glow (Cyan Pedestal Light)
    const groundPoint = new THREE.PointLight(0x00E5FF, 1.4, 3.5);
    groundPoint.position.set(0, 0.05, 0);
    this.scene.add(groundPoint);
  }

  setupPedestal() {
    this.pedestalGroup = new THREE.Group();
    this.pedestalGroup.name = 'Cyber_Pedestal';
    this.scene.add(this.pedestalGroup);

    // Hologram Concentric Discs
    const discGeom1 = new THREE.RingGeometry(0.02, 0.65, 48);
    discGeom1.rotateX(-Math.PI / 2);
    const discMat1 = new THREE.MeshBasicMaterial({
      color: 0x00D9F5,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const disc1 = new THREE.Mesh(discGeom1, discMat1);
    disc1.position.y = 0.002;
    this.pedestalGroup.add(disc1);

    const discGeom2 = new THREE.RingGeometry(0.72, 0.78, 48);
    discGeom2.rotateX(-Math.PI / 2);
    const discMat2 = new THREE.MeshBasicMaterial({
      color: 0x3B82F6,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const disc2 = new THREE.Mesh(discGeom2, discMat2);
    disc2.position.y = 0.003;
    this.pedestalGroup.add(disc2);

    // Shadow Receiver Ground Disc
    const groundGeom = new THREE.CircleGeometry(0.85, 32);
    groundGeom.rotateX(-Math.PI / 2);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.25 });
    const groundMesh = new THREE.Mesh(groundGeom, groundMat);
    groundMesh.receiveShadow = true;
    groundMesh.position.y = 0.001;
    this.pedestalGroup.add(groundMesh);

    // Floating Cyber Dust Particles
    const particleCount = 75;
    const particleGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 1.6;
      positions[i * 3 + 1] = Math.random() * 2.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
    }
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x38BDF8,
      size: 0.022,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    });
    this.particles = new THREE.Points(particleGeom, particleMat);
    this.scene.add(this.particles);
  }

  async loadCharacter() {
    // Character mesh in Three.js background canvas is completely removed per user request:
    // ("please remove my background avtar greyish")
    // The background Three.js stage strictly renders the glowing cyber hologram pedestal and ambient dust particles,
    // while the photorealistic full-body digital human Kyara is rendered cleanly in the foreground.
    this.characterGroup = null;
    this.characterRig = null;
  }

  setCameraMode(mode = 'MEDIUM') {
    this.cameraMode = mode;
    const preset = CAMERA_PRESETS[mode] || CAMERA_PRESETS.MEDIUM;
    this.targetCameraPos.set(preset.x, preset.y, preset.z);
    this.cameraTarget.set(0, preset.targetY, 0);
  }

  setAvatarState(state) {
    if (this.animController) {
      this.animController.setState(state);
    }
    this.isSpeaking = (state === AVATAR_STATES.SPEAKING || state === AVATAR_STATES.EXPLAINING);
  }

  setGaze(normalizedX, normalizedY) {
    if (this.animController) {
      this.animController.setGaze(normalizedX, normalizedY);
    }
  }

  connectAudioSource(audioElementOrStream) {
    if (this.lipSync) {
      this.lipSync.connectAudioSource(audioElementOrStream);
    }
  }

  scheduleSpeechText(text, duration = 3.0) {
    if (this.lipSync) {
      this.lipSync.scheduleVisemesFromText(text, duration);
    }
    this.setAvatarState(AVATAR_STATES.SPEAKING);
  }

  handleResize() {
    if (!this.canvas || this.isDisposed || !this.camera || !this.renderer) return;
    const width = Math.max(this.canvas.clientWidth || 0, 320);
    const height = Math.max(this.canvas.clientHeight || 0, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  render() {
    if (this.isDisposed || !this.renderer || !this.scene || !this.camera) return;
    this.animationFrameId = requestAnimationFrame(this.render);

    const now = performance.now() * 0.001;
    const delta = Math.min(now - (this.lastTime || now), 0.1);
    this.lastTime = now;

    // 1. Smooth Camera Transition (Lerp towards target camera pose)
    const cameraSpeed = 4.5 * delta;
    this.camera.position.lerp(this.targetCameraPos, cameraSpeed);
    this.controls.target.lerp(this.cameraTarget, cameraSpeed);
    this.controls.update();

    // 2. Update Lip-Sync Engine
    if (this.lipSync && this.characterRig) {
      const morphMap = this.characterRig.morphs;
      const visemes = this.lipSync.update(delta, this.isSpeaking, morphMap);

      // Procedural Jaw Opening backup
      if (this.characterRig.jaw) {
        this.characterRig.jaw.rotation.x = visemes.jaw * 0.35;
      }
    }

    // 3. Update Animation State Machine
    if (this.animController) {
      this.animController.update(delta);
    }

    // 4. Pedestal Rotation & Particle Drift
    if (this.pedestalGroup) {
      this.pedestalGroup.rotation.y += delta * 0.15;
    }
    if (this.particles) {
      const pos = this.particles.geometry.attributes.position.array;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += delta * 0.15;
        if (pos[i] > 2.2) pos[i] = 0; // wrap around
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    // 5. Render Three.js Scene
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.isDisposed = true;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    window.removeEventListener('resize', this.handleResize);

    if (this.controls) {
      try {
        this.controls.dispose();
      } catch {}
      this.controls = null;
    }
    if (this.renderer) {
      try {
        this.renderer.dispose();
      } catch {}
      this.renderer = null;
    }
  }
}

export default Kyara3DScene;

