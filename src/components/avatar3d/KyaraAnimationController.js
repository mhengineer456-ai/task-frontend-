/**
 * KyaraAnimationController
 * 
 * Centralized 10-state procedural and skeletal animation controller for Kyara 3D avatar.
 * Manages:
 * 1. State machine (IDLE, LISTENING, THINKING, SPEAKING, HAPPY, SAD, CONFUSED, EXPLAINING, INTERRUPTED, ERROR)
 * 2. Organic procedural breathing & idle micro-sway
 * 3. Natural random eye blinking system
 * 4. Conversational head gestures & gaze tracking
 * 5. Arm & hand communicative poses
 * 6. Smooth slerp/lerp transitions between animation states
 */

export const AVATAR_STATES = {
  IDLE: 'IDLE',
  LISTENING: 'LISTENING',
  THINKING: 'THINKING',
  SPEAKING: 'SPEAKING',
  HAPPY: 'HAPPY',
  SAD: 'SAD',
  CONFUSED: 'CONFUSED',
  EXPLAINING: 'EXPLAINING',
  INTERRUPTED: 'INTERRUPTED',
  ERROR: 'ERROR'
};

export class KyaraAnimationController {
  constructor(characterRig, lipSyncEngine) {
    this.rig = characterRig; // Object containing bones/meshes: { head, neck, spine, leftArm, rightArm, eyes, morphs }
    this.lipSync = lipSyncEngine;

    this.currentState = AVATAR_STATES.IDLE;
    this.previousState = AVATAR_STATES.IDLE;
    this.stateTransitionProgress = 1.0;
    this.transitionDuration = 0.45; // seconds

    // Breathing parameters
    this.breathingClock = 0;
    this.breathingRate = 0.95; // cycles per second
    this.breathingAmplitude = 0.025;

    // Blinking parameters
    this.nextBlinkTime = performance.now() + 3500;
    this.isBlinking = false;
    this.blinkDuration = 150; // ms
    this.blinkStartTime = 0;
    this.blinkWeight = 0;

    // Gaze tracking
    this.targetGaze = { x: 0, y: 0 };
    this.currentGaze = { x: 0, y: 0 };
    this.gazeSpeed = 5.0;

    // Conversational gesture clocks
    this.gestureClock = 0;
    this.gesturePhase = 0;

    // Bone rotation targets for smooth blending
    this.targets = {
      headRotX: 0,
      headRotY: 0,
      headRotZ: 0,
      neckRotX: 0,
      neckRotY: 0,
      spineRotX: 0,
      spineRotY: 0,
      leftArmRotX: 0.18,
      leftArmRotZ: 0.22,
      rightArmRotX: 0.18,
      rightArmRotZ: -0.22,
      leftForeArmRotX: 0.42,
      leftForeArmRotY: 0.32,
      leftForeArmRotZ: 0.12,
      rightForeArmRotX: 0.42,
      rightForeArmRotY: -0.32,
      rightForeArmRotZ: -0.12,
      smileWeight: 0,
      browUpWeight: 0
    };

    // Current blended values
    this.current = { ...this.targets };
  }

  /**
   * Set animation state with smooth transition
   */
  setState(newState) {
    if (this.currentState === newState) return;
    this.previousState = this.currentState;
    this.currentState = newState;
    this.stateTransitionProgress = 0.0;

    if (newState === AVATAR_STATES.INTERRUPTED) {
      if (this.lipSync) this.lipSync.resetToRest();
      setTimeout(() => this.setState(AVATAR_STATES.LISTENING), 400);
    }
  }

  /**
   * Update gaze direction based on mouse/user position (-1 to 1 normalized)
   */
  setGaze(normalizedX, normalizedY) {
    this.targetGaze.x = Math.max(-0.6, Math.min(0.6, normalizedX));
    this.targetGaze.y = Math.max(-0.4, Math.min(0.4, normalizedY));
  }

