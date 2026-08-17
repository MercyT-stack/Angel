import React, { useEffect, useRef } from 'react';
import { AngelState } from '../types';

interface AngelOrbVisualizerProps {
  state: AngelState;
  inputLevel: number;
  outputLevel: number;
  isConnected: boolean;
  size?: number;
}

export const AngelOrbVisualizer: React.FC<AngelOrbVisualizerProps> = ({
  state,
  inputLevel,
  outputLevel,
  isConnected,
  size = 280,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      phase += 0.035;
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Determine active level based on state
      const isSpeaking = state === 'speaking';
      const isListening = state === 'listening';
      const isThinking = state === 'thinking';
      const isInterrupted = state === 'interrupted';

      const audioIntensity = isSpeaking
        ? Math.min(1.2, outputLevel * 2.5 + 0.2)
        : isListening
        ? Math.min(1.0, inputLevel * 2.2 + 0.15)
        : isThinking
        ? 0.4 + Math.sin(phase * 2.5) * 0.2
        : 0.15 + Math.sin(phase) * 0.05;

      const baseRadius = (width * 0.26) + audioIntensity * 22;

      // 1. Broad Neon Violet/Cyan Ambient Aura
      const outerGlow = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.3,
        centerX,
        centerY,
        baseRadius * 2.2
      );

      if (isSpeaking) {
        outerGlow.addColorStop(0, 'rgba(0, 240, 255, 0.4)');
        outerGlow.addColorStop(0.45, 'rgba(119, 1, 208, 0.35)');
        outerGlow.addColorStop(0.8, 'rgba(147, 51, 234, 0.15)');
        outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (isThinking) {
        outerGlow.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
        outerGlow.addColorStop(0.5, 'rgba(119, 1, 208, 0.3)');
        outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (isInterrupted) {
        outerGlow.addColorStop(0, 'rgba(255, 100, 150, 0.4)');
        outerGlow.addColorStop(0.5, 'rgba(119, 1, 208, 0.25)');
        outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        // Listening / Idle default: Classic Stitch Cyan & Violet
        outerGlow.addColorStop(0, 'rgba(0, 240, 255, 0.35)');
        outerGlow.addColorStop(0.5, 'rgba(119, 1, 208, 0.25)');
        outerGlow.addColorStop(0.85, 'rgba(88, 28, 135, 0.1)');
        outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }

      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(centerX, centerY, baseRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 2. Concentric harmonic diffusion rings
      const rings = 3;
      for (let r = 0; r < rings; r++) {
        ctx.beginPath();
        const ringRadius = baseRadius + (r + 1) * (14 + audioIntensity * 8);
        const points = 48;

        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const wave = Math.sin(angle * 4 + phase * (r % 2 === 0 ? 1.2 : -1.2)) * (audioIntensity * 6);
          const x = centerX + (ringRadius + wave) * Math.cos(angle);
          const y = centerY + (ringRadius + wave) * Math.sin(angle);

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.closePath();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = `rgba(119, 1, 208, ${0.35 - r * 0.1})`;
        ctx.stroke();
      }

      // 3. Middle Violet Halo Ring
      const midRadius = baseRadius * 1.28;
      const midGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        baseRadius * 0.6,
        centerX,
        centerY,
        midRadius
      );
      midGrad.addColorStop(0, 'rgba(0, 240, 255, 0.6)');
      midGrad.addColorStop(0.5, 'rgba(119, 1, 208, 0.7)');
      midGrad.addColorStop(0.9, 'rgba(76, 0, 130, 0.4)');
      midGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = midGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, midRadius, 0, Math.PI * 2);
      ctx.fill();

      // 4. Primary Cyan Core (Multi-frequency deformed orb)
      ctx.save();
      ctx.beginPath();
      const corePoints = 64;
      for (let i = 0; i <= corePoints; i++) {
        const angle = (i / corePoints) * Math.PI * 2;
        const wave1 = Math.sin(angle * 3 + phase * 2.2) * (6 * audioIntensity);
        const wave2 = Math.cos(angle * 5 - phase * 1.5) * (4 * audioIntensity);
        const r = baseRadius * 0.82 + wave1 + wave2;
        const x = centerX + r * Math.cos(angle);
        const y = centerY + r * Math.sin(angle);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const coreGrad = ctx.createRadialGradient(
        centerX - baseRadius * 0.1,
        centerY - baseRadius * 0.1,
        0,
        centerX,
        centerY,
        baseRadius
      );
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.3, '#7df4ff');
      coreGrad.addColorStop(0.7, '#00dbe9');
      coreGrad.addColorStop(0.95, '#006970');
      coreGrad.addColorStop(1, '#110022');

      ctx.fillStyle = coreGrad;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 30 + audioIntensity * 25;
      ctx.fill();
      ctx.restore();

      // 5. Specular highlight
      const specGrad = ctx.createRadialGradient(
        centerX - baseRadius * 0.15,
        centerY - baseRadius * 0.15,
        1,
        centerX - baseRadius * 0.15,
        centerY - baseRadius * 0.15,
        baseRadius * 0.45
      );
      specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      specGrad.addColorStop(0.5, 'rgba(219, 252, 255, 0.3)');
      specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.arc(centerX - baseRadius * 0.15, centerY - baseRadius * 0.15, baseRadius * 0.45, 0, Math.PI * 2);
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [state, inputLevel, outputLevel, isConnected]);

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer blurred backdrop aura */}
      <div 
        className="absolute rounded-full pointer-events-none filter blur-3xl opacity-60 animate-pulse"
        style={{
          width: size * 1.25,
          height: size * 1.25,
          background: 'radial-gradient(circle, rgba(0,240,255,0.25) 0%, rgba(119,1,208,0.3) 60%, transparent 100%)'
        }}
      />
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="relative z-10 w-full h-full object-contain filter drop-shadow-[0_0_35px_rgba(0,240,255,0.4)]"
      />
    </div>
  );
};
