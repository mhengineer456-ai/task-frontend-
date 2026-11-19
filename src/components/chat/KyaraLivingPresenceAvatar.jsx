import React from 'react';
import { Sparkles } from 'lucide-react';

export default function KyaraLivingPresenceAvatar({
  src = '/kyara-bust.png',
  size = 96,
  title = 'Kyara AI Assistant',
  subtitle = 'Main aapki factory ERP, lot status, stitching aur trims ki complete inquiry mein madad ke liye taiyar hoon.',
  showBadge = true,
  onAvatarClick = null
}) {
  const containerSize = Math.max(size + 60, 160);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        position: 'relative',
        userSelect: 'none',
        margin: '0 auto',
        padding: '8px 0 4px 0'
      }}
    >
      <style>{`
        @keyframes kyaraLivingFloat {
          0%, 100% {
            transform: translateY(0px) scale(1) rotate(0deg);
            filter: drop-shadow(0 10px 22px rgba(14, 165, 233, 0.28)) drop-shadow(0 4px 10px rgba(0,0,0,0.12));
          }
          50% {
            transform: translateY(-8px) scale(1.025) rotate(0.4deg);
            filter: drop-shadow(0 18px 32px rgba(99, 102, 241, 0.38)) drop-shadow(0 6px 14px rgba(0,0,0,0.15));
          }
        }

        @keyframes kyaraAuraBreathe {
          0%, 100% {
            opacity: 0.55;
            transform: scale(0.92);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.1);
          }
        }

        @keyframes kyaraRingExpand1 {
          0% {
            transform: scale(0.78);
            opacity: 0.85;
          }
          50% {
            opacity: 0.45;
          }
          100% {
            transform: scale(1.42);
            opacity: 0;
          }
        }

        @keyframes kyaraRingExpand2 {
          0% {
            transform: scale(0.78);
            opacity: 0.85;
          }
          50% {
            opacity: 0.45;
          }
          100% {
            transform: scale(1.42);
            opacity: 0;
          }
        }

        @keyframes kyaraOrbitCW {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes kyaraOrbitCCW {
          0% {
            transform: rotate(360deg);
          }
          100% {
            transform: rotate(0deg);
          }
        }

        @keyframes kyaraGroundShadow {
          0%, 100% {
            transform: scale(1);
            opacity: 0.7;
          }
          50% {
            transform: scale(0.82);
            opacity: 0.35;
          }
        }

        @keyframes kyaraBeaconPulse {
          0% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
          }
          70% {
            box-shadow: 0 0 0 7px rgba(16, 185, 129, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
          }
        }

        @keyframes kyaraWaveBar1 {
          0%, 100% { height: 4px; }
          50% { height: 11px; }
        }
        @keyframes kyaraWaveBar2 {
          0%, 100% { height: 10px; }
          50% { height: 5px; }
        }
        @keyframes kyaraWaveBar3 {
          0%, 100% { height: 6px; }
          50% { height: 13px; }
        }
        @keyframes kyaraWaveBar4 {
          0%, 100% { height: 12px; }
          50% { height: 4px; }
        }

        .kyara-interactive-hover:hover .kyara-avatar-img {
          transform: scale(1.05) translateY(-10px);
          filter: drop-shadow(0 20px 36px rgba(14, 165, 233, 0.5));
        }
      `}</style>

      {/* 3D Holographic Presence Stage */}
      <div
        className="kyara-interactive-hover"
        onClick={onAvatarClick}
        style={{
          position: 'relative',
          width: `${containerSize}px`,
          height: `${containerSize}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: onAvatarClick ? 'pointer' : 'default'
        }}
      >
        {/* Layer 1: Ambient Living Core Glow */}
        <div
          style={{
            position: 'absolute',
            width: `${size * 1.5}px`,
            height: `${size * 1.5}px`,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.32) 0%, rgba(99, 102, 241, 0.22) 42%, rgba(168, 85, 247, 0.12) 68%, transparent 75%)',
            filter: 'blur(10px)',
            animation: 'kyaraAuraBreathe 4s ease-in-out infinite',
            pointerEvents: 'none'
          }}
        />

        {/* Layer 2: Pulse Ripple Ring 1 (Cyan Energy Wave) */}
        <div
          style={{
            position: 'absolute',
            width: `${size * 1.25}px`,
            height: `${size * 1.25}px`,
            borderRadius: '50%',
            border: '1.5px solid rgba(56, 189, 248, 0.5)',
            boxShadow: '0 0 16px rgba(56, 189, 248, 0.35), inset 0 0 10px rgba(56, 189, 248, 0.2)',
            animation: 'kyaraRingExpand1 3.2s cubic-bezier(0.2, 0.8, 0.4, 1) infinite',
            pointerEvents: 'none'
          }}
        />

        {/* Layer 3: Pulse Ripple Ring 2 (Indigo Staggered Wave) */}
        <div
          style={{
            position: 'absolute',
            width: `${size * 1.25}px`,
            height: `${size * 1.25}px`,
            borderRadius: '50%',
            border: '1.5px solid rgba(129, 140, 248, 0.45)',
            boxShadow: '0 0 16px rgba(129, 140, 248, 0.3)',
            animation: 'kyaraRingExpand2 3.2s cubic-bezier(0.2, 0.8, 0.4, 1) infinite',
            animationDelay: '1.6s',
            pointerEvents: 'none'
          }}
        />

        {/* Layer 4: Orbital Particle Ring 1 (Tilted Clockwise Orbit) */}
        <div
          style={{
            position: 'absolute',
            width: `${size * 1.45}px`,
            height: `${size * 1.45}px`,
            borderRadius: '50%',
            border: '1px dashed rgba(56, 189, 248, 0.22)',
            transform: 'rotateX(68deg) rotateY(15deg)',
            animation: 'kyaraOrbitCW 9s linear infinite',
            pointerEvents: 'none'
          }}
        >
          {/* Glowing Stardust Particle A */}
          <div
            style={{
              position: 'absolute',
              top: '-4px',
              left: '50%',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#38BDF8',
              boxShadow: '0 0 10px #38BDF8, 0 0 18px #0284C7'
            }}
          />
        </div>

        {/* Layer 5: Orbital Particle Ring 2 (Opposite Orbit) */}
        <div
          style={{
            position: 'absolute',
            width: `${size * 1.35}px`,
            height: `${size * 1.35}px`,
            borderRadius: '50%',
            border: '1px dashed rgba(168, 85, 247, 0.2)',
            transform: 'rotateX(-62deg) rotateY(-25deg)',
            animation: 'kyaraOrbitCCW 12s linear infinite',
            pointerEvents: 'none'
          }}
        >
          {/* Glowing Stardust Particle B */}
          <div
            style={{
              position: 'absolute',
              bottom: '-4px',
              left: '40%',
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: '#C084FC',
              boxShadow: '0 0 10px #C084FC, 0 0 16px #9333EA'
            }}
          />
        </div>

        {/* Layer 6: Dynamic Optical Ground Shadow */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            width: `${size * 0.72}px`,
            height: '11px',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(15, 23, 42, 0.22) 0%, rgba(15, 23, 42, 0.08) 50%, transparent 80%)',
            animation: 'kyaraGroundShadow 4s ease-in-out infinite',
            pointerEvents: 'none'
          }}
        />

        {/* Layer 7: The Living Avatar Image */}
        <img
          src={src}
          alt="Kyara AI Assistant"
          className="kyara-avatar-img"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            objectFit: 'contain',
            background: 'transparent',
            position: 'relative',
            zIndex: 3,
            animation: 'kyaraLivingFloat 4s ease-in-out infinite',
            transition: 'transform 0.3s ease, filter 0.3s ease'
          }}
        />
      </div>

      {/* Layer 8: "Online & Listening" Glassmorphic Vitality Beacon */}
      {showBadge && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(240, 249, 255, 0.94) 100%)',
            border: '1px solid rgba(186, 230, 253, 0.85)',
            boxShadow: '0 4px 14px rgba(14, 165, 233, 0.12), 0 1px 3px rgba(0, 0, 0, 0.04)',
            backdropFilter: 'blur(8px)',
            borderRadius: '999px',
            padding: '4px 12px 4px 10px',
            marginTop: '2px',
            marginBottom: '10px'
          }}
        >
          {/* Active green beacon */}
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: '#10B981',
              display: 'inline-block',
              animation: 'kyaraBeaconPulse 2s infinite'
            }}
          />

          {/* Label */}
          <span
            style={{
              fontSize: '0.73rem',
              fontWeight: 800,
              letterSpacing: '0.2px',
              color: '#0369A1'
            }}
          >
            Online • Ready to Assist
          </span>

          {/* Active Soundwave Frequency Bars */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '14px', marginLeft: '2px' }}>
            <span
              style={{
                width: '2px',
                background: '#0284C7',
                borderRadius: '1px',
                animation: 'kyaraWaveBar1 1.2s ease-in-out infinite'
              }}
            />
            <span
              style={{
                width: '2px',
                background: '#38BDF8',
                borderRadius: '1px',
                animation: 'kyaraWaveBar2 1.2s ease-in-out infinite 0.2s'
              }}
            />
            <span
              style={{
                width: '2px',
                background: '#6366F1',
                borderRadius: '1px',
                animation: 'kyaraWaveBar3 1.2s ease-in-out infinite 0.4s'
              }}
            />
            <span
              style={{
                width: '2px',
                background: '#818CF8',
                borderRadius: '1px',
                animation: 'kyaraWaveBar4 1.2s ease-in-out infinite 0.1s'
              }}
            />
          </div>
        </div>
      )}

      {/* Typography: Title & Subtitle */}
      {title && (
        <h3
          style={{
            fontSize: '1.08rem',
            fontWeight: 800,
            color: '#0F172A',
            margin: '0 0 6px 0',
            letterSpacing: '-0.2px'
          }}
        >
          {title}
        </h3>
      )}

      {subtitle && (
        <p
          style={{
            fontSize: '0.8rem',
            color: '#64748B',
            maxWidth: '300px',
            margin: '0 auto 12px',
            lineHeight: 1.45,
            fontWeight: 500
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