  /**
   * Calculate targets according to the current state
   */
  computeStateTargets(now, dt) {
    this.breathingClock += dt * this.breathingRate;
    const breathOffset = Math.sin(this.breathingClock * Math.PI * 2) * this.breathingAmplitude;

    // Natural subtle micro-sway
    const swayX = Math.sin(this.breathingClock * 1.3) * 0.012;
    const swayY = Math.cos(this.breathingClock * 0.8) * 0.008;

    switch (this.currentState) {
      case AVATAR_STATES.IDLE:
        this.targets.headRotX = breathOffset * 0.5 + swayY;
        this.targets.headRotY = this.currentGaze.x * 0.25;
        this.targets.headRotZ = swayX;
        this.targets.neckRotX = breathOffset * 0.3;
        this.targets.neckRotY = this.currentGaze.x * 0.15;
        this.targets.spineRotX = breathOffset * 0.4;
        this.targets.leftArmRotX = 0.05;
        this.targets.leftArmRotZ = 0.12;
        this.targets.rightArmRotX = 0.05;
        this.targets.rightArmRotZ = -0.12;
        this.targets.smileWeight = 0.15;
        this.targets.browUpWeight = 0.0;
        break;

      case AVATAR_STATES.LISTENING:
        // Leaning slightly forward, attentive tilt
        this.targets.headRotX = 0.08 + breathOffset * 0.3;
        this.targets.headRotY = this.currentGaze.x * 0.35;
        this.targets.headRotZ = 0.06; // slight curious tilt
        this.targets.neckRotX = 0.04;
        this.targets.spineRotX = 0.05;
        this.targets.leftArmRotX = 0.08;
        this.targets.leftArmRotZ = 0.14;
        this.targets.rightArmRotX = 0.08;
        this.targets.rightArmRotZ = -0.14;
        this.targets.smileWeight = 0.25;
        this.targets.browUpWeight = 0.15;
        break;

      case AVATAR_STATES.THINKING:
        // Tilting head sideways, hand resting near chin
        this.targets.headRotX = -0.08 + breathOffset * 0.3;
        this.targets.headRotY = -0.16;
        this.targets.headRotZ = -0.12;
        this.targets.neckRotX = -0.04;
        this.targets.spineRotX = 0.02;

        this.targets.leftArmRotX = 0.08;
        this.targets.leftArmRotZ = 0.12;
        this.targets.rightArmRotX = 0.48;
        this.targets.rightArmRotZ = -0.12;
        this.targets.leftForeArmRotX = 0.35;
        this.targets.leftForeArmRotY = 0.20;
        this.targets.rightForeArmRotX = 0.95;
        this.targets.rightForeArmRotY = -0.45;

        this.targets.smileWeight = 0.05;
        this.targets.browUpWeight = 0.50;
        break;

      case AVATAR_STATES.SPEAKING:
      case AVATAR_STATES.EXPLAINING:
        this.gestureClock += dt * 3.4;
        const nod = Math.sin(this.gestureClock * 1.5) * 0.055;
        const gestureL = Math.sin(this.gestureClock * 0.9) * 0.24;
        const gestureR = Math.cos(this.gestureClock * 0.9) * 0.28;

        this.targets.headRotX = nod + breathOffset * 0.5;
        this.targets.headRotY = this.currentGaze.x * 0.35 + Math.sin(this.gestureClock * 0.6) * 0.06;
        this.targets.headRotZ = Math.sin(this.gestureClock * 0.7) * 0.04;
        this.targets.neckRotX = nod * 0.4;
        this.targets.spineRotX = 0.04 + breathOffset * 0.3;

        // Expressive open hand & forearm gestures
        this.targets.leftArmRotX = 0.24 + gestureL;
        this.targets.leftArmRotZ = 0.26 + Math.abs(gestureL) * 0.15;
        this.targets.rightArmRotX = 0.30 + gestureR;
        this.targets.rightArmRotZ = -0.26 - Math.abs(gestureR) * 0.15;

        // Articulated forearms and hands moving dynamically
        this.targets.leftForeArmRotX = 0.55 + Math.sin(this.gestureClock * 1.4) * 0.35;
        this.targets.leftForeArmRotY = 0.30 + Math.cos(this.gestureClock * 0.9) * 0.25;
        this.targets.rightForeArmRotX = 0.55 + Math.cos(this.gestureClock * 1.4) * 0.35;
        this.targets.rightForeArmRotY = -0.30 - Math.sin(this.gestureClock * 0.9) * 0.25;

        this.targets.smileWeight = 0.40;
        this.targets.browUpWeight = 0.22;
        break;

      case AVATAR_STATES.HAPPY:
        this.gestureClock += dt * 2.5;
        this.targets.headRotX = -0.03 + Math.sin(this.gestureClock) * 0.03;
        this.targets.headRotY = this.currentGaze.x * 0.25;
        this.targets.headRotZ = Math.sin(this.gestureClock * 0.5) * 0.03;
        this.targets.neckRotX = -0.02;
        this.targets.spineRotX = -0.02;

        // Welcoming open arms and bright smile
        this.targets.leftArmRotX = 0.20 + Math.sin(this.gestureClock) * 0.1;
        this.targets.leftArmRotZ = 0.28;
        this.targets.rightArmRotX = 0.20 + Math.sin(this.gestureClock) * 0.1;
        this.targets.rightArmRotZ = -0.28;
        this.targets.leftForeArmRotX = 0.45;
        this.targets.leftForeArmRotY = 0.25;
        this.targets.rightForeArmRotX = 0.45;
        this.targets.rightForeArmRotY = -0.25;

        this.targets.smileWeight = 0.92;
        this.targets.browUpWeight = 0.30;
        break;

      case AVATAR_STATES.CONFUSED:
      case 'EMPATHETIC':
      case 'CONCERNED':
        // Compassionate, warm tilt and hand-to-chest posture
        this.targets.headRotX = 0.04 + breathOffset * 0.4;
        this.targets.headRotY = 0.08;
        this.targets.headRotZ = 0.06;
        this.targets.neckRotX = 0.03;
        this.targets.spineRotX = 0.03;

        // Right hand placed near heart/chest (empathy)
        this.targets.leftArmRotX = 0.12;
        this.targets.leftArmRotZ = 0.15;
        this.targets.rightArmRotX = 0.46;
        this.targets.rightArmRotZ = -0.15;
        this.targets.leftForeArmRotX = 0.40;
        this.targets.leftForeArmRotY = 0.20;
        this.targets.rightForeArmRotX = 0.85;
        this.targets.rightForeArmRotY = -0.55;

        this.targets.smileWeight = 0.30;
        this.targets.browUpWeight = 0.35;
        break;

      case AVATAR_STATES.SAD:
        this.targets.headRotX = 0.14;
        this.targets.headRotY = 0.0;
        this.targets.headRotZ = 0.02;
        this.targets.neckRotX = 0.08;
        this.targets.spineRotX = 0.08;
        this.targets.leftArmRotX = 0.02;
        this.targets.leftArmRotZ = 0.08;
        this.targets.rightArmRotX = 0.02;
        this.targets.rightArmRotZ = -0.08;
        this.targets.smileWeight = 0.0;
        this.targets.browUpWeight = -0.2;
        break;

      case AVATAR_STATES.ERROR:
      case AVATAR_STATES.INTERRUPTED:
      default:
        this.targets.headRotX = 0.02;
        this.targets.headRotY = 0.0;
        this.targets.headRotZ = 0.0;
        this.targets.neckRotX = 0.0;
        this.targets.spineRotX = 0.0;
        this.targets.leftArmRotX = 0.05;
        this.targets.leftArmRotZ = 0.1;
        this.targets.rightArmRotX = 0.05;
        this.targets.rightArmRotZ = -0.1;
        this.targets.smileWeight = 0.1;
        this.targets.browUpWeight = 0.0;
        break;
    }
  }

