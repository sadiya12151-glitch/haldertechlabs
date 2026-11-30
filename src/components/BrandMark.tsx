import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-8 h-8' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top soft lavender petal */}
      <path
        d="M32 6C37.5 11.5 40 17.5 32 27C24 17.5 26.5 11.5 32 6Z"
        fill="#F3E8FF"
      />
      {/* Left deep violet petal */}
      <path
        d="M11 33C17.5 30 23.5 31.5 29.5 41.5C20 42 14.5 39 11 33Z"
        fill="#6D28D9"
      />
      {/* Bottom vibrant orchid petal */}
      <path
        d="M32 34C38.5 40.5 39.5 48 32 56C24.5 48 25.5 40.5 32 34Z"
        fill="#A855F7"
      />
      {/* Right obsidian-slate petal */}
      <path
        d="M53 33C49.5 39 44 42 34.5 41.5C40.5 31.5 46.5 30 53 33Z"
        fill="#27272A"
      />
    </svg>
  );
};
