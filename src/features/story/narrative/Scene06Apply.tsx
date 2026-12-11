import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { useExperienceStore } from '../../../store/useExperienceStore';
import { useUIStore } from '../../../store/useUIStore';
import { useDeviceClass } from '../../../hooks/useDeviceClass';
import { soundManager } from '../../../lib/soundManager';
import { LiquidVortexCanvas } from '../3d/LiquidVortexCanvas';

/* ==============================================================
 * SCENE 06 — FINAL ENTRANCE / APPLY NOW (DOM NARRATIVE LAYER)
 * ==============================================================
 *
 * Primary Visual Authority: Supplied Reference Image
 *
 * Composition:
 * 1. Top Scene Identifier: 🔴 4.1 // THE ENTRANCE (red pill badge)
 * 2. Main Heading: ARE YOU READY TO / ENTER? (Massive 3D white typography)
 * 3. Supporting Message: YOU MADE IT THIS FAR.  NOW PLAY.
 * 4. Hero Portal CTA:
 *    - Large liquid-glass capsule with dark transparent core
 *    - Real-time procedural swirling crimson liquid vortex
 *    - Electric crimson plasma filaments arcing along the rim
 *    - Bold chrome metallic "APPLY NOW" typography + chevron circle button
 *    - Interactive hover & click energy responses (anchored, no jump)
 * 5. Platform Rim Inscription: PLAY ✦ PARTY ✦ PEOPLE ✦ PROGRESS
 * 6. Smooth horizontal entry from RIGHT (+100vw -> 0vw), settling cleanly
 *  */

const smoothstep = (min: number, max: number, value: number) => {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
};

/* ==============================================================
 * SCENE 06 APPLY COMPONENT
 * ==============================================================
 */
