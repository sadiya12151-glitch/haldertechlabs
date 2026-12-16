import React from 'react';

export const AmbientBackdrop: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030306]"
      aria-hidden="true"
    >
      {/* Primary Studio Overhead Spotlight & Deep Volumetric Horizon */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(ellipse 85% 52% at 50% -12%, rgba(147, 51, 234, 0.22), transparent 65%)',
            'radial-gradient(ellipse 52% 42% at 84% 18%, rgba(234, 215, 190, 0.085), transparent 70%)',
            'radial-gradient(ellipse 58% 45% at 82% 24%, rgba(168, 85, 247, 0.14), transparent 70%)',
            'radial-gradient(ellipse 50% 45% at 10% 56%, rgba(88, 28, 135, 0.14), transparent 70%)',
            'radial-gradient(ellipse 65% 50% at 76% 88%, rgba(234, 215, 190, 0.055), transparent 70%)',
          ].join(', '),
        }}
      />

      {/* Precision Architectural Grid with Smooth Radial Vignette Mask */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px)',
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
        className="absolute inset-x-0 top-0 w-full h-auto opacity-40"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <radialGradient id="ringFade" cx="74%" cy="28%" r="55%">
            <stop offset="0%" stopColor="#EAD7BE" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#D8B4FE" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#030306" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="1060" cy="260" r="240" stroke="url(#ringFade)" strokeWidth="1" />
        <circle cx="1060" cy="260" r="380" stroke="url(#ringFade)" strokeWidth="1" />
        <circle cx="1060" cy="260" r="540" stroke="url(#ringFade)" strokeWidth="0.75" />
      </svg>

      {/* Subtle Diagonal Volumetric Light Beam */}
      <div
        className="absolute -top-44 left-1/2 -translate-x-1/2 w-[1140px] h-[540px] rotate-[-8deg] opacity-30 blur-3xl"
        style={{
          background:
            'linear-gradient(180deg, rgba(234, 215, 190, 0.16) 0%, rgba(168, 85, 247, 0.12) 45%, transparent 100%)',
        }}
      />

      {/* Micro Film-Grain Texture to prevent gradient banding */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.035] mix-blend-overlay">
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
