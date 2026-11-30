import React, { useState } from 'react';

const INTRO_VIDEO_SRC = '/assets/aistudio/haldertechlabs-intro-1080p__2__464951b8.mp4';

export const StudioVideoPlayer: React.FC = () => {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Subtle ambient violet halo behind the video stage */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-3xl opacity-70 blur-2xl"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(147, 51, 234, 0.22), rgba(109, 40, 217, 0.06) 55%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Outer precision bezel: r_outer = 20px, padding = 6px -> r_inner = 14px */}
      <div className="relative w-full h-full rounded-[20px] border border-white/[0.12] bg-[#0B0B12]/90 p-1.5 shadow-[0_30px_90px_-25px_rgba(0,0,0,0.9)]">
        {/* Top precision hairline sheen */}
        <div
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#C084FC]/50 to-transparent"
          aria-hidden="true"
        />

        <div className="aspect-video w-full h-full rounded-[14px] border border-white/[0.08] bg-black flex items-center justify-center overflow-hidden">
          {!hasError ? (
            <video
              src={INTRO_VIDEO_SRC}
              autoPlay
              loop
              muted
              playsInline
              onError={() => setHasError(true)}
              aria-label="HalderTechLabs studio intro animation"
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <p className="font-display text-2xl font-bold tracking-wider text-[#C084FC]">
                HALDERTECHLABS
              </p>
              <p className="mt-2 text-sm text-white/75">Enjoy with us</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
