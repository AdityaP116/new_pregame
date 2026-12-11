import { useRef, useEffect, useCallback } from 'react';

interface LiquidVortexCanvasProps {
  isHovered: boolean;
  isClicked: boolean;
  isVisible: boolean;
  style?: React.CSSProperties;
}

/**
 * LIQUID VORTEX CANVAS COMPONENT
 * Renders procedural real-time swirling liquid plasma inside the CTA core.
 */
export function LiquidVortexCanvas({
  isHovered,
  isClicked,
  isVisible,
  style,
}: LiquidVortexCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const renderLoop = () => {
      const width = canvas.width;
      const height = canvas.height;
      if (width === 0 || height === 0) return;

      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.max(centerX, centerY);

      // Speed up slightly on hover/click
      const speed = isClicked ? 0.048 : isHovered ? 0.026 : 0.014;
      time += speed;

      // Dark obsidian core clearing
      ctx.fillStyle = 'rgba(4, 0, 0, 0.25)';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Multi-layer swirling vortex arms matching the reference whirlpool effect
      const armCount = 8;
      for (let arm = 0; arm < armCount; arm++) {
        const armOffset = (arm * Math.PI * 2) / armCount;

        ctx.beginPath();
        for (let r = 12; r < radius * 1.15; r += 6) {
          const spiralAngle = armOffset + Math.log(r * 0.07 + 1) * 3.2 + time;
          const wobble = Math.sin(r * 0.08 - time * 2.2) * 8;
          const px = centerX + Math.cos(spiralAngle) * (r * 1.6 + wobble);
          const py = centerY + Math.sin(spiralAngle) * (r * 0.48 + wobble * 0.25);

          if (r === 12) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }

        const alpha = (isHovered ? 0.65 : 0.45) + (isClicked ? 0.3 : 0);
        ctx.strokeStyle = arm % 2 === 0
          ? `rgba(255, 20, 20, ${alpha})`
          : `rgba(255, 80, 20, ${alpha * 0.7})`;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 15;
        ctx.shadowColor = arm % 2 === 0 ? '#ff1414' : '#ff5014';
        ctx.stroke();
      }

      // Central plasma core
      const coreRadius = Math.min(width, height) * 0.18;
      const coreGradient = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        coreRadius
      );
      coreGradient.addColorStop(0, `rgba(255, 20, 20, ${isClicked ? 0.9 : isHovered ? 0.7 : 0.5})`);
      coreGradient.addColorStop(0.5, `rgba(255, 80, 20, ${isClicked ? 0.6 : isHovered ? 0.4 : 0.25})`);
      coreGradient.addColorStop(1, 'rgba(20, 0, 0, 0)');

      ctx.beginPath();
      ctx.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
      ctx.fillStyle = coreGradient;
      ctx.fill();

      // Electric filament arcs along the rim
      if (isHovered || isClicked) {
        const filamentCount = isClicked ? 12 : 6;
        for (let i = 0; i < filamentCount; i++) {
          const angle = (i / filamentCount) * Math.PI * 2 + time * (isClicked ? 0.5 : 0.2);
          const innerR = coreRadius * 0.9;
          const outerR = coreRadius * (1.3 + Math.sin(time * 3 + i) * 0.2);
          const px1 = centerX + Math.cos(angle) * innerR;
          const py1 = centerY + Math.sin(angle) * innerR;
          const px2 = centerX + Math.cos(angle) * outerR;
          const py2 = centerY + Math.sin(angle) * outerR;

          ctx.beginPath();
          ctx.moveTo(px1, py1);
          ctx.lineTo(px2, py2);
          ctx.strokeStyle = `rgba(255, 200, 20, ${isClicked ? 0.8 : 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#ffc814';
          ctx.stroke();
        }
      }

      ctx.restore();

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isHovered, isClicked]);

  useEffect(() => {
    if (!isVisible) return;
    return render();
  }, [isVisible, isHovered, isClicked, render]);

  if (!isVisible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="liquid-vortex-canvas"
      style={{ width: '100%', height: '100%', display: 'block', ...style }}
      aria-hidden="true"
    />
  );
}