import React from 'react';

export const AmbientBackdrop: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040407]"
      aria-hidden="true"
    >
      {/* Primary Studio Overhead Spotlight & Volumetric Depth */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(147, 51, 234, 0.22), transparent 65%)',
            'radial-gradient(ellipse 55% 45% at 85% 22%, rgba(168, 85, 247, 0.14), transparent 70%)',
            'radial-gradient(ellipse 50% 45% at 12% 58%, rgba(88, 28, 135, 0.14), transparent 70%)',
            'radial-gradient(ellipse 60% 50% at 80% 88%, rgba(109, 40, 217, 0.12), transparent 70%)',
          ].join(', '),
        }}
      />

      {/* Precision Architectural Grid with Smooth Radial Vignette Mask */}
      <div
        className="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)',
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
        className="absolute inset-x-0 top-0 w-full h-auto opacity-35"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <radialGradient id="ringFade" cx="72%" cy="28%" r="55%">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="0.24" />
            <stop offset="65%" stopColor="#9333EA" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#040407" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="1040" cy="260" r="240" stroke="url(#ringFade)" strokeWidth="1" />
        <circle cx="1040" cy="260" r="380" stroke="url(#ringFade)" strokeWidth="1" />
        <circle cx="1040" cy="260" r="540" stroke="url(#ringFade)" strokeWidth="0.75" />
      </svg>

      {/* Subtle Diagonal Light Beam */}
      <div
        className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1100px] h-[520px] rotate-[-8deg] opacity-30 blur-3xl"
        style={{
          background:
            'linear-gradient(180deg, rgba(192, 132, 252, 0.22) 0%, rgba(109, 40, 217, 0.06) 55%, transparent 100%)',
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