  /**
   * Main update tick called inside requestAnimationFrame
   */
  update(delta) {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const now = performance.now();

    // 1. Natural blinking clock
    if (!this.isBlinking && now >= this.nextBlinkTime) {
      this.isBlinking = true;
      this.blinkStartTime = now;
      this.nextBlinkTime = now + (3200 + Math.random() * 2600); // Blink every 3.2 - 5.8s
    }

    if (this.isBlinking) {
      const elapsed = now - this.blinkStartTime;
      const progress = elapsed / this.blinkDuration;
      if (progress >= 1.0) {
        this.isBlinking = false;
        this.blinkWeight = 0;
      } else {
        // Bell curve closing and opening
        this.blinkWeight = Math.sin(progress * Math.PI);
      }
    }

    // 2. Smooth gaze lerping
    const gazeLerp = 1.0 - Math.exp(-this.gazeSpeed * dt);
    this.currentGaze.x += (this.targetGaze.x - this.currentGaze.x) * gazeLerp;
    this.currentGaze.y += (this.targetGaze.y - this.currentGaze.y) * gazeLerp;

    // 3. Compute targets for current animation state
    this.computeStateTargets(now, dt);

    // 4. Smooth blend toward target values (lerp damping)
    const blendSpeed = 8.5;
    const blendRate = 1.0 - Math.exp(-blendSpeed * dt);
    for (const key in this.targets) {
      this.current[key] += (this.targets[key] - this.current[key]) * blendRate;
    }

    // 5. Apply rotations and positions to Rig Bones & Meshes
    if (this.rig) {
      this.applyToRig();
    }
  }

