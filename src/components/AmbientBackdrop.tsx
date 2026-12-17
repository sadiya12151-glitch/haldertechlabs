import React from 'react';

export const AmbientBackdrop: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#02060E]"
      aria-hidden="true"
    >
      {/* Royal Violet & Midnight Obsidian Atmospheric Gradients */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(ellipse 90% 56% at 50% -12%, rgba(147, 3, 197, 0.34), transparent 65%)',
            'radial-gradient(ellipse 58% 46% at 86% 20%, rgba(147, 3, 197, 0.24), transparent 72%)',
            'radial-gradient(ellipse 54% 48% at 12% 58%, rgba(147, 3, 197, 0.18), transparent 72%)',
            'radial-gradient(ellipse 75% 58% at 72% 90%, rgba(147, 3, 197, 0.26), transparent 70%)',
            'linear-gradient(165deg, #02060E 0%, #150328 52%, #02060E 100%)',
          ].join(', '),
        }}
      />

      {/* Precision Architectural Grid with Smooth Radial Vignette Mask */}
      <div
        className="absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(147, 3, 197, 0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(147, 3, 197, 0.11) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage:
            'radial-gradient(ellipse 85% 75% at 50% 35%, black 20%, transparent 95%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 35%, black 20%, transparent 95%)',
        }}
      />

      {/* Fine Concentric Studio Rings behind Hero Stage */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        className="absolute inset-x-0 top-0 w-full h-auto opacity-50"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <radialGradient id="ringFade" cx="74%" cy="28%" r="55%">
            <stop offset="0%" stopColor="#D66BFF" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#9303C5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#02060E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="1060" cy="260" r="240" stroke="url(#ringFade)" strokeWidth="1" />
        <circle cx="1060" cy="260" r="380" stroke="url(#ringFade)" strokeWidth="1" />
        <circle cx="1060" cy="260" r="540" stroke="url(#ringFade)" strokeWidth="0.75" />
      </svg>

      {/* Subtle Diagonal Royal Violet Light Wash */}
      <div
        className="absolute -top-44 left-1/2 -translate-x-1/2 w-[1140px] h-[540px] rotate-[-8deg] opacity-35 blur-3xl"
        style={{
          background:
            'linear-gradient(180deg, rgba(147, 3, 197, 0.42) 0%, rgba(147, 3, 197, 0.12) 48%, transparent 100%)',
        }}
      />

      {/* Micro Film-Grain Texture to prevent gradient banding */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.03] mix-blend-overlay">
        <filter id="studio-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#studio-grain)" />
      </svg>
    </div>
  );
};
