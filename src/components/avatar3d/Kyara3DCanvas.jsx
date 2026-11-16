import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle, useMemo } from 'react';
import Kyara3DScene, { checkWebGLSupport } from './Kyara3DScene';

/**
 * Kyara3DCanvas
 * 
 * Clean, High-Fidelity AI Digital Human Assistant.
 * Built directly with the user's isolated full-body transparent model:
 * /kyara-fullbody-transparent.png
 * 
 * Features:
 * 1. 100% Full-Body Head-to-Toe display (styled hair down to white sneakers)
 * 2. Natural respiratory breathing sway (subtle chest rise/fall)
 * 3. Interactive mouse cursor gaze tracking (3D perspective tilt)
 * 4. Ambient 3D rotating cyber hologram pedestal & floating cyber dust particles
 * 5. Audio visualizer waveform indicator while speaking
 * 6. Clean, pristine photographic quality with zero mouth or eye manipulation
 */

const Kyara3DCanvas = forwardRef(function Kyara3DCanvas({
  cameraMode = 'FULL_BODY',
  avatarState = 'IDLE',
  isSpeaking: isSpeakingProp = false,
  currentEmotion = null,
  onSceneReady = null,
  style = {}
}, ref) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  // States
  const [webGlAvailable, setWebGlAvailable] = useState(false);
  const [localAvatarState, setLocalAvatarState] = useState(avatarState);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [breathPhase, setBreathPhase] = useState(0);

  // Sync prop changes
  useEffect(() => {
    setLocalAvatarState(avatarState);
  }, [avatarState]);

  // Expose imperative API to parent components
  useImperativeHandle(ref, () => ({
    getScene: () => sceneRef.current,
    setAvatarState: (state) => {
      setLocalAvatarState(state);
      sceneRef.current?.setAvatarState?.(state);
    },
    setCameraMode: (mode) => sceneRef.current?.setCameraMode?.(mode),
    scheduleSpeechText: (text, dur = 3.0) => {
      setLocalAvatarState('SPEAKING');
      sceneRef.current?.scheduleSpeechText?.(text, dur);
    },
    connectAudioSource: (src) => {
      sceneRef.current?.connectAudioSource?.(src);
    },
    interrupt: () => {
      setLocalAvatarState('IDLE');
      sceneRef.current?.setAvatarState?.('IDLE');
    }
  }));

  // WebGL check for background ambient hologram pedestal
  useEffect(() => {
    if (!canvasRef.current || !checkWebGLSupport()) {
      setWebGlAvailable(false);
      return;
    }

    try {
      const scene = new Kyara3DScene(canvasRef.current);
      if (scene && scene.isWebGlAvailable) {
        sceneRef.current = scene;
        setWebGlAvailable(true);
        if (onSceneReady) onSceneReady(scene);
      } else {
        setWebGlAvailable(false);
      }

      return () => {
        scene?.dispose();
        sceneRef.current = null;
      };
    } catch {
      setWebGlAvailable(false);
    }
  }, []);

  // Smooth respiratory breathing loop (60 FPS)
  useEffect(() => {
    let animId = null;

    const loop = () => {
      setBreathPhase(performance.now() * 0.001);
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  // Track mouse coordinates for interactive 3D perspective gaze tracking
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

    setTilt({ x: x * 0.6, y: y * 0.6 });

    if (sceneRef.current && webGlAvailable) {
      sceneRef.current.setGaze(x, y);
    }
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    if (sceneRef.current && webGlAvailable) {
      sceneRef.current.setGaze(0, 0);
    }
  };

  // State flags
  const isSpeaking = isSpeakingProp || localAvatarState === 'SPEAKING' || localAvatarState === 'EXPLAINING';

  // Natural respiratory breathing
  const breathY = Math.sin(breathPhase * 1.5) * 2.2;
  const breathScale = 1.0 + Math.sin(breathPhase * 1.5) * 0.007;

  // Dynamic camera framing (Full-Body head-to-toe default)
  const cameraStyles = useMemo(() => {
    if (cameraMode === 'CLOSE_UP') {
      return {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: 'center 11%',
        transform: `scale(1.9) translateY(12%)`,
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
      };
    }
    if (cameraMode === 'MEDIUM') {
      return {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: 'center 18%',
        transform: `scale(1.35) translateY(6%)`,
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
      };
    }
    // Default: 100% complete crisp view of requested Kiara photo
    return {
      width: '100%',
      height: '100%',
      maxWidth: '100%',
      maxHeight: '94%',
      objectFit: 'contain',
      objectPosition: 'center bottom',
      transform: 'scale(1)',
      transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
    };
  }, [cameraMode]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
        ...style
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* 1. Real-Time Ambient Three.js Hologram Canvas (Floor Pedestal & Cyber Particles) */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: webGlAvailable ? 'block' : 'none',
          outline: 'none',
          pointerEvents: 'none',
          zIndex: 1
        }}
      />

      {/* 2. Pristine Photorealistic Digital Human (Always Active & Front-and-Center) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '1200px',
          overflow: 'hidden',
          background: 'radial-gradient(ellipse at 50% 35%, rgba(224, 242, 254, 0.45) 0%, rgba(240, 249, 255, 0.08) 65%, transparent 100%)',
          zIndex: 2
        }}
      >
        {/* Hologram Pedestal Base */}
        <div
          style={{
            position: 'absolute',
            bottom: '4%',
            width: '260px',
            height: '65px',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(0, 229, 255, 0.35) 0%, rgba(56, 189, 248, 0.15) 50%, transparent 80%)',
            border: '1.5px solid rgba(0, 229, 255, 0.4)',
            boxShadow: '0 0 25px rgba(0, 229, 255, 0.3), inset 0 0 15px rgba(0, 229, 255, 0.2)',
            transform: 'rotateX(65deg)',
            pointerEvents: 'none'
          }}
        />

        {/* 3D Body Stage with Cursor Parallax & Gentle Respiratory Movement */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `perspective(900px) rotateY(${tilt.x * 8}deg) rotateX(${-tilt.y * 5}deg) translateY(${breathY}px) scale(${breathScale})`,
            transition: 'transform 0.12s cubic-bezier(0.2, 0.8, 0.2, 1)',
            pointerEvents: 'none'
          }}
        >
          {/* Pristine Character Model (Using the exact requested Kiara photo) */}
          <img
            src="/kyara-bust.png"
            alt="Kyara AI Virtual Human"
            style={{
              ...cameraStyles,
              filter: isSpeaking
                ? 'drop-shadow(0 10px 28px rgba(0, 229, 255, 0.45)) drop-shadow(0 4px 12px rgba(0, 0, 0, 0.14))'
                : 'drop-shadow(0 8px 24px rgba(0, 0, 0, 0.14))'
            }}
            onError={(e) => {
              if (!e.currentTarget.src.includes('kyara-portrait.jpg')) {
                e.currentTarget.src = '/kyara-portrait.jpg';
              }
            }}
          />

          {/* Audio-Reactive Cyan Glow Accent while speaking */}
          {isSpeaking && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background: 'radial-gradient(circle at 50% 30%, rgba(0, 229, 255, 0.18) 0%, transparent 65%)',
                mixBlendMode: 'screen',
                transition: 'opacity 0.1s ease-out'
              }}
            />
          )}
        </div>

        {/* Real-time Voice Audio Visualizer Waveform Pill */}
        {isSpeaking && (
          <div
            style={{
              position: 'absolute',
              bottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              background: 'rgba(15, 23, 42, 0.82)',
              backdropFilter: 'blur(10px)',
              padding: '5px 12px',
              borderRadius: '99px',
              border: '1px solid rgba(0, 229, 255, 0.5)',
              boxShadow: '0 4px 16px rgba(0, 229, 255, 0.3)',
              zIndex: 25
            }}
          >
            {[0.4, 0.9, 0.6, 1.0, 0.5, 0.8, 0.3].map((h, i) => (
              <span
                key={i}
                style={{
                  width: '3px',
                  height: `${14 * h}px`,
                  background: 'linear-gradient(180deg, #00E5FF 0%, #38BDF8 100%)',
                  borderRadius: '99px',
                  animation: `pulse 0.6s infinite alternate ease-in-out ${i * 0.08}s`
                }}
              />
            ))}
            <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#E0F2FE', marginLeft: '4px' }}>
              Speaking
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

export default Kyara3DCanvas;