  /**
   * Apply calculated rotations to character rig nodes
   */
  applyToRig() {
    const { rig, current, blinkWeight } = this;

    // Head
    if (rig.head) {
      rig.head.rotation.x = current.headRotX;
      rig.head.rotation.y = current.headRotY;
      rig.head.rotation.z = current.headRotZ;
    }

    // Neck
    if (rig.neck) {
      rig.neck.rotation.x = current.neckRotX;
      rig.neck.rotation.y = current.neckRotY;
    }

    // Spine
    if (rig.spine) {
      rig.spine.rotation.x = current.spineRotX;
    }

    // Arms & Hands Clasped Posture (Reference Image 2)
    if (rig.leftArm) {
      rig.leftArm.rotation.x = current.leftArmRotX;
      rig.leftArm.rotation.z = current.leftArmRotZ;
    }
    if (rig.rightArm) {
      rig.rightArm.rotation.x = current.rightArmRotX;
      rig.rightArm.rotation.z = current.rightArmRotZ;
    }
    if (rig.leftForeArm) {
      rig.leftForeArm.rotation.x = current.leftForeArmRotX;
      rig.leftForeArm.rotation.y = current.leftForeArmRotY;
      rig.leftForeArm.rotation.z = current.leftForeArmRotZ;
    }
    if (rig.rightForeArm) {
      rig.rightForeArm.rotation.x = current.rightForeArmRotX;
      rig.rightForeArm.rotation.y = current.rightForeArmRotY;
      rig.rightForeArm.rotation.z = current.rightForeArmRotZ;
    }

    // Eyes
    if (rig.leftEye && rig.rightEye) {
      const eyeX = this.currentGaze.x * 0.22;
      const eyeY = this.currentGaze.y * 0.18;
      rig.leftEye.rotation.y = eyeX;
      rig.leftEye.rotation.x = eyeY;
      rig.rightEye.rotation.y = eyeX;
      rig.rightEye.rotation.x = eyeY;
    }

    // Morph Targets (Blink, Smile, Brows)
    if (rig.morphs) {
      if (typeof rig.morphs['eyeBlinkLeft'] === 'number') {
        rig.morphs['eyeBlinkLeft'] = blinkWeight;
      }
      if (typeof rig.morphs['eyeBlinkRight'] === 'number') {
        rig.morphs['eyeBlinkRight'] = blinkWeight;
      }
      if (typeof rig.morphs['mouthSmile'] === 'number') {
        rig.morphs['mouthSmile'] = current.smileWeight;
      }
      if (typeof rig.morphs['browInnerUp'] === 'number') {
        rig.morphs['browInnerUp'] = Math.max(0, current.browUpWeight);
      }
    }
  }
}

export default KyaraAnimationController;