export function Scene06Apply() {
  const deviceClass = useDeviceClass();
  const isMobile = deviceClass === 'mobile';

  const activeSceneIndex = useExperienceStore((state) => state.activeSceneIndex);
  const p5 = useExperienceStore((state) => state.sceneProgresses[4] ?? 0);
  const p6 = useExperienceStore((state) => state.sceneProgresses[5] ?? 0);

  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  /* ============================================================
   * UNIFIED SCENE 05 -> SCENE 06 CONTINUOUS HANDOFF PROGRESS
   * ============================================================
   * Seamless mathematical bridge across the scene index boundary:
   * Scene 05 departure: p5 in [0.88, 1.00] -> handoffT in [0.0, 0.5]
   * Scene 06 arrival:   p6 in [0.00, 0.24] -> handoffT in [0.5, 1.0]
   */
  const { masterOpacity, translateX, translateY, scale, isInteractive } = useMemo(() => {
    let handoffT = 0;
    if (activeSceneIndex === 4) {
      if (p5 >= 0.88) {
        handoffT = 0.5 * ((p5 - 0.88) / 0.12);
      }
    } else if (activeSceneIndex === 5) {
      if (p6 <= 0.24) {
        handoffT = 0.5 + 0.5 * (p6 / 0.24);
      } else {
        handoffT = 1.0;
      }
    } else if (activeSceneIndex > 5) {
      handoffT = 1.0;
    }

    if (handoffT <= 0.08) {
      return {
        masterOpacity: 0,
        translateX: isMobile ? 18 : 26,
        translateY: isMobile ? 8 : 14,
        scale: 0.95,
        isInteractive: false,
      };
    }

    const easeHandoff = handoffT * handoffT * (3 - 2 * handoffT);
    const enterFactor = smoothstep(0.08, 1.0, easeHandoff);
    const opacityFactor = smoothstep(0.08, 0.70, easeHandoff);

    return {
      masterOpacity: Math.min(1, opacityFactor),
      translateX: (1 - enterFactor) * (isMobile ? 18 : 26),
      translateY: (1 - enterFactor) * (isMobile ? 8 : 14),
      scale: 0.95 + 0.05 * enterFactor,
      isInteractive: easeHandoff > 0.65,
    };
  }, [activeSceneIndex, p5, p6, isMobile]);

  const handleCtaClick = useCallback(() => {
    setIsClicked(true);
    soundManager.playCtaClick();
    setTimeout(() => setIsClicked(false), 500);

    useUIStore.getState().setActiveModal('apply');
    if (window.location.hash !== '#apply') {
      window.location.hash = 'apply';
    }
  }, []);

  const isHidden = masterOpacity <= 0.005;

  return (
    <div
      className="scene-layer scene-layer--06"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: isInteractive ? 'auto' : 'none',
        display: isHidden ? 'none' : 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        opacity: masterOpacity,
        overflow: 'hidden',
        zIndex: 26,
        transform: `translate3d(${translateX.toFixed(2)}vw, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
        willChange: isHidden ? 'auto' : 'transform, opacity',
      }}
    >
      {/* Centered Composition Container matching reference layout */}
      <div
        ref={containerRef}
        style={{
          width: '100%',
          maxWidth: 1380,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isMobile ? '14px' : 'clamp(14px, 2.4vh, 26px)',
          padding: isMobile ? '12px 14px 28px' : '16px 28px 36px',
        }}
      >
        {/* Scene Identifier */}
        <div
          className="scene-06-badge"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '9999px',
            background: 'rgba(255, 12, 0, 0.18)',
            border: '1px solid rgba(255, 20, 20, 0.35)',
            fontSize: isMobile ? '11px' : '12px',
            fontWeight: 700,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: '#ff3d3d',
            textShadow: '0 0 12px rgba(255, 10, 10, 0.4)',
          }}
        >
          <span style={{ fontSize: isMobile ? '10px' : '11px' }}>🔴</span>
          4.1 // THE ENTRANCE
        </div>

        {/* Main Heading — ARE YOU READY TO / ENTER? */}
        <h1
          className="scene-06-heading"
          style={{
            margin: 0,
            fontSize: isMobile ? 'clamp(28px, 8vw, 52px)' : 'clamp(48px, 5.5vw, 96px)',
            fontWeight: 900,
            lineHeight: 1.02,
            textAlign: 'center',
            letterSpacing: '-0.02em',
            color: '#ffffff',
            textShadow: '0 0 40px rgba(255, 20, 20, 0.35), 0 0 80px rgba(255, 10, 10, 0.18)',
            fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          }}
        >
          <span style={{ display: 'block' }}>ARE YOU READY TO</span>
          <span style={{ display: 'block', color: '#ff1414', textShadow: '0 0 60px rgba(255, 20, 20, 0.55)' }}>ENTER?</span>
        </h1>

        {/* Supporting Message */}
        <p
          className="scene-06-subtext"
          style={{
            margin: 0,
            fontSize: isMobile ? '15px' : 'clamp(16px, 1.4vw, 20px)',
            fontWeight: 500,
            lineHeight: 1.4,
            textAlign: 'center',
            color: 'rgba(255, 255, 255, 0.72)',
            letterSpacing: '0.01em',
            maxWidth: 720,
          }}
        >
          YOU MADE IT THIS FAR.  NOW PLAY.
        </p>

        {/* Hero Portal CTA */}
        <div
          className="scene-06-cta-wrapper"
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: isMobile ? '10px' : '12px',
            marginTop: isMobile ? '6px' : '10px',
          }}
        >
          {/* CTA Button — Liquid Glass Capsule with Vortex */}
          <button
            type="button"
            className="scene-06-cta"
            onClick={handleCtaClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => { setIsHovered(false); setIsClicked(false); }}
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isMobile ? '8px' : '10px',
              padding: isMobile ? '18px 28px' : '22px 36px',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, rgba(255, 20, 20, 0.12) 0%, rgba(20, 0, 0, 0.45) 100%)',
              border: '1px solid rgba(255, 20, 20, 0.35)',
              boxShadow: `
                0 0 0 1px rgba(255, 20, 20, 0.18) inset,
                0 0 40px rgba(255, 20, 20, 0.22),
                0 0 80px rgba(255, 10, 10, 0.12),
                0 0 120px rgba(255, 5, 5, 0.08)
              `,
              cursor: 'pointer',
              outline: 'none',
              transition: 'box-shadow 0.18s ease-out, background 0.18s ease-out, transform 0.08s ease-out',
              width: isMobile ? '86%' : 420,
              minHeight: isMobile ? 64 : 72,
            }}
            onMouseDown={() => setIsClicked(true)}
            onMouseUp={() => setIsClicked(false)}
            onTouchStart={() => setIsClicked(true)}
            onTouchEnd={() => setIsClicked(false)}
            onTouchCancel={() => setIsClicked(false)}
          >
            {/* Liquid Vortex Canvas */}
            <LiquidVortexCanvas
              isHovered={isHovered}
              isClicked={isClicked}
              isVisible={true}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                borderRadius: 'inherit',
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />

            {/* CTA Content — above the vortex */}
            <div
              style={{
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: isMobile ? '4px' : '6px',
              }}
            >
              <span
                className="scene-06-cta-label"
                style={{
                  fontSize: isMobile ? '11px' : '12px',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'rgba(255, 255, 255, 0.65)',
                  textShadow: '0 0 8px rgba(255, 20, 20, 0.35)',
                }}
              >
                HERO PORTAL
              </span>
              <span
                className="scene-06-cta-main"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: isMobile ? '8px' : '10px',
                  fontSize: isMobile ? 'clamp(18px, 4.2vw, 24px)' : 'clamp(22px, 2.2vw, 28px)',
                  fontWeight: 900,
                  letterSpacing: '-0.01em',
                  color: '#ffffff',
                  textShadow: '0 0 30px rgba(255, 20, 20, 0.45), 0 0 60px rgba(255, 10, 10, 0.22)',
                  whiteSpace: 'nowrap',
                }}
              >
                APPLY NOW
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: isMobile ? '28px' : '32px',
                    height: isMobile ? '28px' : '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #ff1414 0%, #b80000 100%)',
                    boxShadow: '0 0 20px rgba(255, 20, 20, 0.55), 0 0 40px rgba(255, 10, 10, 0.35)',
                    flexShrink: 0,
                    marginLeft: isMobile ? '4px' : '6px',
                  }}
                  aria-hidden="true"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block', color: '#fff' }}>
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </span>
            </div>
          </button>

          {/* Platform Rim Inscription */}
          <div
            className="scene-06-rim"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isMobile ? '10px' : '14px',
              fontSize: isMobile ? '11px' : '12px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.55)',
              textShadow: '0 0 10px rgba(255, 20, 20, 0.25)',
              padding: '6px 0 2px',
            }}
          >
            <span>PLAY</span>
            <span style={{ opacity: 0.5 }}>✦</span>
            <span>PARTY</span>
            <span style={{ opacity: 0.5 }}>✦</span>
            <span>PEOPLE</span>
            <span style={{ opacity: 0.5 }}>✦</span>
            <span>PROGRESS</span>
          </div>
        </div>
      </div>
    </div>
  );
}